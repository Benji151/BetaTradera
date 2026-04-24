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

const endAuctionIfNeeded = async (
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  auctionId: string,
) => {
  const auction = await Auction.findById(auctionId);

  if (!auction || auction.status === "ended" || auction.endsAt > new Date()) {
    return;
  }

  auction.status = "ended";

  let highestBid: (typeof auction.bids)[number] | null = null;

  for (const bid of auction.bids) {
    if (highestBid === null || bid.amount > highestBid.amount) {
      highestBid = bid;
    }
  }

  if (highestBid) {
    auction.winner = highestBid.userId;
    auction.winningBid = highestBid.amount;
  }

  await auction.save();

  io.to(auctionId).emit("auctionEnded", {
    auctionId,
    winner: auction.winner ?? null,
    winningBid: auction.winningBid ?? null,
  });
};

const scheduleAuctionEnd = (
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  auctionId: string,
  endsAt: Date,
) => {
  const timeLeft = new Date(endsAt).getTime() - Date.now();

  if (timeLeft <= 0) {
    void endAuctionIfNeeded(io, auctionId);
    return;
  }

  setTimeout(() => {
    void endAuctionIfNeeded(io, auctionId);
  }, timeLeft);
};

export const registerAuctionSocketHandlers = (
  io: Server<ClientToServerEvents, ServerToClientEvents>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents>,
) => {
  // Get all auctions
  socket.on("getAuctions", async () => {
    try {
      console.log("getAuctions event received");
      const auctions = await getAllAuctions();
      console.log(`Sending ${auctions.length} auctions to client`);
      socket.emit("auctionsList", auctions);
    } catch (error) {
      console.error("Error in getAuctions:", error);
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
      scheduleAuctionEnd(io, auctionId, auction.endsAt);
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

    const authenticatedUser = socket.data.user;
    if (!authenticatedUser) {
      return socket.emit("bidRejected", "Not authenticated");
    }

    console.log(
      `💰 New bid received: Auction ${auctionId}, Amount: ${bid.amount}, User: ${authenticatedUser.username}`,
    );
    try {
      const auction = await Auction.findById(auctionId);
      if (!auction) {
        console.log(`❌ Auction ${auctionId} not found`);
        return socket.emit("bidRejected", "Auction not found");
      }
      if (auction.endsAt < new Date()) {
        await endAuctionIfNeeded(io, auctionId);
        console.log(`❌ Auction ${auctionId} has ended`);
        return socket.emit("bidRejected", "Auction has ended");
      }
      if (bid.amount <= auction.currentPrice) {
        console.log(
          `❌ Bid ${bid.amount} is not higher than current price ${auction.currentPrice}`,
        );
        return socket.emit(
          "bidRejected",
          "Bid amount must be higher than current price",
        );
      }
      if (auction.createdBy === authenticatedUser.username) {
        return socket.emit("bidRejected", "You cannot bid on your own auction");
      }

      // Add and save the bid
      const newBid = {
        userId: authenticatedUser.username,
        amount: bid.amount,
        createdAt: new Date(),
      };
      auction.bids.push(newBid);
      auction.currentPrice = bid.amount;
      await auction.save();

      console.log(
        `✅ Bid accepted and saved. Broadcasting to room ${auctionId}`,
      );

      io.to(auctionId).emit("bidUpdated", newBid);
      scheduleAuctionEnd(io, auctionId, auction.endsAt);
    } catch (error) {
      console.error("Error in newBid: ", error);
      socket.emit("bidRejected", "Failed to process bid");
    }
  });
};
