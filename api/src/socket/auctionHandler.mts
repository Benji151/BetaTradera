import { Server, Socket } from "socket.io";
import { Auction } from "../models/AuctionSchema.mjs";
import type { ClientToServerEvents, ServerToClientEvents } from "../types/socket.mjs";

interface SocketData {
  auctionId: string;
  userId: string;
}

export const auctionHandler = (
  io: Server<ClientToServerEvents, ServerToClientEvents>,
) => {
  io.on(
    "connection",
    (
      socket: Socket<
        ClientToServerEvents,
        ServerToClientEvents,
        {},
        SocketData
      >,
    ) => {
      console.log("User connected", socket.id);

      // Nytt bud
      socket.on("newBid", async ({ auctionId, bid }) => {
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

          // Add the bid
          const newBid = {
            userId: bid.userId,
            amount: bid.amount,
            createdAt: new Date(),
          };
          auction.bids.push(newBid);
          auction.currentPrice = bid.amount;
          await auction.save();

          // Broadcast to the auction room
          io.to(auctionId).emit("bidUpdated", newBid);
        } catch (error) {
          console.error("Error processing bid:", error);
          socket.emit("bidRejected", "Internal server error");
        }
      });

      // Disconnect
      socket.on("disconnect", () => {
        console.log(`${socket.data.userId} disconnected`);
      });
    },
  );
};
