import express from "express";
import { logout } from "../controllers/logoutController.mjs";

export const logoutRouter = express.Router();

logoutRouter.post("/", async (_, res) => {
  try {
    const result = await logout();

    res.cookie("login", "", {
      httpOnly: true,
      expires: new Date(0),
    });

    res.status(200).json(result);
  } catch (error) {
    console.error(error);
    res
      .status(400)
      .json({
        error: error instanceof Error ? error.message : "Something went wrong",
      });
  }
});
