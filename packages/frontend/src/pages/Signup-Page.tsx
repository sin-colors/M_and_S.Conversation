import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import z from "zod";

const signupFormSchema = z.object({
  username: z.string(),
  password: z.enum(["meru", "shingo"]),
});
type SignupFormType = z.infer<typeof signupFormSchema>;

function SignupPage() {
  const form = useForm<SignupFormType>({
    resolver: zodResolver(signupFormSchema),
    defaultValues: {
      username: "",
      password: undefined,
    },
  });
  function onSubmit(values: SignupFormType) {
    console.log(values);
  }
  return (
    <Card className="w-full max-w-md border-gray-800 bg-gray-400/5 backdrop-blur-xl">
      <CardHeader>
        <CardTitle className="text-center text-3xl font-semibold text-gray-100">
          登録
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="username"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel>ユーザー名</FieldLabel>
                  <Input
                    {...field}
                    placeholder="ユーザー名を入力してください"
                    aria-invalid={fieldState.invalid}
                    className="border-gray-700 bg-gray-900/50 text-white placeholder:text-gray-500"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field>
                  <FieldLabel>合言葉</FieldLabel>
                  <Input
                    {...field}
                    placeholder="合言葉を入力してください"
                    aria-invalid={fieldState.invalid}
                    className="border-gray-700 bg-gray-900/50 text-white placeholder:text-gray-500"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <p className="text-sm text-gray-300">
              <Link
                to={"/login"}
                className="mx-1 inline-block text-yellow-500 hover:text-yellow-400 hover:underline"
              >
                ログインへ
              </Link>
            </p>
            <Button
              type="submit"
              disabled={form.formState.isSubmitting}
              className="w-full bg-blue-600 text-white hover:bg-blue-700"
            >
              {form.formState.isSubmitting ? (
                <Loader2 className="h-6 w-6 animate-spin text-white" />
              ) : (
                "登録"
              )}
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}

export default SignupPage;
