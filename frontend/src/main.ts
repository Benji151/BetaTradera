import "./style/main.scss";
import { buildHeader } from "./ts/components/header";
import { buildAuctionList } from "./ts/components/auctionCard";
import { buildAuctionDetail } from "./ts/components/auctionDetail";
import { io } from "socket.io-client";
import type { AuctionDTO } from "./models/AuctionDTO";
import Swal from "sweetalert2";
import type { UserDTO } from "./models/userDTO";

const API_BASE = "http://localhost:3000";

const storedUser = sessionStorage.getItem("me");
let currentUser: UserDTO = storedUser
  ? { username: storedUser, email: "" }
  : { username: "", email: "guest@example.com" };

buildHeader();
const auctionDetailContainer = document.getElementById(
  "auction-detail-container",
);
if (auctionDetailContainer) {
  auctionDetailContainer.style.display = "none";
}

export const socket = io("http://localhost:3000");

//Join auction och leave auction

socket.on("connect", () => {
  console.log("Connected to server, fetching auctions...");
  socket.emit("getAuctions");
});

socket.on("auctionsList", (auctions: AuctionDTO[]) => {
  console.log("Received auctions from server:", auctions);

  const container = document.getElementById("auction-list-cards-container");
  if (!container) return;
  container.innerHTML = "";

  if (!auctions || auctions.length === 0) {
    container.innerHTML = "<p>Inga auktioner ännu. Skapa den första!</p>";
    return;
  }
  buildAuctionList(auctions, currentUser, (selectedAuction) => {
    document.getElementById("auction-list-cards-container")!.style.display =
      "none";
    document.getElementById("auction-detail-container")!.style.display =
      "block";
    buildAuctionDetail(selectedAuction, currentUser);
  });
});

//JoinAuction
socket.on("auctionData", (auction) => {
  Swal.fire({
    icon: "info",
    title: "You joined auction with id: ",
    text: auction.id,
  });
});

//Bids
socket.on("bidUpdated", (newBid) => {
  Swal.fire({
    icon: "success",
    title: "Bid accepted!",
    text: `User: ${newBid.userId}\nAmount: $${newBid.amount}`,
  });
});

socket.on("bidRejected", (reason) => {
  Swal.fire({
    icon: "error",
    title: "Bid rejected",
    text: reason,
  });
});

socket.on("error", (error) => {
  console.log("Socket error: " + error.message);
});

// Skapa auction

const createAuctionButton = document.getElementById("createAuctionBtn");

createAuctionButton?.addEventListener("click", async (e) => {
  e.preventDefault();

  const loggedInUser = sessionStorage.getItem("me");

  const auctionTitleInput = document.getElementById(
    "auctionTitle",
  ) as HTMLInputElement;
  if (!auctionTitleInput) return;
  const auctionDescriptionInput = document.getElementById(
    "auctionDescription",
  ) as HTMLTextAreaElement;
  if (!auctionDescriptionInput) return;
  const startingPriceInput = document.getElementById(
    "auctionStartingPrice",
  ) as HTMLInputElement;
  if (!startingPriceInput) return;
  const auctionEndsAtInput = document.getElementById(
    "auctionEndsAt",
  ) as HTMLInputElement;
  if (!auctionEndsAtInput) return;

  if (!loggedInUser) {
    await Swal.fire({
      icon: "warning",
      title: "Not logged in",
      text: "You must be logged in to create an auction.",
    });
    window.location.href = "/login.html";
    return;
  }

  const title = auctionTitleInput.value.trim();
  const description = auctionDescriptionInput.value.trim();
  const startingPrice = Number(startingPriceInput.value);
  const endsAt = auctionEndsAtInput.value;

  const errors = [];

  if (!title) errors.push("Title is required");
  if (!description) errors.push("Description is required");
  if (!startingPrice) errors.push("Starting price is required");
  if (!endsAt) errors.push("End date is required");

  if (errors.length > 0) {
    await Swal.fire({
      icon: "warning",
      title: "Fix the form",
      html: errors.join("<br>"),
    });
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/auctions`, {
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
    const data = await response.json();

    if (!response.ok) {
      await Swal.fire({
        icon: "error",
        title: "Create auction failed",
        text: data.message ?? "Unknown error",
      });
      return;
    }

    const createdAuction = data;
    await Swal.fire({
      icon: "success",
      title: "Auction created!",
      text: `Auction ID: ${createdAuction.id}`,
    });

    window.location.href = "/index.html";
  } catch (error) {
    await Swal.fire({
      icon: "error",
      title: "Network error",
      text: String(error),
    });
  }
});
