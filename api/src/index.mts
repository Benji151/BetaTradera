import dotenv from "dotenv";
import express, { json } from "express";
import cors from "cors";
import { createServer } from "node:http";
import { Server } from "socket.io";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { registerRouter } from "./routers/registerRouter.mjs";
import { loginRouter } from "./routers/loginRouter.mjs";
import { logoutRouter } from "./routers/logoutRouter.mjs";
import { registerAuctionSocketHandlers } from "./socket/auctionSocket.mjs";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "./types/socket.mjs";
import { auctionRouter } from "./routers/auctionRoutes.mjs";
import { verifyToken } from "./middleware/auth.mjs";

dotenv.config();

const app = express();

const allowedOrigins = ["http://localhost:5173", "http://localhost:5174"];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

const server = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
  cors: {
    origin: allowedOrigins,
    credentials: true,
  },
});

io.use((socket, next) => {
  const cookies = socket.handshake.headers.cookie;

  if (!cookies) {
    socket.data.user = null;
    return next();
  }
  const loginCookie = cookies
    .split(";")
    .find((cookie) => cookie.trim().startsWith("login="));

  if (!loginCookie) {
    socket.data.user = null;
    return next();
  }

  const token = loginCookie.split("=")[1];
  if (!token) {
    return next(new Error("Invalid login cookie format"));
  }

  try {
    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      return next(new Error("JWT secret not configured"));
    }

    const decoded = verifyToken(token, JWT_SECRET);
    socket.data.user = decoded;
    next();
  } catch {
    socket.data.user = null;
    next();
  }
});

io.on("connection", (socket) => {
  registerAuctionSocketHandlers(io, socket);
  console.log("A new user connected");

  socket.on("disconnect", () => {
    console.log("A user disconnected");
  });
});

const port = process.env.PORT || 3000;
const dbUrl = process.env.MONGO_URL;

if (!dbUrl) throw Error("You are missing Mongo Url");

app.use(json());
app.use(cookieParser());

app.use("/register", registerRouter);
app.use("/login", loginRouter);
app.use("/logout", logoutRouter);
app.use("/auctions", auctionRouter);

app.get("/", (_, res) => {
  res.json({
    message: "Auktions-API är igång!",
    endpoints: {
      getAll: "GET /auctions",
      getOne: "GET /auctions/:id",
      create: "POST /auctions",
    },
  });
});

server.listen(port, async () => {
  try {
    await mongoose.connect(dbUrl);
    console.log("Api is running on port " + port);
  } catch (error) {
    console.error(error);
  }
});
