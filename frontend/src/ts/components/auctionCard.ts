import type { Auction } from "../types/interface";
import { formatTimeLeft } from "../utils/timeLeft";

export const buildAuctionList = (auctions: Auction[]) => {
  const container = document.getElementById("auction-list-cards-container");
  if (!container) return;
    if (auctions.length === 0) {
      container.innerHTML = "<p>No auctions available.</p>";
      return;
    }

  container.innerHTML = auctions
    .map((a) => {
      const isOpen = a.status === "active";

      return `
        <div class="auction-card" data-id="${a.id}">
          <div class="card-top">
            <h3>${a.title}</h3>
            <span class="badge ${isOpen ? "live" : "ended"}">
              ${isOpen ? "LIVE" : "SLUT"}
            </span>
          </div>

          <p>${a.description}</p>

          <div class="card-bottom">
            <span class="price">${a.currentPrice} kr</span>
            <span class="time">${formatTimeLeft(new Date(a.endTime))}</span>
          </div>
        </div>
      `;
    })
    .join("");

    
};