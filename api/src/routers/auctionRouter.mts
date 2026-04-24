/* import express from "express";
import {
  getAllAuctions,
  getAuctionById,
} from "../controllers/auctionController.mjs";
import { authMiddleware } from "../middleware/auth.mjs";

export const auctionRouter = express.Router();

// Vi måste logga in för att kunna se auctioner
auctionRouter.get("/", authMiddleware, async (req, res) => {
  try {
    const auctions = await getAllAuctions();
    res.status(200).json(auctions);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

auctionRouter.get("/:id", authMiddleware, async (req, res) => {
  try {
    const auction = await getAuctionById(req.params.id);
    res.status(200).json(auction);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});
 */
