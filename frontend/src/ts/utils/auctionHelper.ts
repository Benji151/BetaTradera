import type { AuctionDTO } from "../../models/AuctionDTO";

export const createBidSection = (currentPrice: number) => {
    const bidSection = document.createElement("div");
    bidSection.className = "auction-detail-bid-section";

    const bidInput = document.createElement("input");
    bidInput.type = "number";
    bidInput.id = "auctionDetailBidInput";
    bidInput.name = "bidAmount";
    bidInput.placeholder = "Minimum bid: " + (currentPrice + 1);
    bidInput.className = "auction-detail-bid-input";

    const bidBtn = document.createElement("button");
    bidBtn.textContent = "place bid";
    bidBtn.className = "auction-detail-bid-btn";

    bidSection.append(bidInput, bidBtn);

    return { bidSection, bidInput, bidBtn };
};

export const displayAuctionResult = (
    auctionItem: AuctionDTO,
    detailTimeLeft: HTMLSpanElement,
    bidBtn: HTMLButtonElement,
    winnerInfo: HTMLDivElement,
    bidInput: HTMLInputElement,
) => {
    detailTimeLeft.classList.remove("time-active");
    detailTimeLeft.classList.add("time-ended");
    detailTimeLeft.textContent = "Auction Ended";

    bidInput.disabled = true;
    bidBtn.disabled = true;

    if (auctionItem.winner != null && auctionItem.winningBid != null) {
        winnerInfo.textContent = `Winner: ${auctionItem.winner} with a bid of $${auctionItem.winningBid}`;
    } else {
        winnerInfo.textContent = "Auction ended with no bids.";
    }
};

export const showBidResults = (
    bidHistorySection: HTMLDivElement,
    userId: string,
    amount: number,
) => {
    const noBidsMsg = bidHistorySection.querySelector(".no-bids-message");
    if (noBidsMsg) {
        noBidsMsg.remove();
    }
    const updatedBidSection = document.createElement("div");
    updatedBidSection.className = "auction-detail-bid-row";

    const bidderName = document.createElement("span");
    bidderName.className = "auction-detail-bidder-name";
    bidderName.textContent = userId;

    const bidAmount = document.createElement("span");
    bidAmount.className = "auction-detail-bid-amount";
    bidAmount.textContent = `: $${amount}`;

    updatedBidSection.append(bidderName, bidAmount);
    bidHistorySection.insertBefore(updatedBidSection, bidHistorySection.children[1]);
};

export const createBidHistorySection = (auctionItem: AuctionDTO) => {
    const bidHistorySection = document.createElement("div");
    bidHistorySection.className = "auction-detail-bid-history";

    const bidHistoryTitle = document.createElement("h3");
    bidHistoryTitle.textContent = "Bid History";
    bidHistorySection.appendChild(bidHistoryTitle);

    if (auctionItem.bids.length === 0) {
        const noBidsMessage = document.createElement("p");
        noBidsMessage.className = "no-bids-message";
        noBidsMessage.textContent = "No bids yet.";
        bidHistorySection.appendChild(noBidsMessage);
    } else {
        [...auctionItem.bids].reverse().forEach((bid) => {
            showBidResults(bidHistorySection, bid.userId, bid.amount);
        });
    }

    return bidHistorySection;
};

export const getBidValidationMessage = (
    bidAmount: number,
    currentPrice: number,
    createdBy: string,
    username: string | undefined,
) => {
    if (!bidAmount || bidAmount <= currentPrice) {
        return "Please enter a valid bid amount higher than the current price.";
    }
    if (!username) {
        return "You must be logged in to bid";
    }
    if (createdBy === username) {
        return "You cannot bid on your own auction";
    }
    return null;
};
