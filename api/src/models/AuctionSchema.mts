import { Schema,model, type InferSchemaType } from "mongoose";
import { bidSchema } from "./BidSchema.mjs";
import type { AuctionDto } from "./AuctionDTO.mjs";


const actionSchema= new Schema({
    titel:{type: String, required: true},

      description:{ type: String,required: true},

      startPrice:{ type: Number,required: true},

        currentPrice:{ type: Number,required: true},

            endsAt:{ type: Date,required: true},

                createdBy:{ type: String, required: true},

                    bids:[bidSchema],

});

export const Auction = model("Auction", actionSchema);
export type AuctionFromDb = InferSchemaType<typeof actionSchema> & {_id: string};
export const convertToAuctionDto = (dbAuction: AuctionFromDb): AuctionDto => {
    return{
        id : dbAuction._id,
        title: dbAuction.titel,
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
    }




