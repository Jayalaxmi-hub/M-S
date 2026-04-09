import { mockApiRequest } from "./mockApi";

const API_BASE_URL = "http://localhost:5000/api";

const createHeaders = (token, extraHeaders = {}) => {
  const headers = {
    "Content-Type": "application/json",
    ...extraHeaders,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

export const apiRequest = async (path, options = {}) => {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: createHeaders(options.token, options.headers),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  } catch (error) {
    if (error instanceof TypeError) {
      return mockApiRequest(path, options);
    }

    if (typeof error?.message === "string" && error.message.toLowerCase().includes("failed to fetch")) {
      return mockApiRequest(path, options);
    }

    if (typeof error?.message === "string" && error.message.toLowerCase().includes("networkerror")) {
      return mockApiRequest(path, options);
    }

    if (typeof error?.message === "string" && error.message.toLowerCase().includes("load failed")) {
      return mockApiRequest(path, options);
    }

    throw error;
  }
};
