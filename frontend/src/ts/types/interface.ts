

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

export interface Auction {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  startingPrice: number;
  currentPrice: number;
  sellerId: string;
  sellerName: string;
  endTime: string;
  bids: Bid[];
  status: 'active' | 'ended';
}
