import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";

import connectDb from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import Message from "./models/Message.js";

dotenv.config();
connectDb();

const app = express();
const server = http.createServer(app);
const PORT = 5000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/chat", chatRoutes);

const io = new Server(server, {
  cors: { origin: "http://localhost:5173" },
});

const connectedUsers = new Map();

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  socket.on("register-user", (user) => {
    connectedUsers.set(socket.id, {
      socketId: socket.id,
      username: user.username,
    });
    io.emit("connected-users", Array.from(connectedUsers.values()));
  });

  // ✅ MESSAGE (FIXED)
  socket.on("message", async (msg) => {
    try {
      if (!msg.sessionId) {
        console.warn("⚠️ Dropped message (missing sessionId)", msg);
        return;
      }

      const savedMessage = await Message.create({
        from: msg.from,
        text: msg.text,
        sessionId: msg.sessionId,
      });

      // send to ALL clients
      io.emit("message", savedMessage);
    } catch (err) {
      console.error("❌ Message save failed:", err);
    }
  });

  socket.on("typing", (data) => {
    socket.broadcast.emit("typing", data);
  });

  socket.on("stop-typing", () => {
    socket.broadcast.emit("stop-typing");
  });

  socket.on("disconnect", () => {
    connectedUsers.delete(socket.id);
    io.emit("connected-users", Array.from(connectedUsers.values()));
  });
});

server.listen(PORT, () =>
  console.log(`✅ Server running on http://localhost:${PORT}`)
);
