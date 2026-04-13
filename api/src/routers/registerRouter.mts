import express from "express";
import { createUser } from "../controllers/registerController.mjs";
import { ConvertDbUserToDTO } from "../models/userSchema.mjs";

export const registerRouter = express.Router();

registerRouter.post("/", async (req, res) => {
  const { username, email, password } = req.body;

  if (!username) {
    return res.status(400).json({ message: "Missing name" });
  }

  if (!email) {
    return res.status(400).json({ message: "Missing email" });
  }

  if (!password) {
    return res.status(400).json({ message: "Missing password" });
  }

  try {
    const createdUser = await createUser({ username, email, password });

    const dto = ConvertDbUserToDTO(createdUser);

    res.status(201).json(dto);
  } catch (error: any) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});
