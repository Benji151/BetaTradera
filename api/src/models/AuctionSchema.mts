import { Schema,model, type InferSchemaType } from "mongoose";
import { bidSchema } from "./BidSchema.mjs";
import type { AuctionDTO } from "./AuctionDTO.mjs";




const auctionSchema = new Schema({
    title:{type: String, required: true},

      description:{ type: String,required: true},

      startPrice:{ type: Number,required: true},

        currentPrice:{ type: Number,required: true},

            endsAt:{ type: Date,required: true},

                createdBy:{ type: String, required: true},

                    bids:[bidSchema],

});

export const Auction = model("Auction", auctionSchema);
export type AuctionFromDb = InferSchemaType<typeof auctionSchema> & {_id: string};
export const convertToAuctionDto = (dbAuction: AuctionFromDb): AuctionDTO => {
    return{
        id : dbAuction._id,
        title: dbAuction.title,
        description: dbAuction.description,
        startPrice: dbAuction.startPrice,
        currentPrice: dbAuction.currentPrice,
        endsAt: dbAuction.endsAt,
        createdBy: dbAuction.createdBy,
        bids: dbAuction.bids.map((bid) => ({
            userId: bid.userId,
            amount: bid.amount,
            createdAt: bid.createdAt,
        })),
    };
    };




