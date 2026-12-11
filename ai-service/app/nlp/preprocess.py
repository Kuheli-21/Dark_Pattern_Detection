import re
import html
from typing import List

# Patterns representing trivial prices, percentages, or short standalone metadata (not dark patterns)
_PRICE_ONLY_RE = re.compile(
    r'^(?:m\.?r\.?p\.?:?\s*)?[₹$€£¥]\s*[\d,]+(?:\.\d{1,2})?(?:\s*/\s*\w+)?\.?$',
    re.IGNORECASE,
)
_DISCOUNT_TAG_RE = re.compile(
    r'^(?:up\s+to|min(?:imum)?|flat|extra|get)?\s*\d{1,3}\s*%(?:\s*[-–to]+\s*\d{1,3}\s*%)?\s*off\b[^.!?]{0,25}$',
    re.IGNORECASE,
)
_COUNTER_OR_TIME_RE = re.compile(
    r'^\d[\d,.+kKmM]*\s+(?:mins?|minutes?|hrs?|hours?|days?|weeks?|months?|years?|secs?|seconds?|ratings?|reviews?|comments?|views?|subscribers?|notifications?|items?|bought)\b(?:\s+in\s+past\s+\w+)?\.?$',
    re.IGNORECASE,
)


def clean_text(text: str) -> str:
    if not isinstance(text, str):
        return ""
    # Strip HTML tags
    text = re.sub(r'<[^>]*>', '', text)
    # Decode HTML entities
    text = html.unescape(text)
    # Replace multiple whitespaces and newlines with a single space
    text = re.sub(r'\s+', ' ', text)
    # Strip boundary spaces
    return text.strip()


def is_non_semantic_metadata(text: str) -> bool:
    """
    Returns True for trivial standalone prices, percentage discount tags, or pure counters/durations
    that should never trigger dark-pattern alarms on their own.
    """
    if not text:
        return True
    if _PRICE_ONLY_RE.match(text):
        return True
    if _DISCOUNT_TAG_RE.match(text):
        return True
    if _COUNTER_OR_TIME_RE.match(text):
        return True
    # Pure numbers/punctuation with no alphabetic words
    if not re.search(r'[a-zA-Z]{2,}', text):
        return True
    return False


def batch_clean(snippets: List[str]) -> List[str]:
    return [clean_text(s) for s in snippets]
