import { Hono } from "hono";
import {
  getSignupOptions,
  login,
  logout,
  verifySignup,
} from "../controllers/auth.controller";
import z from "zod";
import { zValidator } from "@hono/zod-validator";
import {
  getSignupOptionsSchema,
  verifySignupSchema,
} from "../schemas/auth.schema";

const auth = new Hono();

auth.post(
  "/signup/options",
  zValidator("json", getSignupOptionsSchema, (result, c) => {
    if (!result.success) {
      const formattedErrors = z.treeifyError(result.error);
      // { username: { _errors: ["必須項目です"] }, password: {...} } のような形になる
      // フロントエンドでは、details.username._errorsでエラーメッセージの配列(["必須項目です"])が受け取れる
      console.log("バリデーションに失敗しました: ", formattedErrors);
      return c.json(
        { error: "入力内容が正しくありません", details: formattedErrors },
        400,
      );
    }
  }),
  getSignupOptions,
);

auth.post(
  "/signup/verification",
  zValidator("json", verifySignupSchema, (result, c) => {
    if (!result.success) {
      const formattedErrors = z.treeifyError(result.error);
      console.log("バリデーションに失敗しました: ", formattedErrors);
      return c.json(
        { error: "入力内容が正しくありません", details: formattedErrors },
        400,
      );
    }
  }),
  verifySignup,
);
auth.get("/login", login);
auth.get("/logout", logout);

export default auth;
