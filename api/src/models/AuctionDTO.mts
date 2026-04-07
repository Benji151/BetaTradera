import type { BidDto } from "./BidDto.mjs";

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
