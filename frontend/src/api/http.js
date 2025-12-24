// frontend/src/api/http.js
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000", // backend écoute ici
  headers: {
    "Content-Type": "application/json",
  },
});

const SESSION_KEY = "repapp:user";

function readSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.warn("Session illisible", error);
    return null;
  }
}

api.interceptors.request.use((config) => {
  const session = readSession();
  const sessionId = session?.id || session?._id || session?.userId || session?.username;
  if (sessionId) {
    config.headers["x-user-id"] = sessionId;
  } else {
    delete config.headers["x-user-id"];
  }

  if (session?.role) {
    config.headers["x-user-role"] = session.role;
  } else {
    delete config.headers["x-user-role"];
  }

  if (session?.username) {
    config.headers["x-user-username"] = session.username;
  } else {
    delete config.headers["x-user-username"];
  }

  const humanName = session?.fullName || session?.name;
  if (humanName) {
    config.headers["x-user-name"] = humanName;
  } else {
    delete config.headers["x-user-name"];
  }

  if (session?.token) {
    config.headers.Authorization = `Bearer ${session.token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    if (status === 401 || status === 403) {
      error.isAuthorizationError = true;
      error.userMessage =
        status === 401
          ? "Session expirée, veuillez vous reconnecter."
          : "Accès refusé pour ce rôle.";
    }
    return Promise.reject(error);
  }
);

export default api;
