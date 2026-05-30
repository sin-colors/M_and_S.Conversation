import { Context } from "hono";

export function signup(c: Context) {
  console.log("Signup User");
  return c.text("Signup User");
}
export function login(c: Context) {
  console.log("Login User");
  return c.text("Login User");
}
export function logout(c: Context) {
  console.log("Logout User");
  return c.json({ message: "ログアウトしました" });
}
