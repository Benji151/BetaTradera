import type { BidDTO } from  "./BidDTO.mjs";

export type AuctionDTO = {
    id: string;
    title: string;
    description: string;
    startPrice: number;
    currentPrice: number;
    endsAt: Date;
    createdBy: string;
    bids: BidDTO[];
};
