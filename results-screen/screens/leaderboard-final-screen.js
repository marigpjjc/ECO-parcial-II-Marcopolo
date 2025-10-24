//Pantalla final del juego

import { makeRequest } from "../app.js";

let sortMode = "score";

export default function renderFinalScreen(gameData) {
  const app = document.getElementById("app");

  if (!gameData.winner) {
    app.innerHTML = `
      <div class="final-container">
        <div class="loading">
          <p>Cargando resultados finales...</p>
        </div>
      </div>
    `;
    return;
  }

  let sortedRanking = [...gameData.ranking];
  if (sortMode === "name") {
    sortedRanking.sort((a, b) => a.nickname.localeCompare(b.nickname));
  } else {
    sortedRanking.sort((a, b) => b.score - a.score);
  }

  const rankingHTML = sortedRanking
    .map((player, index) => {

      let positionClass = "";
      let positionDisplay = "";
      
      if (sortMode === "score") {
        if (index === 0) {
          positionClass = "first";
          positionDisplay = "1°";
        } else if (index === 1) {
          positionClass = "second";
          positionDisplay = "2°";
        } else if (index === 2) {
          positionClass = "third";
          positionDisplay = "3°";
        } else {
          positionDisplay = `${index + 1}°`;
        }
      } else {

        positionDisplay = `${index + 1}`;
      }

      const scoreColor = player.score > 0 ? "#4ade80" : player.score < 0 ? "#f87171" : "#ffd700";

      return `
        <div class="ranking-item ${positionClass}">
          <div class="ranking-position">${positionDisplay}</div>
          <div class="ranking-player-info">
            <div class="ranking-player-name">${player.nickname}</div>
          </div>
          <div class="ranking-player-score" style="color: ${scoreColor};">
            ${player.score} pts
          </div>
        </div>
      `;
    })
    .join("");

  app.innerHTML = `
    <div class="final-container">
      <!-- Anuncio del ganador -->
      <div class="winner-announcement">
        <div class="winner-title">Tenemos un Ganador</div>
        <div class="winner-name">${gameData.winner.nickname}</div>
        <div class="winner-score">Puntaje final: ${gameData.winner.score} puntos</div>
      </div>

      <!-- Ranking completo -->
      <div class="ranking-container">
        <h2 class="ranking-title">RANKING FINAL</h2>
        
        <button class="sort-button" id="sort-toggle-btn">
          ${sortMode === "score" ? "Ordenar Alfabéticamente" : "Ordenar por Puntaje"}
        </button>

        <div class="ranking-list">
          ${rankingHTML}
        </div>

        <!-- Botones de acción -->
        <div class="button-group">
          <button class="reset-button" id="reset-game-btn">Reiniciar Juego</button>
        </div>
      </div>
    </div>
  `;

  attachEventListeners();
}

function attachEventListeners() {
  
  const sortBtn = document.getElementById("sort-toggle-btn");
  if (sortBtn) {
    sortBtn.addEventListener("click", () => {
      
      sortMode = sortMode === "score" ? "name" : "score";
      
      import("../app.js").then((module) => {
        module.renderCurrentScreen();
      });
    });
  }

  const resetBtn = document.getElementById("reset-game-btn");
  if (resetBtn) {
    resetBtn.addEventListener("click", async () => {
      const confirmReset = confirm(
        "¿Estás seguro de que quieres reiniciar el juego? Se perderán todos los puntajes y comenzará una nueva partida."
      );
      if (confirmReset) {
        sortMode = "score";
        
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

export { sortMode };
