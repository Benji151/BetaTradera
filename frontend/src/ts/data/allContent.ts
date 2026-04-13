import type { auctionInterface } from "../types/interface";


export const AUCTION_CARDS: auctionInterface[] = [
  {
    id: "1",
    title: "Vintage Watch",
    description: "A beautiful vintage watch",
    startingPrice: 100,
    currentPrice: 150,
    createdBy: "John",
    endsAt: new Date(),
    bids: [],
    status: "active"
  },
  {
    id: "2",
    title: "Antique Lamp",
    description: "An elegant antique lamp",
    startingPrice: 50,
    currentPrice: 75,
    createdBy: "Jane",
    endsAt: new Date(),
    bids: [],
    status: "active"
  }
];