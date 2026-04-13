import { io } from "socket.io-client";
import type { auctionInterface } from "../types/interface";
import { formatTimeLeft } from "../utils/timeLeft";

const socket = io("http://localhost:3000"); 

export const buildAuctionDetail = (auction: auctionInterface) => {
    const auctionDetailContainer = document.getElementById("auction-detail-container");
    if (!auctionDetailContainer) return;

    auctionDetailContainer.innerHTML = "";

    socket.emit("joinAuction", { auctionId: auction.id });

    const detailHeader = document.createElement("div");
    detailHeader.className = "auction-detail-header";
    const detailTitle = document.createElement("h2");
    detailTitle.textContent = auction.title;
    const detailSeller = document.createElement("span");
    detailSeller.className = "auction-detail-seller";
    detailSeller.textContent = `Seller: ${auction.createdBy}`;
    const detailStatus = document.createElement("span");
    detailStatus.className = "auction-detail-status";
    detailStatus.textContent = `Status: ${auction.status}`;

    detailHeader.append(detailTitle, detailSeller, detailStatus);

    const detailInfo = document.createElement("div");
    detailInfo.className = "auction-detail-info";
    const detailDescription = document.createElement("p");
    detailDescription.className = "auction-detail-description";
    detailDescription.textContent= auction.description;

    const detailprice=document.createElement("span");
    detailprice.className="auction-detail-price";
    detailprice.textContent = `Current Price: ${auction.currentPrice}`;

    const detailTimeLeft= document.createElement("span");
    detailTimeLeft.className="auction-detail-time-left";
    detailTimeLeft.textContent = `Time Left: ${formatTimeLeft(auction.endsAt)}`;

    detailInfo.append(detailDescription, detailprice, detailTimeLeft);

    const bidSection= document.createElement("div");
    bidSection.className="auction-detail-bid-section";

    const bidInput= document.createElement("input")
    bidInput.type="number";
    bidInput.placeholder="Minimum bid: " + (auction.currentPrice + 1);
    bidInput.className="auction-detail-bid-input";

    const bidBtn=document.createElement("button");
    bidBtn.textContent="place bid";
    bidBtn.className="auction-detail-bid-btn";

    bidBtn.addEventListener("click",()=>{
        const BidAumont=Number(bidInput.value);
        if(!BidAumont || BidAumont <= auction.currentPrice){
            alert("Please enter a valid bid amount higher than the current price.");
            return;
        }
        socket.emit("newBid",{
            auctionId: auction.id,
            bid: { userId: "Current User", amount: BidAumont }
        })
        bidInput.value="";

        bidSection.append(bidInput,bidBtn);
    });

    const bidHistorysection=document.createElement("div");
    bidHistorysection.className="auction-detail-bid-history";
    const bidHistoryTitle=document.createElement("h3");
    bidHistoryTitle.textContent="Bid History";
    bidHistorysection.appendChild(bidHistoryTitle);

    if(auction.bids.length===0){
        const noBidsMessage=document.createElement("p");
        noBidsMessage.textContent="No bids yet.";
        bidHistorysection.appendChild(noBidsMessage);
    }
    else{
        [...auction.bids].reverse().forEach((bid)=>{
            const bidRow=document.createElement("div");
            bidRow.className="auction-detail-bid-row";
            const bidderName=document.createElement("span");
            bidderName.className="auction-detail-bidder-name";
            bidderName.textContent=bid.userId;
            const bidAmount=document.createElement("span");
            bidAmount.className="auction-detail-bid-amount";
            bidAmount.textContent=`$${bid.amount}`;

            bidRow.append(bidderName,bidAmount);
            bidHistorysection.appendChild(bidRow);
        }
        );

          socket.off("bidUpdated");

        socket.on("bidUpdated",(newBid)=>{
            auction.currentPrice=newBid.amount;
            detailprice.textContent=`Current Price: ${auction.currentPrice}`;
            const updatedBidRow=document.createElement("div");
            updatedBidRow.className="auction-detail-updated-bid-row";
            const updatedBidderName=document.createElement("span");
            updatedBidderName.textContent=newBid.userId;
                 const updatedBidderAmount=document.createElement("span");
            updatedBidderAmount.textContent=`$${newBid.amount}`;

            updatedBidRow.append(updatedBidderName,updatedBidderAmount);
            bidHistorysection.insertBefore(updatedBidRow,bidHistorysection.children[1]);
        });

        auctionDetailContainer.append( detailHeader,detailInfo,bidSection, bidHistorysection);

    };

    };




