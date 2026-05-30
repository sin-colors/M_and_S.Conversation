// import "dotenv/config";
import dotenv from "dotenv";
import { Hono } from "hono";
import { serve } from "@hono/node-server";

dotenv.config();

const app = new Hono().get("/", (c) => {
  return c.text("Hello Hono!");
});

const port = Number(process.env.PORT) || 5000;

serve(
  {
    fetch: app.fetch,
    port,
  },
  (info) => {
    console.log(`Server running on port ${info.port}`);
  },
);
