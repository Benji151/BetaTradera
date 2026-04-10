import type { Auction } from "../types/interface";


export const AUCTION_CARDS: Auction[] = [
  {
    id: "1",
    title: "Vintage Watch",
    description: "A beautiful vintage watch",
    imageUrl: "",
    startingPrice: 100,
    currentPrice: 150,
    sellerId: "user1",
    sellerName: "John",
    endTime: new Date().toISOString(),
    bids: [],
    status: "active"
  },
  {
    id: "2",
    title: "Antique Lamp",
    description: "An elegant antique lamp",
    imageUrl: "",
    startingPrice: 50,
    currentPrice: 75,
    sellerId: "user2",
    sellerName: "Jane",
    endTime: new Date().toISOString(),
    bids: [],
    status: "active"
  }
];