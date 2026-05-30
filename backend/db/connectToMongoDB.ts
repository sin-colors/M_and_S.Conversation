import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

async function connectToMongoDB() {
  try {
    // console.log(process.env.MONGO_DB_URI);
    await mongoose.connect(process.env.MONGO_DB_URI!);
    console.log("MongoDBに接続しました");
  } catch (err) {
    const errorData = err instanceof Error ? err.message : String(err);
    console.log("MongoDBに接続中にエラーが発生しました：", errorData);
  }
}
export default connectToMongoDB;
