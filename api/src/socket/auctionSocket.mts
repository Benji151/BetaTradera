import { Server, Socket } from "socket.io";
import {
  getAuctionById,
  getAllAuctions,
} from "../controllers/auctionController.mjs";
import { Auction } from "../models/AuctionSchema.mjs";
import type {
  ClientToServerEvents,
  ServerToClientEvents,
} from "../types/socket.mjs";
import type {
  JoinAuctionData,
  LeaveAuctionData,
  NewBidData,
} from "../types/socketTypes.mjs";

export const registerAuctionSocketHandlers = (
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents>,
) => {
  // Get all auctions
  socket.on("getAuctions", async () => {
    try {
      const auctions = await getAllAuctions();
      socket.emit("auctionsList", auctions);
    } catch (error) {
      socket.emit("error", { message: "Failed to fetch auctions" });
    }
  });

  // Join an auction room
  socket.on("joinAuction", async (data: JoinAuctionData) => {
    const { auctionId } = data;
    await socket.join(auctionId);
    console.log(`Socket ${socket.id} joined auction room: ${auctionId}`);

    try {
      const auction = await getAuctionById(auctionId);
      if (!auction) {
        socket.emit("error", { message: "Auction not found" });
        return;
      }
      socket.emit("auctionData", auction); // Send full auction data (including all bids)
    } catch (error) {
      socket.emit("error", { message: "Auction not found" });
    }
  });

  // Leave an auction room
  socket.on("leaveAuction", (data: LeaveAuctionData) => {
    const { auctionId } = data;
    socket.leave(auctionId);
    console.log(`Socket ${socket.id} left auction room: ${auctionId}`);
  });

  // Handle new bids
  socket.on("newBid", async (data: NewBidData) => {
    const { auctionId, bid } = data;
    try {
      const auction = await Auction.findById(auctionId);
      if (!auction) {
        return socket.emit("bidRejected", "Auction not found");
      }
      if (auction.endsAt < new Date()) {
        return socket.emit("bidRejected", "Auction has ended");
      }
      if (bid.amount <= auction.currentPrice) {
        return socket.emit(
          "bidRejected",
          "Bid amount must be higher than current price",
        );
      }
      if (auction.createdBy === bid.userId) {
        return socket.emit("bidRejected", "You cannot bid on your own auction");
      }

      // Add and save the bid
      const newBid = {
        userId: bid.userId,
        amount: bid.amount,
        createdAt: new Date(),
      };
      auction.bids.push(newBid);
      auction.currentPrice = bid.amount;
      await auction.save();

      // Broadcast to the room (only members receive it)
      io.to(auctionId).emit("bidUpdated", newBid);
    } catch (error) {
      console.error("Error processing bid:", error);
      socket.emit("bidRejected", "Internal server error");
    }
  });
};
