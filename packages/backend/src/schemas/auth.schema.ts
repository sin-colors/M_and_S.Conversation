import { RegistrationResponseJSON } from "@simplewebauthn/server";
import z from "zod";

export const getSignupOptionsSchema = z.object({
  username: z.string(),
  password: z.enum(["meru", "shingo"], {
    message: "合言葉が違います",
  }),
});
export type SignupOptionType = z.infer<typeof getSignupOptionsSchema>;

export const verifySignupSchema = z.object({
  username: z.string(),
  registrationResponse: z.custom<RegistrationResponseJSON>().refine((data) => {
    return typeof data === "object" && data !== null;
  }, "不正な登録データです"),
});
export type SignupVerificationType = z.infer<typeof verifySignupSchema>;
