import express from "express";
import { login } from "../controllers/loginController.mjs";
import jwt from "jsonwebtoken";
import { ConvertDbUserToDTO } from "../models/userSchema.mjs";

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

    const token = jwt.sign(ConvertDbUserToDTO(loggedInUser), secret, {
      expiresIn: "1h",
    });

    const expires = new Date();
    expires.setHours(expires.getHours() + 1);

    res.cookie("login", token, {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      expires,
    });

    res.status(200).json({ name: loggedInUser.username });
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});
