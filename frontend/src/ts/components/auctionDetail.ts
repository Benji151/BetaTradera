import { startCountdown } from "../utils/timeLeft";
import { socket } from "../utils/socketClient";
import type { AuctionDTO } from "../../models/AuctionDTO";
import {
  createBidHistorySection,
  createBidSection,
  displayAuctionResult,
  getBidValidationMessage,
  showBidResults,
} from "../utils/auctionHelper";

export const buildAuctionDetail = (
  auctionItem: AuctionDTO,
  loggedInUser: { username: string },
) => {
  const auctionDetailContainer = document.getElementById(
    "auction-detail-container",
  );
  if (!auctionDetailContainer) return;

  auctionDetailContainer.innerHTML = "";

  socket.emit("joinAuction", { auctionId: auctionItem.id });

  const backBtn = document.createElement("button");
  backBtn.textContent = "← Back to Auctions";
  backBtn.className = "auction-detail-back-btn";
  backBtn.addEventListener("click", () => {
    document.getElementById("auction-detail-container")!.style.display = "none";
    document.getElementById("auction-list-cards-container")!.style.display =
      "block";
    socket.emit("leaveAuction", { auctionId: auctionItem.id });
  });
  auctionDetailContainer.appendChild(backBtn);

  const detailHeader = document.createElement("div");
  detailHeader.className = "auction-detail-header";
  const detailTitle = document.createElement("h2");
  detailTitle.textContent = auctionItem.title;

  const detailSeller = document.createElement("span");
  detailSeller.className = "auction-detail-seller";
  detailSeller.textContent = `Seller: ${auctionItem.createdBy}`;

  detailHeader.append(detailTitle, detailSeller);

  const detailInfo = document.createElement("div");
  detailInfo.className = "auction-detail-info";

  const detailDescription = document.createElement("p");
  detailDescription.className = "auction-detail-description";
  detailDescription.textContent = auctionItem.description;

  const detailPrice = document.createElement("span");
  detailPrice.className = "auction-detail-price";
  detailPrice.textContent = `Current Price: ${auctionItem.currentPrice}`;

  const detailTimeLeft = document.createElement("span");
  detailTimeLeft.className = "auction-detail-time-left";
  const isActive = new Date(auctionItem.endsAt) > new Date();
  if (isActive) {
    detailTimeLeft.classList.add("time-active");
  } else {
    detailTimeLeft.classList.add("time-ended");
    detailTimeLeft.textContent = "Auction Ended";
  }

  detailInfo.append(detailDescription, detailPrice, detailTimeLeft);

  startCountdown(detailTimeLeft, auctionItem.endsAt);

  const { bidSection, bidInput, bidBtn } = createBidSection(
    auctionItem.currentPrice,
  );

  const winnerInfo = document.createElement("div");
  winnerInfo.className = "auction-detail-winner-info";

  if (auctionItem.status === "ended") {
    displayAuctionResult(
      auctionItem,
      detailTimeLeft,
      bidBtn,
      winnerInfo,
      bidInput,
    );
  }

  bidBtn.addEventListener("click", () => {
    const bidAmount = Number(bidInput.value);
    const validationMessage = getBidValidationMessage(
      bidAmount,
      auctionItem.currentPrice,
      auctionItem.createdBy,
      loggedInUser?.username,
    );

    if (validationMessage) {
      alert(validationMessage);
      return;
    }

    socket.emit("newBid", {
      auctionId: auctionItem.id,
      bid: { userId: loggedInUser.username, amount: bidAmount },
    });
    bidInput.value = "";
  });

  const bidHistorySection = createBidHistorySection(auctionItem);

  auctionDetailContainer.append(
    detailHeader,
    detailInfo,
    bidSection,
    bidHistorySection,
    winnerInfo,
  );

  socket.off("bidUpdated");

  socket.on("bidUpdated", (newBid) => {
    console.log("Bid updated received:", newBid);
    auctionItem.currentPrice = newBid.amount;
    detailPrice.textContent = `Current Price: ${auctionItem.currentPrice}`;
    bidInput.placeholder = "Minimum bid: " + (auctionItem.currentPrice + 1);

    showBidResults(bidHistorySection, newBid.userId, newBid.amount);
    console.log("New bid added to history");
  });

  socket.off("auctionEnded");

  socket.on("auctionEnded", (result) => {
    if (result.auctionId !== auctionItem.id) return;

    auctionItem.status = "ended";
    auctionItem.winner = result.winner;
    auctionItem.winningBid = result.winningBid;

    displayAuctionResult(
      auctionItem,
      detailTimeLeft,
      bidBtn,
      winnerInfo,
      bidInput,
    );
  });
};
