import { Schema,model, type InferSchemaType } from "mongoose";
import { bidSchema } from "./BidSchema.mjs";
import type { AuctionDTO } from "./AuctionDTO.mjs";




const auctionSchema = new Schema({
    title:{type: String, required: true},

      description:{ type: String,required: true},

      startingPrice:{ type: Number,required: true},

        currentPrice:{ type: Number,required: true},

            endsAt:{ type: Date,required: true},

                createdBy:{ type: String, required: true},

                    status:{ type: String, required: true, enum: ['active', 'ended'], default: 'active'},

                    bids:[bidSchema],

});

export const Auction = model("Auction", auctionSchema);
export type AuctionFromDb = InferSchemaType<typeof auctionSchema> & {_id: unknown};
export const convertDbAuctionToDTO = (dbAuction: AuctionFromDb): AuctionDTO => {
    return{
        id: String(dbAuction._id),
        title: dbAuction.title,
        description: dbAuction.description,
        startingPrice: dbAuction.startingPrice,
        currentPrice: dbAuction.currentPrice,
        endsAt: dbAuction.endsAt,
        createdBy: dbAuction.createdBy,
        status: dbAuction.status,
        bids: dbAuction.bids.map((bid) => ({
            userId: bid.userId,
            amount: bid.amount,
            createdAt: bid.createdAt,
        })),
    };
    };




