const playersDb = require("../db/players.db");
const {
  emitEvent,
  emitToSpecificClient,
} = require("../services/socket.service");

const joinGame = async (req, res) => {
  try {
    const { nickname, socketId } = req.body;
    playersDb.addPlayer(nickname, socketId);

    const gameData = playersDb.getGameData();
    emitEvent("userJoined", gameData);

    res.status(200).json({ success: true, players: gameData.players });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const startGame = async (req, res) => {
  try {
    const playersWithRoles = playersDb.assignPlayerRoles();

    playersWithRoles.forEach((player) => {
      emitToSpecificClient(player.id, "startGame", player.role);
      emitToSpecificClient(player.id, "updateMyScore", {
        newScore: player.score || 0,
        change: 0,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const notifyMarco = async (req, res) => {
  try {
    const { socketId } = req.body;

    const rolesToNotify = playersDb.findPlayersByRole([
      "polo",
      "polo-especial",
    ]);

    rolesToNotify.forEach((player) => {
      emitToSpecificClient(player.id, "notification", {
        message: "Marco!!!",
        userId: socketId,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const notifyPolo = async (req, res) => {
  try {
    const { socketId } = req.body;

    const rolesToNotify = playersDb.findPlayersByRole("marco");

    rolesToNotify.forEach((player) => {
      emitToSpecificClient(player.id, "notification", {
        message: "Polo!!",
        userId: socketId,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const selectPolo = async (req, res) => {
  try {
    const { socketId, poloId } = req.body;

    const myUser = playersDb.findPlayerById(socketId);
    const poloSelected = playersDb.findPlayerById(poloId);
    const allPlayers = playersDb.getAllPlayers();

    if (poloSelected.role === "polo-especial") {
      const updatedMarco = playersDb.updatePlayerScore(socketId, 50);
      const updatedPolo = playersDb.updatePlayerScore(poloId, -10);

      emitToSpecificClient(socketId, "updateMyScore", {
        newScore: updatedMarco.score,
        change: 50,
      });

      emitToSpecificClient(poloId, "updateMyScore", {
        newScore: updatedPolo.score,
        change: -10,
      });

      const roundResult = {
        message: `${myUser.nickname} (Marco) atrapó a ${poloSelected.nickname} (Polo especial)`,
        marcoName: myUser.nickname,
        poloName: poloSelected.nickname,
        marcoPoints: 50,
        poloPoints: -10,
      };

      emitEvent("roundResult", roundResult);

      const winner = playersDb.checkWinner();
      if (winner) {
        const ranking = playersDb.getPlayersByScore();
        emitEvent("gameFinished", { winner, ranking });
      } else {
        const updatedPlayers = playersDb.getAllPlayers();
        emitEvent("scoresUpdated", { players: updatedPlayers });
      }

      allPlayers.forEach((player) => {
        emitToSpecificClient(player.id, "notifyGameOver", {
          message: `El marco ${myUser.nickname} ha ganado, ${poloSelected.nickname} ha sido capturado`,
        });
      });
    } else {
      const updatedMarco = playersDb.updatePlayerScore(socketId, -10);

      emitToSpecificClient(socketId, "updateMyScore", {
        newScore: updatedMarco.score,
        change: -10,
      });

      const poloEspecial = playersDb.findPlayersByRole("polo-especial")[0];
      if (poloEspecial) {
        const updatedPoloEspecial = playersDb.updatePlayerScore(poloEspecial.id, 10);
        
        emitToSpecificClient(poloEspecial.id, "updateMyScore", {
          newScore: updatedPoloEspecial.score,
          change: 10,
        });
      }

      const roundResult = {
        message: `${myUser.nickname} (Marco) NO atrapó al Polo especial. Atrapó a ${poloSelected.nickname}`,
        marcoName: myUser.nickname,
        poloName: poloSelected.nickname,
        marcoPoints: -10,
        poloEspecialPoints: 10,
        poloEspecialName: poloEspecial ? poloEspecial.nickname : "Desconocido",
      };

      emitEvent("roundResult", roundResult);

      const winner = playersDb.checkWinner();
      if (winner) {
        const ranking = playersDb.getPlayersByScore();
        emitEvent("gameFinished", { winner, ranking });
      } else {
        const updatedPlayers = playersDb.getAllPlayers();
        emitEvent("scoresUpdated", { players: updatedPlayers });
      }

      allPlayers.forEach((player) => {
        emitToSpecificClient(player.id, "notifyGameOver", {
          message: `El marco ${myUser.nickname} ha perdido`,
        });
      });
    }

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const resetGame = async (req, res) => {
  try {
    playersDb.resetScores();
    
    emitEvent("gameReset", { message: "El juego ha sido reiniciado" });
    
    res.status(200).json({ success: true, message: "Game reset successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  joinGame,
  startGame,
  notifyMarco,
  notifyPolo,
  selectPolo,
  resetGame,
};
