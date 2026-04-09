const API_BASE_URL = "http://127.0.0.1:5000/api";

const healthStatus = document.getElementById("health-status");
const healthMessage = document.getElementById("health-message");
const authStatus = document.getElementById("auth-status");
const authMessage = document.getElementById("auth-message");
const refreshButton = document.getElementById("refresh-button");

const setCardState = (valueNode, messageNode, status, message, tone) => {
  valueNode.textContent = status;
  valueNode.className = `card-value ${tone}`;
  messageNode.textContent = message;
};

const loadStatus = async () => {
  setCardState(healthStatus, healthMessage, "Checking...", "Calling /api/health", "pending");
  setCardState(authStatus, authMessage, "Checking...", "Calling /api/auth", "pending");

  try {
    const healthResponse = await fetch(`${API_BASE_URL}/health`);
    const healthData = await healthResponse.json();

    setCardState(
      healthStatus,
      healthMessage,
      healthResponse.ok ? "Online" : "Issue",
      healthData.message || "Health route responded.",
      healthResponse.ok ? "success" : "error"
    );
  } catch (error) {
    setCardState(
      healthStatus,
      healthMessage,
      "Offline",
      "Could not reach the backend server.",
      "error"
    );
  }

  try {
    const authResponse = await fetch(`${API_BASE_URL}/auth`);
    const authData = await authResponse.json();

    setCardState(
      authStatus,
      authMessage,
      authResponse.ok ? "Ready" : "Issue",
      authData.message || "Auth route responded.",
      authResponse.ok ? "success" : "error"
    );
  } catch (error) {
    setCardState(
      authStatus,
      authMessage,
      "Offline",
      "Auth route is not reachable yet.",
      "error"
    );
  }
};

refreshButton.addEventListener("click", loadStatus);

loadStatus();
