const { Server } = require("socket.io");
const playersDb = require("../db/players.db");

let io;

const initSocketInstance = (httpServer) => {
  io = new Server(httpServer, {
    path: "/real-time",
    cors: {
      origin: "*",
    },
  });

  io.on("connection", (socket) => {
    console.log(`Usuario conectado: ${socket.id}`);

    socket.on("disconnect", () => {
      console.log(`Usuario desconectado: ${socket.id}`);
      
      const player = playersDb.findPlayerById(socket.id);
      if (player) {
        console.log(`Removiendo jugador: ${player.nickname}`);
        playersDb.removePlayer(socket.id);
        
        const gameData = playersDb.getGameData();
        io.emit("playerDisconnected", {
          playerId: socket.id,
          playerName: player.nickname,
          players: gameData.players,
        });
      }
    });
  });
};

const emitToSpecificClient = (socketId, eventName, data) => {
  if (!io) {
    throw new Error("Socket.io instance is not initialized");
  }
  io.to(socketId).emit(eventName, data);
};

const emitEvent = (eventName, data) => {
  if (!io) {
    throw new Error("Socket.io instance is not initialized");
  }
  io.emit(eventName, data);
};

module.exports = {
  emitEvent,
  initSocketInstance,
  emitToSpecificClient,
};
