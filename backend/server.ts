// import "dotenv/config";
import dotenv from "dotenv";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import authRoutes from "./routes/auth.routes";
import connectToMongoDB from "./db/connectToMongoDB";

dotenv.config();

const port = Number(process.env.PORT) || 5000;

const app = new Hono()
  .get("/", (c) => {
    return c.text("Hello Hono!");
  })
  .route("/api/auth", authRoutes);

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`Server running on port ${info.port}`);
    connectToMongoDB();
  },
);
