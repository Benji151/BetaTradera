import "./style/main.scss";

import { AUCTION_CARDS } from "./ts/data/allContent";

import { buildHeader } from "./ts/components/header";
import { buildAuctionList } from "./ts/components/auctionCard";
import { buildAuctionDetail } from "./ts/components/auctionDetail";
import { io } from "socket.io-client";
import type { Bid } from "./models/Bid";

const mainFunction = () => {
  buildHeader();

  const detailContainer = document.getElementById("auction-detail-container");
  if (detailContainer) {
    detailContainer.style.display = "none";
    //Ersatte detta document.getElementById("auction-detail-container")!.style.display = "none"; för att annars funkade inte create
  }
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
  alert("You left the auction with id: " + auctionId);
});

document.getElementById("bidBtn")?.addEventListener("click", async (e) => {
  e.preventDefault();

  const auctionId = auctionIdInput.value.trim();
  const amount = Number(bidInput.value);

  if (!auctionId) {
    alert("Enter auction ID");
    return;
  }
  if (!loggedInUser) {
    alert("You must be logged in to bid");
    return;
  }
  if (!amount) {
    alert("Enter a bid amount");
    return;
  }

  const response = await fetch(`http://localhost:3000/auctions/${auctionId}`, {
    credentials: "include",
  });

  if (!response.ok) {
    alert("Auction not found");
    return;
  }

  const selectedAuction = await response.json();

  if (selectedAuction.createdBy === loggedInUser) {
    alert("You cannot bid on your own auction");
    return;
  }

  socket.emit("newBid", {
    auctionId,
    bid: { userId: loggedInUser, amount } as Bid,
  });
});

//JoinAuction
socket.on("auctionData", (auction) => {
  alert("You joined auction with id: " + auction.id);
});

//Bids
socket.on("bidUpdated", (newBid) => {
  alert(
    `Bid accepted!
User: ${newBid.userId}
Amount: $${newBid.amount}
Full data: ${JSON.stringify(newBid)}`,
  );
});

socket.on("bidRejected", (reason) => {
  alert("Bid rejected:" + reason);
});

socket.on("error", (error) => {
  alert("Socket error: " + error.message);
});

// Skapa auction

//Kolla om inloggad
const loggedInUser = sessionStorage.getItem("me");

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

    if (!loggedInUser) {
      alert("You must be logged in to create an auction.");
      window.location.href = "/login.html";
      return;
    }

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const startingPrice = Number(priceInput.value);
    const endsAt = endsAtInput.value;

    if (!title) {
      alert("Title is required");
    }
    if (!description) {
      alert("Description is required");
    }
    if (!startingPrice) {
      alert("Starting price is required");
    }
    if (!endsAt) {
      alert("End date is required");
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
        alert("Create auction failed:" + JSON.stringify(errorData));
        return;
      }

      const createdAuction = await response.json();
      alert("Auction created:" + JSON.stringify(createdAuction));
    } catch (error) {
      alert("Network error creating auction:" + error);
    }
  });
