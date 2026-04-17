
import { startCountdown } from "../utils/timeLeft";
import type { AuctionDTO } from "../../models/AuctionDTO";
import type { UserDTO } from "../../models/userDTO";

const createAuctionButton = () => {
  const createAuctionBtn = document.createElement("button");
  createAuctionBtn.textContent = "Create Auction";
  createAuctionBtn.className = "create-auction-btn";
  createAuctionBtn.addEventListener("click", () => {
    window.location.href = "/create.html";
  });

  return createAuctionBtn;
};

const createWinnerInfo = (auctionItem: AuctionDTO, isActive: boolean) => {
  const winnerInfo = document.createElement("p");
  winnerInfo.className = "auction-card-winner";

  if (!isActive || auctionItem.status === "ended") {
    if (auctionItem.winner != null && auctionItem.winningBid != null) {
      winnerInfo.textContent = `Winner: ${auctionItem.winner} with $${auctionItem.winningBid}`;
    } else {
      winnerInfo.textContent = "Ended with no bids";
    }
  }

  return winnerInfo;
};

const createAuctionCard = (
  auctionItem: AuctionDTO,
  onAuctionSelect?: (auctionItem: AuctionDTO) => void,
) => {
  const auctionsCardElement = document.createElement("div");
  auctionsCardElement.className = "auction-card";
  auctionsCardElement.setAttribute("data-id", auctionItem.id);

  const cardHeaderSection = document.createElement("div");
  cardHeaderSection.className = "auction-card-header";

  const cardTitle = document.createElement("h3");
  cardTitle.textContent = auctionItem.title;

  const auctionSeller = document.createElement("span");
  auctionSeller.className = "auction-card-seller";
  auctionSeller.textContent = `Seller: ${auctionItem.createdBy}`;

  cardHeaderSection.append(cardTitle, auctionSeller);

  const auctionCardDescription = document.createElement("p");
  auctionCardDescription.className = "auction-card-description";
  auctionCardDescription.textContent = auctionItem.description;

  const auctionCardFooter = document.createElement("div");
  auctionCardFooter.className = "auction-card-footer";

  const auctionCardPrice = document.createElement("span");
  auctionCardPrice.className = "auction-card-price";
  auctionCardPrice.textContent = `Current Price: ${auctionItem.currentPrice}`;

  const auctionCardTimeLeft = document.createElement("span");
  auctionCardTimeLeft.className = "auction-card-time-left";

  const isActive = new Date(auctionItem.endsAt) > new Date();
  if (isActive) {
    auctionCardTimeLeft.classList.add("time-active");
  } else {
    auctionCardTimeLeft.classList.add("time-ended");
    auctionCardTimeLeft.textContent = "Auction Ended";
  }

  const winnerInfo = createWinnerInfo(auctionItem, isActive);

  auctionCardFooter.append(auctionCardPrice, auctionCardTimeLeft);
  auctionsCardElement.append(
    cardHeaderSection,
    auctionCardDescription,
    auctionCardFooter,
    winnerInfo,
  );

  startCountdown(auctionCardTimeLeft, auctionItem.endsAt);

  if (onAuctionSelect) {
    auctionsCardElement.addEventListener("click", () => {
      onAuctionSelect(auctionItem);
    });
  }

  return auctionsCardElement;
};

const createAuctionListHeader = (user: UserDTO) => {
  const auctionsUser = document.createElement("h1");
  auctionsUser.textContent = `Welcome, ${user.username}`;

  const auctionListContainerDescription = document.createElement("p");
  auctionListContainerDescription.className = "auction-list-container-description";
  auctionListContainerDescription.textContent =
    "Explore our latest auctions and place your bids!";

  const createAuctionBtn = createAuctionButton();

  return {
    auctionsUser,
    auctionListContainerDescription,
    createAuctionBtn,
  };
};

export const buildAuctionList = (
  auctionList: AuctionDTO[],
  user: UserDTO,
  onAuctionSelect?: (auctionItem: AuctionDTO) => void,
) => {
  const auctionsListContainer = document.getElementById(
    "auction-list-cards-container",
  );
  if (!auctionsListContainer) return;

  if (auctionList.length === 0) {
    auctionsListContainer.innerHTML = "<p>No auctions available.</p>";
    return;
  }

  const { auctionsUser, auctionListContainerDescription, createAuctionBtn } =
    createAuctionListHeader(user);

  const auctionCardsContainer = document.createElement("div");
  auctionCardsContainer.className = "auction-cards-container";

  auctionsListContainer.append(
    auctionsUser,
    auctionListContainerDescription,
    createAuctionBtn,
    auctionCardsContainer,
  );

  auctionList.forEach((auctionItem) => {
    const auctionCard = createAuctionCard(auctionItem, onAuctionSelect);
    auctionCardsContainer.appendChild(auctionCard);
  });
};
