import type { Bid } from "./Bid.mjs";

export type AuctionChat = {
  username: string;
  bids: Bid[];
};
