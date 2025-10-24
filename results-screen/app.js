//Pantalla con los resultados en tiempo real y final del juego

import renderRealtimeScreen from "./screens/leaderboard-real-time.js";
import renderFinalScreen from "./screens/leaderboard-final-screen.js";

const socket = io("/", { path: "/real-time" });

let currentScreen = "realtime"; 
let gameData = {
  players: [],
  winner: null,
  ranking: [],
  lastRoundResult: null,
};

function clearApp() {
  document.getElementById("app").innerHTML = "";
}

function renderCurrentScreen() {
  clearApp();
  if (currentScreen === "realtime") {
    renderRealtimeScreen(gameData);
  } else if (currentScreen === "final") {
    renderFinalScreen(gameData);
  }
}

async function makeRequest(url, method, body) {
  try {
    const BASE_URL = "http://localhost:5050";
    let response = await fetch(`${BASE_URL}${url}`, {
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("API request failed:", error);
    return { success: false, error: error.message };
  }
}

async function loadInitialPlayers() {
  try {
    const response = await makeRequest("/api/players", "GET");
    if (response && Array.isArray(response)) {
      gameData.players = response;
      renderCurrentScreen();
    }
  } catch (error) {
    console.error("Error loading players:", error);
  }
}

socket.on("userJoined", (data) => {
  console.log("User joined:", data);
  gameData.players = data.players || [];
  renderCurrentScreen();
});

socket.on("playerDisconnected", (data) => {
  console.log("Player disconnected:", data);
  gameData.players = data.players || [];
  renderCurrentScreen();
});

socket.on("scoresUpdated", (data) => {
  console.log("Scores updated:", data);
  gameData.players = data.players || [];
  renderCurrentScreen();
});

socket.on("roundResult", (data) => {
  console.log("Round result:", data);
  gameData.lastRoundResult = data;
  renderCurrentScreen();
});

socket.on("gameFinished", (data) => {
  console.log("Game finished:", data);
  currentScreen = "final";
  gameData.winner = data.winner;
  gameData.ranking = data.ranking || [];
  renderCurrentScreen();
});

socket.on("gameReset", (data) => {
  console.log("Game reset:", data);
  currentScreen = "realtime";
  gameData = {
    players: [],
    winner: null,
    ranking: [],
    lastRoundResult: null,
  };

  loadInitialPlayers();
});

loadInitialPlayers();

export { socket, makeRequest, renderCurrentScreen, gameData };
