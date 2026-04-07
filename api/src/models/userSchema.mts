import { model, Schema, type InferSchemaType } from "mongoose";
import type { userDTO } from "./userDTO.mjs";

const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
});

export const User = model("user", userSchema);

export type UserType = InferSchemaType<typeof userSchema>;

export const ConvertDbUserToDTO = (user: UserType): userDTO => {
  return { name: user.name, email: user.email };
};
