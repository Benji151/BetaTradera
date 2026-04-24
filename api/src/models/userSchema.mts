import { model, Schema, type InferSchemaType, Types } from "mongoose";
import type { UserDTO } from "./userDTO.mjs";

const userSchema = new Schema({
  username: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
});

export const User = model("user", userSchema);

export type UserType = InferSchemaType<typeof userSchema>;

export type UserWithId = UserType & { _id: Types.ObjectId };

export const ConvertDbUserToDTO = (user: UserWithId): UserDTO => {
  return {
    userId: user._id.toString(),
    username: user.username,
    email: user.email,
  };
};
