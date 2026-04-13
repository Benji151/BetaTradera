import type { BidDTO } from "../../models/BidDTO";


export interface User {
  id: string;
  email: string;
  name: string;
}

export interface Bid {
  id: string;
  auctionId: string;
  userId: string;
  userName: string;
  amount: number;
  timestamp: string;
}

export interface auctionInterface {
   id: string;
    title: string;
    description: string;
    startingPrice: number;
    currentPrice: number;
    endsAt: Date;
    createdBy: string;
    status: 'active' | 'ended';
    bids: BidDTO[];
}
