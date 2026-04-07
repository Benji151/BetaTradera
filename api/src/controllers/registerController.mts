import { User, type UserType } from "../models/userSchema.mjs";
import bcrypt from "bcryptjs";

export const createUser = async (user: UserType) => {
  const found = await User.findOne({ email: user.email });

  if (found) {
    throw Error("User already exist!");
  }

  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(user.password, salt);

  user.password = hash;

  return await User.create(user);
};
