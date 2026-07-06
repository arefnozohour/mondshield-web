"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Checkbox } from "@/components/ui/Checkbox";
import { Button } from "@/components/ui/Button";
import { useLogin } from "@/lib/api/hooks/useAuth";
import { useToast } from "@/components/ui/ToastProvider";

const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  remember: z.boolean(),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const login = useLogin();
  const { notify } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: "onChange",
    defaultValues: { email: "", password: "", remember: true },
  });

  const onSubmit = handleSubmit((values) => {
    login.mutate(
      { email: values.email, password: values.password },
      {
        onSuccess: (data) => {
          const greeting = data.fullName?.trim() || values.email;
          notify(`Signed in — welcome back, ${greeting}`, "success");
          const isAdmin = data.roles?.includes("Admin") ?? false;
          router.push(isAdmin ? "/admin" : "/dashboard");
        },
        onError: () => {
          notify("Invalid email or password", "danger");
        },
      }
    );
  });

  return (
    <>
      <h1 className="mb-1.5 font-display font-semibold text-[26px] tracking-tight text-fg">
        Welcome back
      </h1>
      <p className="mb-[26px] text-[13.5px] text-fg-muted">Sign in to your MondShield dashboard.</p>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Field>
          <Field.Label htmlFor="email">Email</Field.Label>
          <Input id="email" type="email" placeholder="you@email.com" invalid={!!errors.email} {...register("email")} />
          <Field.Error>{errors.email?.message}</Field.Error>
        </Field>

        <Field>
          <div className="flex items-center justify-between mb-1.5">
            <Field.Label htmlFor="password">Password</Field.Label>
            <Link href="#" className="text-xs text-accent-ink no-underline">
              Forgot?
            </Link>
          </div>
          <Field.Control>
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              invalid={!!errors.password}
              className="pr-16"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2 h-[34px] px-3 text-xs font-medium text-fg-muted"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </Field.Control>
          <Field.Error>{errors.password?.message}</Field.Error>
        </Field>

        <Checkbox label="Keep me signed in" {...register("remember")} defaultChecked />

        <Button type="submit" variant="accent" className="w-full mt-1" disabled={!isValid || login.isPending}>
          {login.isPending ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="flex items-center gap-3 my-[22px]">
        <span className="flex-1 h-px bg-line" />
        <span className="text-[11px] text-fg-muted font-mono tracking-wider">OR</span>
        <span className="flex-1 h-px bg-line" />
      </div>

      <p className="text-center text-sm text-fg-soft">
        New to MondShield?{" "}
        <Link href="/register" className="text-accent-ink font-semibold no-underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
