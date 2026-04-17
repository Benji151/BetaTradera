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

registerSocketHandlers(currentUser);
initCreateAuctionHandler();
