
import { startCountdown } from "../utils/timeLeft";
  import type { AuctionDTO } from "../../models/AuctionDTO";
  import type { UserDTO } from "../../models/userDTO";

export const buildAuctionList = (auctionList: AuctionDTO[], user: UserDTO, onAuctionSelect?: (auctionItem: AuctionDTO) => void ) => {
  const auctionslistContainer = document.getElementById("auction-list-cards-container");
    if (!auctionslistContainer) return;

      if (auctionList.length === 0) {
      auctionslistContainer.innerHTML = "<p>No auctions available.</p>";
      return;
    }
    

    const auctionsUser= document.createElement("h1");
    auctionsUser.textContent = `Welcome, ${user.username}`;
    
  const auctionlistContainerdescription = document.createElement("p");
  auctionlistContainerdescription.className = "auction-list-container-description";
  auctionlistContainerdescription.textContent = "Explore our latest auctions and place your bids!";

  const createAuctionBtn = document.createElement("button");
  createAuctionBtn.textContent = "Create Auction";
  createAuctionBtn.className = "create-auction-btn";
  createAuctionBtn.addEventListener("click", () => {
    window.location.href = "/create.html";
  });

   const auctionCardsContainer = document.createElement("div");
  auctionCardsContainer.className = "auction-cards-container";

    auctionslistContainer.append(auctionsUser,auctionlistContainerdescription, createAuctionBtn, auctionCardsContainer,);

    auctionList.forEach((auctionItem) => {

     const auctionsCardElement = document.createElement("div");
      auctionsCardElement.className = "auction-card";
      auctionsCardElement.setAttribute("data-id", auctionItem.id);

      const cardHeaderSection = document.createElement("div");
      cardHeaderSection.className = "auction-card-header";
      const cardTitle = document.createElement("h3");
      cardTitle.textContent = auctionItem.title;

      const auctionseller = document.createElement("span");
      auctionseller.className = "auction-card-seller";
      auctionseller.textContent = `Seller: ${auctionItem.createdBy}`;

      cardHeaderSection.append(cardTitle, auctionseller);


      const auctionsCardDescription = document.createElement("p");
      auctionsCardDescription.className = "auction-card-description";
      auctionsCardDescription.textContent = auctionItem.description;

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
      }
      else {
        auctionCardTimeLeft.classList.add("time-ended");
        auctionCardTimeLeft.textContent = "Auction Ended";
      }

      const winnerInfo = document.createElement("p");
      winnerInfo.className = "auction-card-winner";

      if (!isActive || auctionItem.status === "ended") {
        if (auctionItem.winner != null && auctionItem.winningBid != null) {
          winnerInfo.textContent = `Winner: ${auctionItem.winner} with $${auctionItem.winningBid}`;
        } else {
          winnerInfo.textContent = "Ended with no bids";
        }
      }
   
      auctionCardFooter.append(auctionCardPrice, auctionCardTimeLeft);
      auctionsCardElement.append(cardHeaderSection, auctionsCardDescription, auctionCardFooter, winnerInfo); 
      auctionCardsContainer.appendChild(auctionsCardElement);
     
      startCountdown(auctionCardTimeLeft, auctionItem.endsAt);
      
      if (onAuctionSelect) {
        auctionsCardElement.addEventListener("click", () => {
          onAuctionSelect(auctionItem);
        });
      }
    
    });
}
