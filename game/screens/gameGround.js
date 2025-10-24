import { navigateTo, socket, makeRequest } from "../app.js";

export default function renderGameGround(data) {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div id="game-ground">
      <h2 id="game-nickname-display">${data.nickname}</h2>
      <p>Tu rol es:</p>
      <h2 id="role-display">${data.role}</h2>
      <div id="score-display" style="background: rgba(255,255,255,0.2); padding: 15px; border-radius: 10px; margin: 20px 0;">
        <p style="font-size: 1.2rem; margin: 0;">Puntuación:</p>
        <h2 id="current-score" style="font-size: 2.5rem; color: #ffd700; margin: 5px 0; transition: all 0.3s ease;">0 pts</h2>
        <p id="score-change" style="font-size: 1.3rem; font-weight: bold; margin: 5px 0; transition: all 0.5s ease; opacity: 0;"></p>
      </div>
      <h2 id="shout-display"></h2>
      <div id="pool-players"></div>
      <button id="shout-button">Gritar ${data.role}</button>
    </div>
  `;

  const nickname = data.nickname;
  const polos = [];
  const myRole = data.role;
  const shoutbtn = document.getElementById("shout-button");
  const shoutDisplay = document.getElementById("shout-display");
  const container = document.getElementById("pool-players");
  const currentScoreEl = document.getElementById("current-score");
  const scoreChangeEl = document.getElementById("score-change");
  
  let myCurrentScore = 0;

  if (myRole !== "marco") {
    shoutbtn.style.display = "none";
  }

  shoutDisplay.style.display = "none";

  // Replace socket.emit with HTTP requests
  shoutbtn.addEventListener("click", async () => {
    if (myRole === "marco") {
      await makeRequest("/api/game/marco", "POST", {
        socketId: socket.id,
      });
    }
    if (myRole === "polo" || myRole === "polo-especial") {
      await makeRequest("/api/game/polo", "POST", {
        socketId: socket.id,
      });
    }
    shoutbtn.style.display = "none";
  });

  // Add event listener to the container for all buttons: this is called event delegation
  container.addEventListener("click", async function (event) {
    if (event.target.tagName === "BUTTON") {
      const key = event.target.dataset.key;
      await makeRequest("/api/game/select-polo", "POST", {
        socketId: socket.id,
        poloId: key,
      });
    }
  });

  socket.off("notification");
  socket.off("notifyGameOver");
  socket.off("updateMyScore");
  socket.off("gameReset");

  // Keep socket.on listeners for receiving notifications
  socket.on("notification", (data) => {
    console.log("Notification", data);
    if (myRole === "marco") {
      container.innerHTML =
        "<p>Haz click sobre el polo que quieres escoger:</p>";
      polos.push(data);
      polos.forEach((elemt) => {
        const button = document.createElement("button");
        button.innerHTML = `Un jugador gritó: ${elemt.message}`;
        button.setAttribute("data-key", elemt.userId);
        container.appendChild(button);
      });
    } else {
      shoutbtn.style.display = "block";
      shoutDisplay.innerHTML = `Marco ha gritado: ${data.message}`;
      shoutDisplay.style.display = "block";
    }
  });

  // Keep socket.on listeners for game over notification
  socket.on("notifyGameOver", (data) => {
    navigateTo("/gameOver", { message: data.message, nickname });
  });

  socket.on("updateMyScore", (data) => {
    console.log("Score update received:", data);
    
    myCurrentScore = data.newScore;
    const scoreColor = myCurrentScore > 0 ? "#4ade80" : myCurrentScore < 0 ? "#f87171" : "#ffd700";
    currentScoreEl.textContent = `${myCurrentScore} pts`;
    currentScoreEl.style.color = scoreColor;
    
    if (data.change !== 0) {
      const changeColor = data.change > 0 ? "#4ade80" : "#f87171";
      const changeSign = data.change > 0 ? "+" : "";
      scoreChangeEl.textContent = `${changeSign}${data.change} pts`;
      scoreChangeEl.style.color = changeColor;
      
      scoreChangeEl.style.fontSize = "2rem";
      scoreChangeEl.style.opacity = "1";
      
      setTimeout(() => {
        scoreChangeEl.style.opacity = "0";
        scoreChangeEl.style.fontSize = "1.3rem";
        setTimeout(() => {
          scoreChangeEl.textContent = "";
        }, 500);
      }, 3000);
    }
  });

  socket.on("gameReset", (data) => {
    console.log("Game reset:", data);
    
    myCurrentScore = 0;
    currentScoreEl.textContent = "0 pts";
    currentScoreEl.style.color = "#ffd700";
    scoreChangeEl.textContent = "";
    scoreChangeEl.style.opacity = "0";
    
    alert("El juego ha sido reiniciado. Todos los puntajes vuelven a 0.");
  });
}
