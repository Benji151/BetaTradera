export interface ServerToClientEvents {
  bidUpdated: (bid: { userId: string; amount: number; createdAt: Date }) => void;
  bidRejected: (reason: string) => void;
}

export interface ClientToServerEvents {
  newBid: (data: { auctionId: string; bid: { userId: string; amount: number } }) => void;
}