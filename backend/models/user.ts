import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true, enum: ["meru", "shingo"] },
    profilePic: { type: String, default: "" },
    credentials: [
      {
        credentialID: Buffer,
        publicKey: Buffer,
        counter: Number,
        transports: [String],
      },
    ],
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);
export default User;
