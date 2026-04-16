export interface JoinAuctionData {
  auctionId: string;
}

export interface LeaveAuctionData {
  auctionId: string;
}

export interface BidData {
  userId: string;
  amount: number;
}

export interface NewBidData {
  auctionId: string;
  bid: BidData;
}

export interface EndAuctionData {
  auctionId: string;
  winner?: string | null;
  winningBid?: number | null;
}
