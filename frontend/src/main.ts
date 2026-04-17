import "./style/main.scss";
import { buildHeader } from "./ts/components/header";
import { registerSocketHandlers } from "./ts/utils/socketEvents";
import { initCreateAuctionHandler } from "./ts/handlers/createAuction";
import type { UserDTO } from "./models/userDTO";

export { socket } from "./ts/utils/socketClient";

const storedUser = sessionStorage.getItem("me");
const currentUser: UserDTO = storedUser
  ? { username: storedUser, email: "" }
  : { username: "", email: "guest@example.com" };

buildHeader();

const auctionDetailContainer = document.getElementById(
  "auction-detail-container",
);
if (auctionDetailContainer) {
  auctionDetailContainer.style.display = "none";
}

registerSocketHandlers(currentUser);
initCreateAuctionHandler();
