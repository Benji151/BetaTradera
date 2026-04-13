import "./style/main.scss";

import { AUCTION_CARDS } from "./ts/data/allContent";

import { buildHeader } from "./ts/components/header";
import { buildAuctionList } from "./ts/components/auctionCard";
import { buildAuctionDetail } from "./ts/components/auctionDetail";
import { io } from "socket.io-client";
import type { Bid } from "./models/Bid";

const mainFunction = () => {
  buildHeader();
  document.getElementById("auction-detail-container")!.style.display = "none";
  buildAuctionList(AUCTION_CARDS, (auction) => {
    document.getElementById("auction-list-cards-container")!.style.display =
      "none";
    document.getElementById("auction-detail-container")!.style.display =
      "block";
    buildAuctionDetail(auction);
  });
};

mainFunction();

const socket = io("http://localhost:3000");

//Join auction och leave auction
// Fetch real auctions from the server
socket.on("connect", () => {
  console.log("Connected to server, fetching auctions...");
  socket.emit("getAuctions");
});

socket.on("auctionsList", (auctions) => {
  console.log("Received auctions from server:", auctions);
  if (auctions && auctions.length > 0) {
    const container = document.getElementById("auction-list-cards-container");
    if (container) {
      container.innerHTML = "";
      buildAuctionList(auctions, (auction) => {
        document.getElementById("auction-list-cards-container")!.style.display =
          "none";
        document.getElementById("auction-detail-container")!.style.display =
          "block";
        buildAuctionDetail(auction);
      });
    }
  }
});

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

//JoinAuction
socket.on("auctionData", (auction) => {
  console.log("Received auction data: ", auction);
});

//Bids
socket.on("bidUpdated", (newBid) => {
  console.log("Bid accepted - Full event data:", newBid);
  console.log("Bid amount:", newBid.amount, "Type:", typeof newBid.amount);
  console.log("Bid userId:", newBid.userId);
});

socket.on("bidRejected", (reason) => {
  console.error("Bid rejected:", reason);
});

socket.on("error", (error) => {
  console.error("Socket error: ", error.message);
});

// Skapa auction

const titleInput = document.getElementById("auctionTitle") as HTMLInputElement;
const descriptionInput = document.getElementById(
  "auctionDescription",
) as HTMLTextAreaElement;
const priceInput = document.getElementById(
  "auctionStartingPrice",
) as HTMLInputElement;
const endsAtInput = document.getElementById(
  "auctionEndsAt",
) as HTMLInputElement;

document
  .getElementById("createAuctionBtn")
  ?.addEventListener("click", async (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const startingPrice = Number(priceInput.value);
    const endsAt = endsAtInput.value;

    if (!title || !description || !startingPrice || !endsAt) {
      console.error("Missing auction data");
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/auctions", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          startingPrice,
          endsAt,
        }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        console.error("Create auction failed:", errorData);
        return;
      }

      const createdAuction = await response.json();
      console.log("Auction created:", createdAuction);
    } catch (error) {
      console.error("Network error creating auction:", error);
    }
  });
