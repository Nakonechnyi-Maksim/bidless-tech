import "dotenv/config";
import express from "express";
import cors from "cors";
import { createServer } from "http";
import { Server } from "socket.io";
import cookieParser from "cookie-parser";

import topicRouter from "./routes/topics.route";
import userRouter from "./routes/users.route";
import authRouter from "./routes/auth.route";
import messagesRouter from "./routes/messages.route";
import moderationRouter from "./routes/moderation.route.js";

import { errorHandler, notFound } from "./middlewares/error";
import { runMigrations } from "./db/migrate";
import { initSockets } from "./sockets/index";

const app = express();

app.set("trust proxy", 1);

const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/moderation", moderationRouter);
app.use("/api/topics", topicRouter);
app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/messages", messagesRouter);

app.use(notFound);
app.use(errorHandler);

initSockets(io);

const PORT = Number(process.env.API_PORT) || 3000;

async function start() {
  try {
    await runMigrations();

    httpServer.listen(PORT, () => {
      console.log(`🚀 Server: http://localhost:${PORT}`);
      console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Ошибка миграции, сервер не запущен:", err);
    process.exit(1);
  }
}

start();
