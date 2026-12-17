import axios from "axios";

// In-memory access token storage
let memoryAccessToken = null;

export const setAccessToken = (token) => {
  memoryAccessToken = token;
};

export const getAccessToken = () => {
  return memoryAccessToken;
};

export const inferCategoryFromText = (snippet) => {
  const lower = (snippet || "").toLowerCase();
  if (
    lower.includes("risk") ||
    lower.includes("no thanks") ||
    lower.includes("prefer")
  ) {
    return "Confirmshaming";
  }
  if (
    lower.includes("warranty") ||
    lower.includes("basket") ||
    lower.includes("add")
  ) {
    return "Sneak into Basket";
  }
  if (
    lower.includes("left") ||
    lower.includes("stock") ||
    lower.includes("hurry")
  ) {
    return "Fake Scarcity";
  }
  if (
    lower.includes("bill") ||
    lower.includes("recur") ||
    lower.includes("subscribe") ||
    lower.includes("try free")
  ) {
    return "Subscription Trap";
  }
  if (
    lower.includes("fee") ||
    lower.includes("charge") ||
    lower.includes("processing")
  ) {
    return "Hidden Costs";
  }
  if (
    lower.includes("close") ||
    lower.includes("switch") ||
    lower.includes("bait")
  ) {
    return "Bait and Switch";
  }
  if (
    lower.includes("other people") ||
    lower.includes("shoppers") ||
    lower.includes("social proof") ||
    lower.includes("looking at")
  ) {
    return "Fake Social Proof";
  }
  if (lower.includes("popup") || lower.includes("nag")) {
    return "Nagging";
  }
  if (
    lower.includes("preselected") ||
    lower.includes("default") ||
    lower.includes("pre-ticked")
  ) {
    return "Preselection";
  }
  return "Forced Action";
};

const client = axios.create({
  baseURL: "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Attach Bearer Token
client.interceptors.request.use(
  (config) => {
    if (memoryAccessToken && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${memoryAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response Interceptor: Handle 401 Token Refresh & Real Backend Errors (No Mock Fallback)
client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    const isBackendDown =
      !error.response ||
      error.code === "ERR_NETWORK" ||
      error.code === "ECONNREFUSED" ||
      error.code === "ERR_CONNECTION_REFUSED" ||
      [502, 503, 504].includes(error.response?.status);

    if (isBackendDown) {
      error.isBackendUnavailable = true;
      error.friendlyMessage =
        "Cannot reach the backend API (port 5000). Ensure Express backend and MongoDB are running.";
      return Promise.reject(error);
    }

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      if (
        originalRequest.url?.includes("/auth/refresh") ||
        originalRequest.url?.includes("/auth/login") ||
        originalRequest.url?.includes("/auth/signup")
      ) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return client(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshResponse = await client.post("/auth/refresh");
        const newToken = refreshResponse.data.accessToken;
        setAccessToken(newToken);
        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return client(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        setAccessToken(null);
        window.dispatchEvent(new Event("auth:logout"));
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default client;
