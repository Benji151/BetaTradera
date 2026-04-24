import express from "express";
import { login } from "../controllers/loginController.mjs";
import jwt from "jsonwebtoken";
import { ConvertDbUserToDTO, type UserWithId } from "../models/userSchema.mjs";

export const loginRouter = express.Router();

loginRouter.post("/", async (req, res) => {
  const { email, password } = req.body;

  if (!email) {
    return res.status(400).json({ message: "Missing email" });
  }

  if (!password) {
    return res.status(400).json({ message: "Missing password" });
  }

  try {
    const loggedInUser = await login(email, password);

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw Error("JWT_SECRET is not defined");
    }

    const token = jwt.sign(
      ConvertDbUserToDTO(loggedInUser as UserWithId),
      secret,
      {
        expiresIn: "1h",
      },
    );

    const expires = new Date();
    expires.setHours(expires.getHours() + 1);

    res.cookie("login", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      expires,
    });

    res.status(200).json({ name: loggedInUser.username });
  } catch (error) {
    console.error(error);
    if (error instanceof Error) {
      if (
        error.message === "Invalid credentials" ||
        error.message.startsWith("Could not find user")
      ) {
        return res.status(401).json({ error: "Invalid email or password" });
      }
    }
    res.status(500).json({ error: "Something went wrong" });
  }
});
