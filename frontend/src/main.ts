import "./style/main.scss";
import { buildHeader } from "./ts/components/header";
import { buildAuctionList } from "./ts/components/auctionCard";
import { buildAuctionDetail } from "./ts/components/auctionDetail";
import { io } from "socket.io-client";
import type { AuctionDTO } from "./models/AuctionDTO";
import Swal from "sweetalert2";

import type { UserDTO } from "./models/userDTO";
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
const createAuctionForm = document.getElementById(
  "createAuctionForm",
) as HTMLFormElement | null;

createAuctionForm?.addEventListener("submit", async (e) => {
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
      return;
    }
    if (!description) {
      alert("Description is required");
      return;
    }
    if (!Number.isFinite(startingPrice) || startingPrice <= 0) {
      alert("Starting price is required");
      return;
    }
    if (!endsAt) {
      alert("End date is required");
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
      if (response.status === 401 || response.status === 403) {
        sessionStorage.removeItem("me");
        alert("Your login has expired. Please log in again.");
        window.location.href = "/login.html";
        return;
      }
      if (!response.ok) {
        const errorData = await response.json();
        alert("Create auction failed:" + JSON.stringify(errorData));
        return;
      }

      const createdAuction = await response.json();
      // alert("Auction created:" + JSON.stringify(createdAuction));
      await Swal.fire({
        icon: "success",
        title: "Auction created!",
        text: `Auction ID: ${createdAuction.id}`,
      });
// ha koll
      window.location.href = `/index.html?id=${createdAuction.id}`;
      alert("Auction created:" + JSON.stringify(createdAuction));
      window.location.href = "/";
    } catch (error) {
      alert("Network error creating auction:" + error);
    }
  });
