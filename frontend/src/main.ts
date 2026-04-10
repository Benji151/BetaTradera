import "./style/main.scss";

import { AUCTION_CARDS} from "./ts/data/allContent";

import { buildHeader } from "./ts/components/header";
import { buildAuctionList } from "./ts/components/auctionCard";

const mainFunction = () => {

    buildHeader();
    buildAuctionList(AUCTION_CARDS);

};

mainFunction();
