import "dotenv/config";
import express from "express";
import cors from "cors";
import topicRouter from "./routes/topics.route";
import userRouter from "./routes/users.route";
import authRouter from "./routes/auth.route";
import messagesRouter from "./routes/messages.route";
import { errorHandler, notFound } from "./middlewares/error";
import cookieParser from "cookie-parser";
import { runMigrations } from "./db/migrate";

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/topics", topicRouter);
app.use("/api/users", userRouter);
app.use("/api/auth", authRouter);
app.use("/api/messages", messagesRouter);

app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.API_PORT) || 3000;

async function start() {
  try {
    await runMigrations(); // сначала миграции
    app.listen(PORT, () => {
      console.log(`🚀 Server: http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Ошибка миграции, сервер не запущен:", err);
    process.exit(1); // не стартуем с несинхронизированной БД
  }
}

start();
