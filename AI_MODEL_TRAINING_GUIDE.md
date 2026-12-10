# Complete Guide: Building the Dark Pattern Detection AI Model from Scratch

This guide is an end-to-end tutorial and blueprint for building, training, evaluating, and deploying the **Dark Pattern Detection NLP Model**. 

Whether you are an AI researcher, software engineer, or a new team member starting from a blank directory, this document explains **every phase step-by-step with complete code**.

---

## Table of Contents
1. [Overview & Architecture](#1-overview--architecture)
2. [Phase 1: Dataset Collection & Annotation](#2-phase-1-dataset-collection--annotation)
3. [Phase 2: Environment Setup & Prerequisites](#3-phase-2-environment-setup--prerequisites)
4. [Phase 3: Data Preprocessing & Cleaning](#4-phase-3-data-preprocessing--cleaning)
5. [Phase 4: Tokenization & Dataset Preparation](#5-phase-4-tokenization--dataset-preparation)
6. [Phase 5: Model Selection & Fine-Tuning](#6-phase-5-model-selection--fine-tuning)
7. [Phase 6: Model Evaluation & Metrics](#7-phase-6-model-evaluation--metrics)
8. [Phase 7: Exporting & Packaging the Model](#8-phase-7-exporting--packaging-the-model)
9. [Phase 8: Integrating with the Production AI Service](#9-phase-8-integrating-with-the-production-ai-service)
10. [Complete Standalone Script (Copy & Paste)](#10-complete-standalone-script-copy--paste)
11. [Troubleshooting & Common Pitfalls](#11-troubleshooting--common-pitfalls)

---

## 1. Overview & Architecture

### What is a Dark Pattern?
Dark patterns are deceptive user interface designs engineered to manipulate or trick users into taking actions they might not otherwise take (e.g., false countdown timers, fake urgency, hidden costs, guilt-tripping confirmshaming buttons).

### The NLP Goal
Given a text snippet extracted from a web page (e.g., *"Hurry! Only 2 items left in stock"* or *"No thanks, I hate saving money"*), classify whether it is:
- **`1` = Dark Pattern** (Deceptive / Manipulative UI copy)
- **`0` = Not Dark Pattern** (Benign e-commerce / informational text)

### Why DistilBERT?
We use `distilbert-base-uncased` (a distilled version of BERT):
- **40% smaller** than BERT base (66 million vs 110 million parameters).
- **60% faster** in inference latency (crucial for real-time web browser scanning).
- Retains **97% of BERT's language understanding capabilities**.
- Runs efficiently on CPU in production if GPU is unavailable.

---

## 2. Phase 1: Dataset Collection & Annotation

### Data Sources
The training dataset is constructed from a combination of:
1. **Princeton Dark Patterns Dataset (Mathur et al., CSCW 2019)**: Crawled from over 11,000 shopping websites, identifying ~1,800 dark pattern instances.
2. **Kaggle Dark Pattern Datasets**: Community-labeled datasets of e-commerce manipulation copy.
3. **Negative Sample Harvesting**: Benign e-commerce snippets (product descriptions, terms of service, navigation menus, legitimate customer reviews) to ensure the model does not trigger false positives on ordinary shopping text.

### Taxonomy & Categories
The positive samples (`label = 1`) represent deceptive strategies including:
- **Urgency**: *"Sale ends in 02:14 minutes!"*, *"Limited time offer!"*
- **Scarcity**: *"Only 3 left in stock - order soon!"*, *"High demand!"*
- **Social Proof**: *"Samuel from Dallas just bought this item 4 minutes ago!"*
- **Misdirection / Confirmshaming**: *"No thanks, I prefer paying full price"*
- **Obstruction & Sneaking**: Tricky cancellation or recurring auto-renewal disclaimers.

### Data Format (`dataset.tsv`)
Store raw data in a tab-separated values file (`dataset.tsv`) with the following schema:

| Column | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `page_id` | Integer / String | Source page or domain identifier | `1012` |
| `text` | String | Raw text extracted from UI element | `Hurry! Only 2 left in stock` |
| `label` | Integer | Binary classification (`0` or `1`) | `1` |
| `Pattern Category` | String | Optional fine-grained pattern type | `Scarcity` |

---

## 3. Phase 2: Environment Setup & Prerequisites

You can train the model on **Google Colab (recommended for free T4 GPU access)** or **locally with Python 3.10+**.

### Required Libraries
Install the deep learning and NLP packages:
```bash
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118
pip install transformers datasets scikit-learn pandas numpy matplotlib seaborn
```

### Verify GPU Acceleration
```python
import torch

print("PyTorch Version:", torch.__version__)
print("CUDA Available:", torch.cuda.is_available())
if torch.cuda.is_available():
    print("Device Name:", torch.cuda.get_device_name(0))
else:
    print("Running on CPU (Training will be slower)")
```

---

## 4. Phase 3: Data Preprocessing & Cleaning

Raw web text often contains HTML artifacts, escaped entities, irregular spacing, and duplicate strings. Cleaning prevents the model from overfitting to superficial text noise.

```python
import pandas as pd
from sklearn.model_selection import train_test_split

# 1. Load the raw dataset
df = pd.read_csv('dataset.tsv', sep='\t')
print("Raw records:", len(df))

# 2. Text Normalization
df['text'] = df['text'].astype(str).str.strip()
# Replace multiple whitespace characters with a single space
df['text'] = df['text'].str.replace(r'\s+', ' ', regex=True)

# 3. Deduplication & Empty Value Removal
df = df.drop_duplicates(subset=['text'])
df = df.dropna(subset=['text', 'label'])
df = df[df['text'].str.len() > 0]

# Ensure binary label format
df['label'] = df['label'].astype(int)
df_clean = df[['text', 'label']].reset_index(drop=True)

print("Cleaned records:", len(df_clean))
print("Class breakdown:\n", df_clean['label'].value_counts())

# 4. Stratified Split (70% Train, 15% Validation, 15% Test)
# Stratification ensures both positive and negative proportions are preserved across splits
train_df, temp_df = train_test_split(
    df_clean, test_size=0.30, stratify=df_clean['label'], random_state=42
)
val_df, test_df = train_test_split(
    temp_df, test_size=0.50, stratify=temp_df['label'], random_state=42
)

# 5. Persist the splits for reproducibility
train_df.to_csv('train.csv', index=False)
val_df.to_csv('val.csv', index=False)
test_df.to_csv('test.csv', index=False)

print(f"Dataset split complete: Train={len(train_df)}, Val={len(val_df)}, Test={len(test_df)}")
```

---

## 5. Phase 4: Tokenization & Dataset Preparation

Hugging Face transformers require text to be converted into token IDs, attention masks, and PyTorch tensors.

```python
from datasets import Dataset
from transformers import AutoTokenizer

model_name = "distilbert-base-uncased"
tokenizer = AutoTokenizer.from_pretrained(model_name)

# Convert pandas DataFrames into HuggingFace Dataset objects
train_dataset = Dataset.from_pandas(train_df[['text', 'label']])
val_dataset = Dataset.from_pandas(val_df[['text', 'label']])

def tokenize_function(batch):
    return tokenizer(
        batch['text'],
        padding=True,
        truncation=True,
        max_length=128 # 128 tokens easily covers short web UI snippets and preserves speed
    )

train_tokenized = train_dataset.map(tokenize_function, batched=True)
val_tokenized = val_dataset.map(tokenize_function, batched=True)

# Hugging Face Trainer expects the label column to be named 'labels'
train_tokenized = train_tokenized.rename_column('label', 'labels')
val_tokenized = val_tokenized.rename_column('label', 'labels')

# Format columns as PyTorch tensors
train_tokenized.set_format(type='torch', columns=['input_ids', 'attention_mask', 'labels'])
val_tokenized.set_format(type='torch', columns=['input_ids', 'attention_mask', 'labels'])
```

---

## 6. Phase 5: Model Selection & Fine-Tuning

We initialize `DistilBertForSequenceClassification` with 2 output labels and attach the label-to-id mapping.

```python
import numpy as np
from sklearn.metrics import accuracy_score, precision_recall_fscore_support
from transformers import (
    AutoModelForSequenceClassification,
    TrainingArguments,
    Trainer
)

# Define label mappings
id2label = {0: "Not Dark Pattern", 1: "Dark Pattern"}
label2id = {"Not Dark Pattern": 0, "Dark Pattern": 1}

# Load pre-trained model with classification head
model = AutoModelForSequenceClassification.from_pretrained(
    model_name,
    num_labels=2,
    id2label=id2label,
    label2id=label2id
)

# Metric calculation callback for validation epochs
def compute_metrics(eval_pred):
    logits, labels = eval_pred
    predictions = np.argmax(logits, axis=1)
    precision, recall, f1, _ = precision_recall_fscore_support(
        labels, predictions, average='binary'
    )
    accuracy = accuracy_score(labels, predictions)
    return {
        'accuracy': accuracy,
        'precision': precision,
        'recall': recall,
        'f1': f1
    }

# Hyperparameter configuration
training_args = TrainingArguments(
    output_dir='./results',
    evaluation_strategy='epoch',
    save_strategy='epoch',
    per_device_train_batch_size=32,
    per_device_eval_batch_size=32,
    num_train_epochs=3,                # 3 epochs yields convergence without overfitting
    learning_rate=2e-5,               # Standard fine-tuning learning rate for AdamW
    weight_decay=0.01,                 # Regularization
    load_best_model_at_end=True,       # Restore weights with highest F1 score
    metric_for_best_model='f1',
    logging_steps=20,
    fp16=torch.cuda.is_available(),    # Use FP16 mixed precision on GPU for 2-3x speedup
    report_to='none'                   # Disable external tracking (e.g. wandb)
)

# Initialize Trainer
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=train_tokenized,
    eval_dataset=val_tokenized,
    compute_metrics=compute_metrics,
)

# Start Fine-Tuning
print("Starting model fine-tuning...")
trainer.train()
print("Fine-tuning completed successfully!")
```

---

## 7. Phase 6: Model Evaluation & Metrics

Evaluate the best checkpoint on the unseen `test.csv` dataset.

```python
import torch
from sklearn.metrics import classification_report, confusion_matrix, roc_auc_score, roc_curve
import matplotlib.pyplot as plt
import seaborn as sns

device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
model.to(device)
model.eval()

# Run inference on all test instances
test_predictions = []
test_probabilities = []

for text in test_df['text']:
    inputs = tokenizer(
        text,
        return_tensors='pt',
        truncation=True,
        padding=True,
        max_length=128
    ).to(device)
    
    with torch.no_grad():
        logits = model(**inputs).logits
        probs = torch.softmax(logits, dim=1)
        dark_pattern_prob = probs[0][1].item()
        pred_label = logits.argmax().item()
        
    test_predictions.append(pred_label)
    test_probabilities.append(dark_pattern_prob)

test_df['predicted'] = test_predictions
test_df['confidence'] = test_probabilities

# 1. Text Classification Report
print("\n--- TEST SET CLASSIFICATION REPORT ---")
print(classification_report(
    test_df['label'],
    test_df['predicted'],
    target_names=['Not Dark Pattern', 'Dark Pattern']
))

# 2. Confusion Matrix Plot
cm = confusion_matrix(test_df['label'], test_df['predicted'])
plt.figure(figsize=(5, 4))
sns.heatmap(
    cm, annot=True, fmt='d', cmap='Blues',
    xticklabels=['Not Dark Pattern', 'Dark Pattern'],
    yticklabels=['Not Dark Pattern', 'Dark Pattern']
)
plt.title('Test Set Confusion Matrix')
plt.xlabel('Predicted Label')
plt.ylabel('Ground Truth Label')
plt.savefig('confusion_matrix.png', dpi=150, bbox_inches='tight')
plt.close()

# 3. ROC-AUC Curve
auc = roc_auc_score(test_df['label'], test_df['confidence'])
fpr, tpr, _ = roc_curve(test_df['label'], test_df['confidence'])

plt.figure(figsize=(5, 4))
plt.plot(fpr, tpr, label=f'AUC = {auc:.3f}')
plt.plot([0, 1], [0, 1], linestyle='--', color='gray')
plt.title('Receiver Operating Characteristic (ROC)')
plt.xlabel('False Positive Rate')
plt.ylabel('True Positive Rate')
plt.legend()
plt.savefig('roc_curve.png', dpi=150, bbox_inches='tight')
plt.close()

# Save predictions for inspection
test_df.to_csv('test_predictions.csv', index=False)
print(f"ROC-AUC Score: {auc:.4f}")
print("Plots saved: confusion_matrix.png, roc_curve.png, test_predictions.csv")
```

---

## 8. Phase 7: Exporting & Packaging the Model

Save the fine-tuned model and tokenizer in standard Hugging Face format:

```python
output_directory = "nlp_model"

# Save the PyTorch model weights and architecture
model.save_pretrained(output_directory)

# Save the tokenizer vocab, merges, and special tokens
tokenizer.save_pretrained(output_directory)

print(f"Model and tokenizer successfully saved to: {output_directory}/")
```

### Generated Files Explained:
Inside `nlp_model/`, you will find:
1. **`model.safetensors`**: The fine-tuned weights saved in the fast, secure Safetensors format.
2. **`config.json`**: Model hyperparameters, hidden dimensions, layer counts, and `id2label` / `label2id` mappings.
3. **`tokenizer.json` & `tokenizer_config.json`**: Token vocabulary, subword rules, and padding token IDs.

---

## 9. Phase 8: Integrating with the Production AI Service

To use this model in the actual application:

1. **Place the exported folder**:
   Copy the contents of `nlp_model/` into:
   ```
   ai-service/models/nlp_model/
   ```
2. **Configuration (`ai-service/.env`)**:
   ```env
   MODEL_PATH=models/nlp_model
   MAX_BATCH_SIZE=50
   MAX_SNIPPET_LENGTH=2000
   MAX_SEQUENCE_LENGTH=128
   LOG_LEVEL=INFO
   ```
3. **Inference Flow in `ai-service/app/nlp/model.py`**:
   The service loads the model once at startup and evaluates batches of DOM text snippets sent from the browser extension:
   ```python
   # Tokenize batch
   inputs = tokenizer(
       cleaned_snippets,
       padding=True,
       truncation=True,
       max_length=128,
       return_tensors="pt"
   ).to(device)

   # Predict probabilities
   with torch.no_grad():
       outputs = model(**inputs)
       probabilities = torch.softmax(outputs.logits, dim=-1)
       confidences, predictions = torch.max(probabilities, dim=-1)
   ```

---

## 10. Complete Standalone Script (Copy & Paste)

If you want to train the model from scratch in one execution (e.g. in a Python file or Google Colab notebook), copy and run this complete script:

```python
"""
Dark Pattern Detection Model Training Script
Runs complete pipeline: Data Loading -> Preprocessing -> DistilBERT Fine-Tuning -> Evaluation -> Export
"""
import os
import torch
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    accuracy_score, precision_recall_fscore_support,
    classification_report, confusion_matrix, roc_auc_score, roc_curve
)
from datasets import Dataset
from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification,
    TrainingArguments,
    Trainer
)

def main():
    # 1. Device check
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Using device: {device} ({torch.cuda.get_device_name(0) if torch.cuda.is_available() else 'CPU'})")

    # 2. Load dataset
    tsv_path = 'dataset.tsv'
    if not os.path.exists(tsv_path):
        raise FileNotFoundError(f"Cannot find {tsv_path}. Please place your labeled dataset.tsv in the working directory.")
    
    df = pd.read_csv(tsv_path, sep='\t')
    print(f"Loaded {len(df)} raw rows.")

    # 3. Clean
    df['text'] = df['text'].astype(str).str.strip().str.replace(r'\s+', ' ', regex=True)
    df = df.drop_duplicates(subset=['text']).dropna(subset=['text', 'label'])
    df = df[df['text'].str.len() > 0]
    df['label'] = df['label'].astype(int)

    # 4. Stratified Split (70/15/15)
    train_df, temp_df = train_test_split(df, test_size=0.30, stratify=df['label'], random_state=42)
    val_df, test_df = train_test_split(temp_df, test_size=0.50, stratify=temp_df['label'], random_state=42)
    
    train_df.to_csv('train.csv', index=False)
    val_df.to_csv('val.csv', index=False)
    test_df.to_csv('test.csv', index=False)

    # 5. Tokenize
    model_name = "distilbert-base-uncased"
    tokenizer = AutoTokenizer.from_pretrained(model_name)

    def tokenize(batch):
        return tokenizer(batch['text'], padding=True, truncation=True, max_length=128)

    train_ds = Dataset.from_pandas(train_df[['text', 'label']]).map(tokenize, batched=True).rename_column('label', 'labels')
    val_ds = Dataset.from_pandas(val_df[['text', 'label']]).map(tokenize, batched=True).rename_column('label', 'labels')
    train_ds.set_format(type='torch', columns=['input_ids', 'attention_mask', 'labels'])
    val_ds.set_format(type='torch', columns=['input_ids', 'attention_mask', 'labels'])

    # 6. Initialize Model
    id2label = {0: "Not Dark Pattern", 1: "Dark Pattern"}
    label2id = {"Not Dark Pattern": 0, "Dark Pattern": 1}
    model = AutoModelForSequenceClassification.from_pretrained(
        model_name, num_labels=2, id2label=id2label, label2id=label2id
    )

    def compute_metrics(eval_pred):
        logits, labels = eval_pred
        preds = np.argmax(logits, axis=1)
        precision, recall, f1, _ = precision_recall_fscore_support(labels, preds, average='binary')
        return {'accuracy': accuracy_score(labels, preds), 'precision': precision, 'recall': recall, 'f1': f1}

    training_args = TrainingArguments(
        output_dir='./results',
        evaluation_strategy='epoch',
        save_strategy='epoch',
        per_device_train_batch_size=32,
        per_device_eval_batch_size=32,
        num_train_epochs=3,
        learning_rate=2e-5,
        weight_decay=0.01,
        load_best_model_at_end=True,
        metric_for_best_model='f1',
        logging_steps=20,
        fp16=torch.cuda.is_available(),
        report_to='none'
    )

    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=train_ds,
        eval_dataset=val_ds,
        compute_metrics=compute_metrics,
    )

    trainer.train()

    # 7. Save model
    output_dir = "nlp_model"
    model.save_pretrained(output_dir)
    tokenizer.save_pretrained(output_dir)
    print(f"Model exported to {output_dir}/")

    # 8. Test set evaluation
    model.to(device)
    model.eval()
    preds, probs = [], []
    for text in test_df['text']:
        inputs = tokenizer(text, return_tensors='pt', truncation=True, padding=True, max_length=128).to(device)
        with torch.no_grad():
            logits = model(**inputs).logits
            probs.append(torch.softmax(logits, dim=1)[0][1].item())
            preds.append(logits.argmax().item())

    test_df['predicted'] = preds
    test_df['confidence'] = probs
    print("\nTest Evaluation:")
    print(classification_report(test_df['label'], test_df['predicted'], target_names=['Not Dark Pattern', 'Dark Pattern']))

if __name__ == '__main__':
    main()
```

---

## 11. Troubleshooting & Common Pitfalls

| Issue | Cause | Fix |
| :--- | :--- | :--- |
| **CUDA Out of Memory (OOM)** | Batch size is too large for GPU VRAM | Reduce `per_device_train_batch_size` from `32` to `16` or `8`. |
| **High False Positive Rate** | Imbalanced dataset with too few benign e-commerce samples | Collect more negative samples (e.g., normal product reviews, breadcrumbs, return policies) to balance `label=0`. |
| **Overfitting after 2+ Epochs** | Dataset is small or learning rate is too high | Decrease `num_train_epochs` to `2` or `3`, or set `weight_decay=0.05`. |
| **`DistilBertTokenizer` Missing** | Using outdated transformers library | Run `pip install --upgrade transformers datasets`. |
| **Predictions slow in browser extension** | Batching not utilized or max_length too large | Keep `max_sequence_length=128` and send batched requests to `/predict` rather than single-snippet HTTP requests. |
