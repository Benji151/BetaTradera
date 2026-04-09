import type { AuctionDTO } from "../models/AuctionDTO.mjs";
import type { JoinAuctionData, LeaveAuctionData } from "./socketTypes.mjs";

export interface ServerToClientEvents {
  bidUpdated: (bid: { userId: string; amount: number; createdAt: Date }) => void;
  bidRejected: (reason: string) => void;
  auctionData: (auction: AuctionDTO) => void;
  error: (data: { message: string }) => void;
}

export interface ClientToServerEvents {
  newBid: (data: { auctionId: string; bid: { userId: string; amount: number } }) => void;
  joinAuction: (data: JoinAuctionData) => void;
  leaveAuction: (data: LeaveAuctionData) => void;
}