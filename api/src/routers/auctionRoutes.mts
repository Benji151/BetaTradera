import Express from "express";
import {
  createAuction,
  getAllAuctions,
  getAuctionById,
} from "../controllers/auctionController.mjs";
import { authMiddleware } from "../middleware/auth.mjs";

const STATUS_OK = 200;
const STATUS_CREATED = 201;
const STATUS_BAD_REQUEST = 400;
const STATUS_NOT_FOUND = 404;
const STATUS_INTERNAL_ERROR = 500;

export const auctionRouter = Express.Router();

auctionRouter.get("/", authMiddleware, async (_, res) => {
  try {
    const auctions = await getAllAuctions();
    res.status(STATUS_OK).json(auctions);
  } catch (error) {
    res
      .status(STATUS_INTERNAL_ERROR)
      .json({ message: "Error fetching auctions", error });
  }
});

auctionRouter.get("/:id", authMiddleware, async (req, res) => {
  try {
    /* const auction = await getAuctionById(req.params.id); */
    const { id } = req.params as { id: string };
    if (!id) {
      return res
        .status(STATUS_BAD_REQUEST)
        .json({ message: "Missing auction ID" });
    }
    const auction = await getAuctionById(id);
    if (!auction) {
      return res
        .status(STATUS_NOT_FOUND)
        .json({ message: "Auction not found" });
    }
    res.status(STATUS_OK).json(auction);
  } catch (error) {
    res
      .status(STATUS_INTERNAL_ERROR)
      .json({ message: "Error fetching auction", error });
  }
});

auctionRouter.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, description, startingPrice, endsAt } = req.body;
    const createdBy = req.user?.username;
    if (!title || !description || !startingPrice || !endsAt || !createdBy) {
      return res
        .status(STATUS_BAD_REQUEST)
        .json({ message: "Missing required fields" });
    }
    const newAuction = await createAuction(
      title,
      description,
      startingPrice,
      new Date(endsAt),
      createdBy,
    );
    res.status(STATUS_CREATED).json(newAuction);
  } catch (error) {
    res
      .status(STATUS_INTERNAL_ERROR)
      .json({ message: "Error creating auction", error });
  }
});
