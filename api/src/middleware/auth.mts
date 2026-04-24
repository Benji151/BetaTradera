import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import { User } from "../models/userSchema.mjs";
import type { UserDTO } from "../models/userDTO.mjs";

const STATUS_UNAUTHORIZED = 401;
const STATUS_FORBIDDEN = 403;

const sendAuthError = (
  res: Response,
  message: string,
  status = STATUS_UNAUTHORIZED,
) => res.status(status).send({ error: message });

const getToken = (req: Request) => req.cookies?.login;

export const verifyToken = (token: string, secret: string) =>
  jwt.verify(token, secret) as UserDTO;

const findUser = async (email: string) => User.findOne({ email });

declare module "express-serve-static-core" {
  interface Request {
    user?: UserDTO;
  }
}

export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const token = getToken(req);
  if (!token) {
    return sendAuthError(res, "No token provided", STATUS_UNAUTHORIZED);
  }

  const JWT_SECRET = process.env.JWT_SECRET;
  if (!JWT_SECRET) {
    return sendAuthError(res, "JWT secret not configured", STATUS_UNAUTHORIZED);
  }

  try {
    const decodedToken = verifyToken(token, JWT_SECRET);
    const userFromDb = await findUser(decodedToken.email);

    if (!userFromDb) {
      return sendAuthError(res, "User not found", STATUS_FORBIDDEN);
    }

    req.user = {
      userId: userFromDb._id.toString(),
      username: userFromDb.username,
      email: userFromDb.email,
    };

    next();
  } catch (error) {
    console.error("Authentication error:", error);
    return sendAuthError(res, "Authentication failed", STATUS_UNAUTHORIZED);
  }
};
