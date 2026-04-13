import "./style/main.scss";

import { AUCTION_CARDS } from "./ts/data/allContent";


import { buildHeader } from "./ts/components/header";
import { buildAuctionList } from "./ts/components/auctionCard";
import {buildAuctionDetail} from "./ts/components/auctionDetail";
import { io } from "socket.io-client";
import type { Bid } from "./models/Bid";

const mainFunction = () => {
  buildHeader();
  buildAuctionList(AUCTION_CARDS);
  buildAuctionDetail(AUCTION_CARDS[0]);
};

mainFunction();

const socket = io("http://localhost:3000");

const joinBtn = document.getElementById("joinAuctionBtn");
const leaveBtn = document.getElementById("leaveAuctionBtn");
const auctionIdInput = document.getElementById("auctionId") as HTMLInputElement;
const usernameInput = document.getElementById("username") as HTMLInputElement;
const bidInput = document.getElementById("theBid") as HTMLInputElement;

joinBtn?.addEventListener("click", (e) => {
  e.preventDefault();

  const auctionId = auctionIdInput.value.trim();
  if (!auctionId) return;

  socket.emit("joinAuction", { auctionId });
});

leaveBtn?.addEventListener("click", (e) => {
  e.preventDefault();

  const auctionId = auctionIdInput.value.trim();
  if (!auctionId) return;

  socket.emit("leaveAuction", { auctionId });
  console.log("You left the auction with id: ", auctionId);
});

document.getElementById("bidBtn")?.addEventListener("click", (e) => {
  e.preventDefault();

  const auctionId = auctionIdInput.value.trim();
  const userId = usernameInput.value.trim();
  const amount = Number(bidInput.value);

  //För testning
  console.log("Sending bid", { auctionId, userId, amount });
  //

  if (!auctionId || !userId || !amount) return;

  socket.emit("newBid", {
    auctionId,
    bid: { userId, amount } as Bid,
  });
});

//Test auction id:
// const auctionId = "69d76c6050fda465cc927946";
//

socket.on("auctionData", (auction) => {
  console.log("Received auction data: ", auction);
});

socket.on("bidUpdated", (newBid) => {
  console.log("Bid accepted:", newBid);
});

socket.on("bidRejected", (reason) => {
  console.error("Bid rejected:", reason);
});

socket.on("error", (error) => {
  console.error("Socket error: ", error.message);
});
