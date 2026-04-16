import type { AuctionDTO } from "../../models/AuctionDTO";
import type {
  JoinAuctionData,
  LeaveAuctionData,
} from "../types/socketTypes.mjs";

export interface ServerToClientEvents {
  bidUpdated: (bid: {
    userId: string;
    amount: number;
    createdAt: Date;
  }) => void;
  bidRejected: (reason: string) => void;
  auctionData: (auction: AuctionDTO) => void;
  auctionsList: (auctions: AuctionDTO[]) => void;
  auctionEnded: (data: { auctionId: string; winner?: string | null; winningBid?: number | null }) => void;
  error: (data: { message: string }) => void;
}

export interface ClientToServerEvents {
  getAuctions: () => void;
  newBid: (data: {
    auctionId: string;
    bid: { userId: string; amount: number };
  }) => void;
  joinAuction: (data: JoinAuctionData) => void;
  leaveAuction: (data: LeaveAuctionData) => void;
}
