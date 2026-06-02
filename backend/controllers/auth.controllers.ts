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
import {
  SignupOptionType,
  SignupVerificationType,
} from "../schemas/auth.scema";

export function signup(c: Context) {
  console.log("Signup User");
  return c.text("Signup User");
}
// RP (Relay Party) の設定。通常はドメイン名
const rpID = "localhost";
const origin = `http://${rpID}:5173`; // フロントエンドのURL

/**
 * 登録の準備: チャレンジを作成してフロントに返す
 */
export async function getSignupOptions(
  c: Context<any, any, { out: { json: SignupOptionType } }>,
  // Context<Env, Path, Input>
  // 第1引数 (Env): 環境変数や c.set で入れた変数の型
  // 第2引数 (Path): URLパスの型
  // 第3引数 (Input): バリデーションライブラリ（zValidatorなど）が解析した結果の型
) {
  try {
    // const json = await c.req.json();
    // const { username, password } = getSignupOptionsSchema.parse(json);
    const { username, password } = c.req.valid("json");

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
export async function verifySignup(
  c: Context<any, any, { out: { json: SignupVerificationType } }>,
) {
  try {
    // const json = await c.req.json();
    // const { username, registrationResponse } = verifySignupSchema.parse(json);
    const { username, registrationResponse } = c.req.valid("json");

    // 一時保存から探す
    const pending = await PendingAuth.findOne({ identifier: username });
    if (!pending)
      return c.json(
        { error: "タイムアウトしています。または不正なリクエストです。" },
        400,
      );

    // 検証失敗（データは正しいが、署名が合わない等）の場合、{ verified: false } というオブジェクトを返す
    // 例外（データ自体が壊れている、不正な形式など）の場合、Error を投げる
    const verification = await verifyRegistrationResponse({
      response: registrationResponse,
      expectedChallenge: pending.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
    });

    // 検証に失敗、または情報が足りない場合
    if (!verification.verified || !verification.registrationInfo)
      return c.json({ error: "パスキーの検証に失敗しました" }, 400);

    // const { credential } = verification.registrationInfo;
    // const {id, publicKey, counter} = credential;
    const { id, publicKey, counter } = verification.registrationInfo.credential;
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
  } catch (err) {
    const errorData = err instanceof Error ? err.message : String(err);
    console.log("verifySignup実行中にエラーが発生しました: ", errorData);
    return c.json(
      { error: "verifySignup実行中にサーバー内でエラーが発生しました" },
      500,
    );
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
