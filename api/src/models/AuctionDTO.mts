import type { BidDto } from  "./BidDTO.mjs";

export type AuctionDto = {
    id: string;
    title: string;
    description: string;
    startPrice: number;
    currentPrice: number;
    endsAt: Date;
    createdBy: string;
    bids: BidDto[];
};
