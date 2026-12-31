"use client";

import { useForm } from "react-hook-form";
import Link from "next/link";

import { Button } from "~/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { useSignin } from "~/hooks/api/auth";
import { useRouter } from "next/navigation";

type SignInFormValues = {
  email: string;
  password: string;
};

export default function SignInPage() {
  const router = useRouter();
  const { signInUserWithEmailAndPasswordAsync } = useSignin();
  const { handleSubmit, register } = useForm<SignInFormValues>();

  const onSubmit = async (values: SignInFormValues) => {
    await signInUserWithEmailAndPasswordAsync({
      email: values.email,
      password: values.password,
    });
    router.replace("/dashboard");
  };

  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <form className="w-full max-w-sm" onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <div className="mb-2 flex flex-col items-center gap-1 text-center">
            <h1 className="text-2xl font-bold">Sign in to your account</h1>
            <p className="text-sm text-muted-foreground">
              Enter your email and password to continue.
            </p>
          </div>
          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              autoComplete="email"
              required
              {...register("email")}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="password">Password</FieldLabel>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              {...register("password")}
            />
          </Field>
          <Button type="submit" className="w-full">
            Sign in
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account? <Link href="/signup">Sign up</Link>
          </p>
        </FieldGroup>
      </form>
    </main>
  );
}
