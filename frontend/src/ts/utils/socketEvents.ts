import { socket } from "./socketClient";
import { buildAuctionList } from "../components/auctionCard";
import { buildAuctionDetail } from "../components/auctionDetail";
import { showAlert } from "./alerts";
import type { AuctionDTO } from "../../models/AuctionDTO";
import type { UserDTO } from "../../models/userDTO";

export function registerSocketHandlers(currentUser: UserDTO) {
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

  socket.on("auctionData", (auction) => {
    showAlert("info", "You joined auction with id: ", auction.id);
  });

  socket.on("bidUpdated", (newBid) => {
    showAlert(
      "success",
      "Bid accepted!",
      `User: ${newBid.userId}\nAmount: $${newBid.amount}`,
    );
  });

  socket.on("bidRejected", (reason) => {
    showAlert("error", "Bid rejected", reason);
  });

  socket.on("error", (error) => {
    console.log("Socket error: " + error.message);
  });
}
