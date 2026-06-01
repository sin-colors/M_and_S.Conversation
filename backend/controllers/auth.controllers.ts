import { Context } from "hono";
import z from "zod";
import User from "../models/user";
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import PendingAuth from "../models/pendingAuth";
import jwt from "jsonwebtoken";
import type { RegistrationResponseJSON } from "@simplewebauthn/server";

export function signup(c: Context) {
  console.log("Signup User");
  return c.text("Signup User");
}
// RP (Relay Party) の設定。通常はドメイン名
const rpID = "localhost";
const origin = `http://${rpID}:5173`; // フロントエンドのURL

const getSignupOptionsSchema = z.object({
  username: z.string(),
  password: z.enum(["meru", "shingo"], {
    message: "合言葉が違います",
  }),
});

/**
 * 登録の準備: チャレンジを作成してフロントに返す
 */
export async function getSignupOptions(c: Context) {
  try {
    const json = await c.req.json();
    const { username, password } = getSignupOptionsSchema.parse(json);

    // すでに登録されている全ユーザーを取得
    const allUser = await User.find();
    // 登録されているユーザーが２名に達している場合は登録はできないようにする
    if (allUser.length >= 2)
      return c.json(
        {
          error:
            "申し訳ありません。ユーザーの登録数がいっぱいとなっております。これ以上ユーザーの登録はできません。",
        },
        400,
      );
    // すでにユーザーが登録されている場合（１名登録されている場合）
    if (allUser.length === 1) {
      // 使われている合言葉とユーザー名を取得
      const usedPassword = allUser[0].password;
      const usedUsername = allUser[0].username;
      // すでに使われている合言葉は使えないようにする
      if (password === usedPassword)
        return c.json({ error: "その合言葉はすでに使われています" }, 400);
      // すでに使われているユーザー名は使えないようにする
      if (username === usedUsername)
        return c.json({ error: "そのユーザー名はすでに使われています" }, 400);
    }

    const options = await generateRegistrationOptions({
      rpName: "Meru and Shingo Conversation App",
      rpID,
      // TextEncoder は文字列を UTF-8 形式のバイト配列（Uint8Array）に変換する標準的なツール
      userID: new TextEncoder().encode(username), // 内部的な一意識別子
      userName: username,
      attestationType: "none",
      authenticatorSelection: {
        residentKey: "preferred",
        userVerification: "preferred",
      },
    });

    await PendingAuth.create({
      identifier: username,
      challenge: options.challenge,
      tempData: { password },
    });

    return c.json(options);
  } catch (err) {
    if (err instanceof z.ZodError) {
      const formattedErrors = z.treeifyError(err);
      console.log("バリデーションに失敗しました: ", formattedErrors);
      return c.json(
        { error: "入力内容が正しくありません", details: formattedErrors },
        400,
      );
    }
    const errorData = err instanceof Error ? err.message : String(err);
    console.log("getSignupOptions関数内でエラーが発生しました: ", errorData);
    return c.json(
      { error: "getSignupOptions実行中にサーバー内でエラーが発生しました" },
      500,
    );
  }
}

/**
 * 登録の実行: ブラウザからのレスポンスを検証して保存
 */
const verifySignupSchema = z.object({
  username: z.string(),
  registrationResponse: z.custom<RegistrationResponseJSON>().refine((data) => {
    return typeof data === "object" && data !== null;
  }, "不正な登録データです"),
});

export async function verifySignup(c: Context) {
  try {
    const json = await c.req.json();
    const { username, registrationResponse } = verifySignupSchema.parse(json);

    // 一時保存から探す
    const pending = await PendingAuth.findOne({ identifier: username });
    if (!pending)
      return c.json(
        { error: "タイムアウトしています。または不正なリクエストです。" },
        400,
      );

    const verification = await verifyRegistrationResponse({
      response: registrationResponse,
      expectedChallenge: pending.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
    });

    if (verification.verified && verification.registrationInfo) {
      // const { credential } = verification.registrationInfo;
      // const {id, publicKey, counter} = credential;
      const { id, publicKey, counter } =
        verification.registrationInfo.credential;
      const meruProfilePic = `https://api.dicebear.com/9.x/avataaars/svg?seed=${username}&top=bigHair,bob,curvy,straight01,straightAndStrand`;
      const shingoProfilePic = `https://api.dicebear.com/9.x/avataaars/svg?seed=${username}&top=shortFlat,shortRound,theCaesar,shaggy,shortWaved,shortCurly`;
      const user = await User.create({
        username,
        password: pending.tempData.password,
        profilePic:
          pending.tempData.password === "meru"
            ? meruProfilePic
            : shingoProfilePic,
        credentials: [
          {
            credentialID: Buffer.from(id),
            publicKey: Buffer.from(publicKey),
            counter,
            transports: registrationResponse.response.transports,
          },
        ],
      });
      await pending.deleteOne();
      // JWT発行
      const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET!, {
        expiresIn: "15d",
      });
      return c.json({ success: true, token }, 201);
    }
    return c.json({ error: "" }, 400);
  } catch (err) {
    const errorData = err instanceof Error ? err.message : String(err);
    console.log("verifySignup実行中にエラーが発生しました: ", errorData);
    return c.json({ error: "検証に失敗しました" }, 400);
  }
}

export function login(c: Context) {
  console.log("Login User");
  return c.text("Login User");
}
export function logout(c: Context) {
  console.log("Logout User");
  return c.json({ message: "ログアウトしました" });
}
