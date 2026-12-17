import client from "./client";

export const getDetections = async (params = {}) => {
  const response = await client.get("/detections", { params });
  return response.data;
};

export const getDetectionById = async (id) => {
  const response = await client.get(`/detections/${id}`);
  return response.data;
};

export const getOverviewStats = async () => {
  const response = await client.get("/dashboard/overview");
  return response.data;
};

export const getWebsiteScores = async (params = {}) => {
  const response = await client.get("/dashboard/website-scores", { params });
  return response.data;
};

export const getTrends = async (range = "7d") => {
  const days =
    typeof range === "number"
      ? range
      : parseInt(String(range).replace(/\D/g, ""), 10) || 7;
  const response = await client.get("/dashboard/trends", {
    params: { days, range },
  });
  return response.data;
};

export const scanSnippets = async ({
  url = "https://live-playground.patternguard.ai",
  domain = "live-playground.patternguard.ai",
  textSnippets = [],
  skipSave = true,
}) => {
  const response = await client.post("/scan", {
    url,
    domain,
    textSnippets,
    skipSave,
  });
  return response.data;
};
