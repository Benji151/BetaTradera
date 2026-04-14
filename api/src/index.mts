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
//import type { AuctionChat } from "./models/auctionChat.mjs";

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

// const auctions = ["Lampor", "Glas", "Skor"];
// const auctionChat: AuctionChat[] = [];

io.on("connection", (socket) => {
  registerAuctionSocketHandlers(io, socket);
  console.log("A new user connected");

  // socket.on("newBid", (theBid: Bid)

  socket.on("disconnect", () => {
    console.log("A user disconnected");
  });
});

const port = process.env.PORT || 3000;
const dbUrl = process.env.MONGO_URL;

if (!dbUrl) throw Error("You are missing Mongo Url");

app.use(json());
app.use(cookieParser());

//Våra routers ska läggas in här:
app.use("/register", registerRouter);
app.use("/login", loginRouter);
app.use("/logout", logoutRouter);
app.use("/auctions", auctionRouter);

// Test-route
app.get("/", (req, res) => {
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
