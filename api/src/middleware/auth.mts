import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { User } from "../models/userSchema.mjs";
import type { UserDTO } from "../models/userDTO.mjs";

const STATUS_UNAUTHORIZED = 401;
const STATUS_FORBIDDEN = 403;

const sendAuthError = (
  res: Response,
  errorMessage: string,
  statusCode: number,
) => {
  return res.status(statusCode).send({ error: errorMessage });
};
//Gör så att req.user går att använda i typescript
declare module "express-serve-static-core" {
  interface Request {
    user?: UserDTO;
  }
}
//

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const authToken = req.cookies["login"];
    if (!authToken) {
      return sendAuthError(res, "No token provided", STATUS_UNAUTHORIZED);
    }

    const JWT_SECRET = process.env.JWT_SECRET;
    if (!JWT_SECRET) {
      return sendAuthError(
        res,
        "JWT secret not configured",
        STATUS_UNAUTHORIZED,
      );
    }

    const decodedToken = jwt.verify(authToken, JWT_SECRET) as UserDTO;
    const userFromDb = await User.findOne({ email: decodedToken.email });

    if (!userFromDb) {
      return sendAuthError(res, "User not found", STATUS_FORBIDDEN);
    }

    //Jobbar med req.user, lägger till user data till requesten under requestens gång
    req.user = {
      username: userFromDb.username,
      email: userFromDb.email,
    };
    //

    next();
  } catch (error) {
    console.error("Authentication error:", error);
    return sendAuthError(res, "Authentication failed", STATUS_UNAUTHORIZED);
  }
};
