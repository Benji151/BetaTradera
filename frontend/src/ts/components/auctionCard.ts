import type {auctionInterface } from "../types/interface";
import { formatTimeLeft } from "../utils/timeLeft";

export const buildAuctionList = (auctions: auctionInterface[], onAuctionSelect?: (auction: auctionInterface) => void) => {
  const auctionslistContainer = document.getElementById("auction-list-cards-container");
    if (!auctionslistContainer) return;

  const auctionlistContainerdescription = document.createElement("p");
  auctionlistContainerdescription.className = "auction-list-container-description";
  auctionlistContainerdescription.textContent = "Explore our latest auctions and place your bids!";

  const createAuctionBtn = document.createElement("button");
  createAuctionBtn.textContent = "Create Auction";
  createAuctionBtn.className = "create-auction-btn";

   const auctionCardsContainer = document.createElement("div");
  auctionCardsContainer.className = "auction-cards-container";

    auctionslistContainer.append(auctionlistContainerdescription, createAuctionBtn, auctionCardsContainer);


    if (auctions.length === 0) {
      auctionslistContainer.innerHTML = "<p>No auctions available.</p>";
      return;
    }
    
    auctions.forEach((auction) => {

     const auctionsCardElement = document.createElement("div");
      auctionsCardElement.className = "auction-card";
      auctionsCardElement.setAttribute("data-id", auction.id);

      const cardHeaderSection = document.createElement("div");
      cardHeaderSection.className = "auction-card-header";
      const cardTitle = document.createElement("h3");
      cardTitle.textContent = auction.title;

      const auctionseller = document.createElement("span");
      auctionseller.className = "auction-card-seller";
      auctionseller.textContent = `Seller: ${auction.createdBy}`;

      cardHeaderSection.append(cardTitle, auctionseller);


      const auctionsCardDescription = document.createElement("p");
      auctionsCardDescription.className = "auction-card-description";
      auctionsCardDescription.textContent = auction.description;

      const auctionCardFooter = document.createElement("div");
      auctionCardFooter.className = "auction-card-footer";

      const auctionCardPrice = document.createElement("span");
      auctionCardPrice.className = "auction-card-price";
      auctionCardPrice.textContent = `Current Price: ${auction.currentPrice}`;

      const auctionCardTimeLeft = document.createElement("span");
      auctionCardTimeLeft.className = "auction-card-time-left";
      auctionCardTimeLeft.textContent =  `Time Left: ${formatTimeLeft(auction.endsAt)}`;



         auctionCardFooter.append(auctionCardPrice, auctionCardTimeLeft);
    auctionsCardElement.append(cardHeaderSection, auctionsCardDescription, auctionCardFooter); 
    auctionCardsContainer.appendChild(auctionsCardElement);

    if (onAuctionSelect) {
      auctionsCardElement.addEventListener("click", () => {
        onAuctionSelect(auction);
      });
    }
    
    });
}
