import type { BidDTO } from "./BidDTO";

export type AuctionDTO = {
  id: string;
  title: string;
  description: string;
  startingPrice: number;
  currentPrice: number;
  endsAt: Date;
  createdBy: string;
  status: 'active' | 'ended';
  bids: BidDTO[];
};
