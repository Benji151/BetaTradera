import { Server, Socket } from "socket.io";
import { getAuctionById } from "../controllers/auctionController.mjs";
import type {
  JoinAuctionData,
  LeaveAuctionData,
} from "../types/socketTypes.mjs";

export const registerAuctionSocketHandlers = (io: Server, socket: Socket) => {
  socket.on("join-auction", async (data: JoinAuctionData) => {
    const { auctionId } = data;

    await socket.join(auctionId);
    console.log(`Socket ${socket.id} joined auction room:  ${auctionId}`);
    console.log(`Socket is in rooms:`, socket.rooms);

    try {
      const auction = await getAuctionById(auctionId);
      socket.emit("auction-data", auction); // Skicka all historik till den som joinade rummet
    } catch (error) {
      socket.emit("error", { message: "Auction not found" });
    }
  });

  socket.on("leave-auction", (data: LeaveAuctionData) => {
    const { auctionId } = data;
    socket.leave(auctionId);
    console.log(`Socket ${socket.id} left auction room:  ${auctionId}`);
  });
};
