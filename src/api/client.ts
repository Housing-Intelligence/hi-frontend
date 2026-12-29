
import axios from "axios";

const createApiClient = (baseURL: string) => {
  const client = axios.create({
    baseURL,
    headers: {
      "Content-Type": "application/json",
    },
  });

  // Attach JWT to every request
  client.interceptors.request.use((config) => {
    const token = localStorage.getItem("accessToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  // Handle authentication errors globally
  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem("accessToken");

        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }

      return Promise.reject(error);
    }
  );

  return client;
};

export const authApiClient = createApiClient(
  import.meta.env.VITE_AUTH_API_BASE_URL
);

export const conversationApiClient = createApiClient(
  import.meta.env.VITE_CONVERSATION_API_BASE_URL
);

export const aiApiClient = createApiClient(
  import.meta.env.VITE_AI_API_BASE_URL
);
