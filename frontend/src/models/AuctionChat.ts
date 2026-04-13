import type { Bid } from "./Bid";

export type AuctionChat = {
  username: string;
  bids: Bid[];
};
