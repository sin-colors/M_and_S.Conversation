import { Hono } from "hono";
import { login, logout, signup } from "../controllers/auth.controllers";

const auth = new Hono();

auth.get("/signup", signup);
auth.get("/login", login);
auth.get("/logout", logout);

export default auth;
