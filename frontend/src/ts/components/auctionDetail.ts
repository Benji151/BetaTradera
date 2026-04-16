
import { startCountdown } from "../utils/timeLeft";
import { socket } from "../../main"; 
import type { AuctionDTO } from "../../models/AuctionDTO";
import type { UserDTO } from "../../models/userDTO";

export const buildAuctionDetail = (auctionItem: AuctionDTO, user: UserDTO) => {
    const auctionDetailContainer = document.getElementById("auction-detail-container");
    if (!auctionDetailContainer) return;

    auctionDetailContainer.innerHTML = "";

    socket.emit("joinAuction", { auctionId: auctionItem.id });

    const backBtn = document.createElement("button");
    backBtn.textContent = "← Back to Auctions";
    backBtn.className = "auction-detail-back-btn";
    backBtn.addEventListener("click", () => {
      document.getElementById("auction-detail-container")!.style.display = "none";
      document.getElementById("auction-list-cards-container")!.style.display = "block";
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
    detailDescription.textContent= auctionItem.description;

    const detailprice=document.createElement("span");
    detailprice.className="auction-detail-price";
    detailprice.textContent = `Current Price: ${auctionItem.currentPrice}`;

    const detailTimeLeft= document.createElement("span");
    detailTimeLeft.className="auction-detail-time-left";
     const isActive = new Date(auctionItem.endsAt) > new Date();
      if (isActive) {
        detailTimeLeft.classList.add("time-active");
      }
      else {
        detailTimeLeft.classList.add("time-ended");
        detailTimeLeft.textContent = "Auction Ended";
      }
   

    detailInfo.append(detailDescription, detailprice, detailTimeLeft);
    

    startCountdown(detailTimeLeft, auctionItem.endsAt);

    const bidSection= document.createElement("div");
    bidSection.className="auction-detail-bid-section";

    const bidInput= document.createElement("input")
    bidInput.type="number";
    bidInput.id="auctionDetailBidInput";
    bidInput.name="bidAmount";
    bidInput.placeholder="Minimum bid: " + (auctionItem.currentPrice + 1);
    bidInput.className="auction-detail-bid-input";

    const bidBtn=document.createElement("button");
    bidBtn.textContent="place bid";
    bidBtn.className="auction-detail-bid-btn";

    bidSection.append(bidInput, bidBtn);


    bidBtn.addEventListener("click",()=>{
        const BidAumont=Number(bidInput.value);
        if(!BidAumont || BidAumont <= auctionItem.currentPrice){
            alert("Please enter a valid bid amount higher than the current price.");
            return;
        }
        console.log("Emitting newBid:", { auctionId: auctionItem.id, bid: { userId: user.username, amount: BidAumont } });
        socket.emit("newBid",{
            auctionId: auctionItem.id,
            bid: { userId: user.username, amount: BidAumont }
        })
        bidInput.value="";
    });


    const winnerInfo = document.createElement("div");
    winnerInfo.className = "auction-detail-winner-info";
    if (auctionItem.status === "ended") {
        if (auctionItem.winner && auctionItem.winningBid) { 
        winnerInfo.innerHTML= `winner: ${auctionItem.winner} with a bid of $${auctionItem.winningBid}`;
        } else {
            winnerInfo.textContent = "Auction ended with no bids.";
        }
    }
       

    const bidHistorysection=document.createElement("div");
    bidHistorysection.className="auction-detail-bid-history";
    const bidHistoryTitle=document.createElement("h3");
    bidHistoryTitle.textContent="Bid History";
    bidHistorysection.appendChild(bidHistoryTitle);

    if(auctionItem.bids.length===0){
        const noBidsMessage=document.createElement("p");
        noBidsMessage.className="no-bids-message";
        noBidsMessage.textContent="No bids yet.";
        bidHistorysection.appendChild(noBidsMessage);
    }
    else{
        [...auctionItem.bids].reverse().forEach((bid)=>{
            const bidRow=document.createElement("div");
            bidRow.className="auction-detail-bid-row";
            const bidderName=document.createElement("span");
            bidderName.className="auction-detail-bidder-name";
            bidderName.textContent=bid.userId;
            const bidAmount=document.createElement("span");
            bidAmount.className="auction-detail-bid-amount";
            bidAmount.textContent=`: $${bid.amount}`;

            bidRow.append(bidderName,bidAmount);
            bidHistorysection.appendChild(bidRow);
        }
        );
    }

    if (auctionItem.status === "ended") {
        bidInput.disabled = true;
        bidBtn.disabled = true;
    }

    auctionDetailContainer.append(detailHeader, detailInfo, bidSection, bidHistorysection, winnerInfo);

    socket.off("bidUpdated");

    socket.on("bidUpdated",(newBid)=>{
        console.log("Bid updated received:", newBid);
        auctionItem.currentPrice=newBid.amount;
        detailprice.textContent=`Current Price: ${auctionItem.currentPrice}`;
        const noBidsMsg = bidHistorysection.querySelector(".no-bids-message");
        if (noBidsMsg) {
            noBidsMsg.remove();
        }

        const updatedBidRow=document.createElement("div");
        updatedBidRow.className="auction-detail-bid-row";
        const updatedBidderName=document.createElement("span");
        updatedBidderName.className="auction-detail-bidder-name";
        updatedBidderName.textContent=newBid.userId;
        const updatedBidderAmount=document.createElement("span");
        updatedBidderAmount.className="auction-detail-bid-amount";
        updatedBidderAmount.textContent=`: $${newBid.amount}`;

        updatedBidRow.append(updatedBidderName,updatedBidderAmount);
        bidHistorysection.insertBefore(updatedBidRow,bidHistorysection.children[1]);
        console.log("New bid added to history");
    });

    socket.off("auctionEnded");

    socket.on("auctionEnded",(result)=>{
        if(result.auctionId !== auctionItem.id) return;
         auctionItem.status="ended";
         auctionItem.winner=result.winner;
         auctionItem.winningBid=result.winningBid;

         detailTimeLeft.classList.remove("time-active");
         detailTimeLeft.classList.add("time-ended");
         detailTimeLeft.textContent = "Auction Ended";
         bidInput.disabled = true;
         bidBtn.disabled = true;

         if (auctionItem.winner != null && auctionItem.winningBid != null) {
            winnerInfo.textContent=`winner: ${auctionItem.winner} with a bid of $${auctionItem.winningBid}`;
         } else {
            winnerInfo.textContent = "Auction ended with no bids.";
         }
    });
}




