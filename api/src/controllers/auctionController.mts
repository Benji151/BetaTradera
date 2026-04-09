import { Auction,convertDbAuctionToDTO } from "../models/AuctionSchema.mjs";

 export const getAllAuctions = async () => {
  const auctionsFromDb = await Auction.find().sort({ createdAt: -1 });
  return auctionsFromDb.map(convertDbAuctionToDTO);
  };

  export const getAuctionById = async (id: string) => {
    const auctionFromDb = await Auction.findById(id);
    return auctionFromDb ? convertDbAuctionToDTO(auctionFromDb) : null;
  };

   export const createAuction = async (
  title: string,
   description: string,
   startingPrice: number,
   endsAt: Date,
  createdBy: string
   ) => {
  const newAuction = await Auction.create({
    title,
    description,
     startingPrice,
    currentPrice: startingPrice,
    endsAt,
    createdBy,
    bids: [],
   });
  return convertDbAuctionToDTO(newAuction);
   };