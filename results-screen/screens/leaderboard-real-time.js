//Primera pantalla con los resultados en tiempo real

import { makeRequest } from "../app.js";

export default function renderRealtimeScreen(gameData) {
  const app = document.getElementById("app");

  if (!gameData.players || gameData.players.length === 0) {
    app.innerHTML = `
      <div class="realtime-container">
        <h2 class="screen-title">TABLA DE POSICIONES EN TIEMPO REAL</h2>
        <div class="empty-state">
          <p>Esperando que los jugadores se unan al juego...</p>
          <p style="margin-top: 20px;">Conectado al servidor</p>
        </div>
        <button class="reset-button" id="reset-game-btn">Reiniciar Juego</button>
      </div>
    `;
    attachResetButtonListener();
    return;
  }

  const sortedPlayers = [...gameData.players].sort((a, b) => b.score - a.score);

  const playersHTML = sortedPlayers
    .map((player, index) => {
      const positionEmoji = index === 0 ? "1" : index === 1 ? "2" : index === 2 ? "3" : `${index + 1}°`;
      const roleDisplay = player.role
        ? player.role === "marco"
          ? "Marco"
          : player.role === "polo-especial"
          ? "Polo Especial"
          : "Polo"
        : "Sin rol";

      const scoreColor = player.score > 0 ? "#4ade80" : player.score < 0 ? "#f87171" : "#ffd700";

      return `
        <div class="player-card">
          <div class="player-info">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 1.5rem;">${positionEmoji}</span>
              <div>
                <div class="player-name">${player.nickname}</div>
                <div class="player-role">${roleDisplay}</div>
              </div>
            </div>
          </div>
          <div class="player-score" style="color: ${scoreColor};">
            ${player.score} pts
          </div>
        </div>
      `;
    })
    .join("");

  let roundResultHTML = "";
  if (gameData.lastRoundResult) {
    const result = gameData.lastRoundResult;
    roundResultHTML = `
      <div class="round-info">
        <h3 class="round-title">Última Ronda</h3>
        <p class="round-message">${result.message}</p>
        ${
          result.marcoPoints
            ? `<p style="margin-top: 10px;">
                <strong>${result.marcoName}:</strong> 
                <span style="color: ${result.marcoPoints > 0 ? "#4ade80" : "#f87171"};">
                  ${result.marcoPoints > 0 ? "+" : ""}${result.marcoPoints} puntos
                </span>
              </p>`
            : ""
        }
        ${
          result.poloPoints
            ? `<p>
                <strong>${result.poloName}:</strong> 
                <span style="color: ${result.poloPoints > 0 ? "#4ade80" : "#f87171"};">
                  ${result.poloPoints > 0 ? "+" : ""}${result.poloPoints} puntos
                </span>
              </p>`
            : ""
        }
        ${
          result.poloEspecialPoints && result.poloEspecialName
            ? `<p>
                <strong>${result.poloEspecialName}:</strong> 
                <span style="color: ${result.poloEspecialPoints > 0 ? "#4ade80" : "#f87171"};">
                  ${result.poloEspecialPoints > 0 ? "+" : ""}${result.poloEspecialPoints} puntos
                </span>
              </p>`
            : ""
        }
      </div>
    `;
  }

  app.innerHTML = `
    <div class="realtime-container">
      <h2 class="screen-title">TABLA DE POSICIONES EN TIEMPO REAL</h2>
      
      <div class="players-list">
        ${playersHTML}
      </div>

      ${roundResultHTML}

      <button class="reset-button" id="reset-game-btn">Reiniciar Juego</button>
    </div>
  `;

  attachResetButtonListener();
}

function attachResetButtonListener() {
  const resetBtn = document.getElementById("reset-game-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", async () => {
      const confirmReset = confirm("¿Estás seguro de que quieres reiniciar el juego? Se perderán todos los puntajes.");
      if (confirmReset) {
        const result = await makeRequest("/api/game/reset", "POST", {});
        if (result.success) {
          console.log("Game reset successfully");
        } else {
          alert("Error al reiniciar el juego. Por favor, intenta de nuevo.");
        }
      }
    });
  }
}
