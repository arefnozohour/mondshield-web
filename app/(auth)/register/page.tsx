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
import { useRegister } from "@/lib/api/hooks/useAuth";
import { useToast } from "@/components/ui/ToastProvider";

const registerSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required"),
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "At least 8 characters"),
  agree: z.literal(true, { message: "You must accept the terms to continue" }),
});

type RegisterForm = z.infer<typeof registerSchema>;

const PW_COLORS = ["text-danger", "text-warn", "text-info", "text-success"];
const PW_BAR_COLORS = ["bg-danger", "bg-warn", "bg-info", "bg-success"];
const PW_LABELS = ["Too weak", "Weak", "Good", "Strong"];

function passwordStrengthIndex(password: string): number {
  if (password.length === 0) return -1;
  const score =
    (password.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(password) ? 1 : 0) +
    (/[0-9]/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0);
  return Math.max(0, score - 1);
}

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const registerMutation = useRegister();
  const { notify } = useToast();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    mode: "onChange",
    defaultValues: { fullName: "", email: "", password: "", agree: false as unknown as true },
  });

  const password = watch("password") ?? "";
  const pwIndex = passwordStrengthIndex(password);

  const onSubmit = handleSubmit((values) => {
    registerMutation.mutate(
      { email: values.email, password: values.password, fullName: values.fullName },
      {
        onSuccess: () => {
          notify("Account created — let's get you verified", "success");
          router.push("/onboarding");
        },
        onError: () => {
          notify("Could not create your account. Try a different email.", "danger");
        },
      }
    );
  });

  return (
    <>
      <h1 className="mb-1.5 font-display font-semibold text-[26px] tracking-tight text-fg">
        Create your account
      </h1>
      <p className="mb-[26px] text-[13.5px] text-fg-muted">
        A few details to get started — verification comes next.
      </p>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <Field>
          <Field.Label htmlFor="fullName">Full name</Field.Label>
          <Input
            id="fullName"
            placeholder="As printed on your ID"
            invalid={!!errors.fullName}
            {...register("fullName")}
          />
          <Field.Error>{errors.fullName?.message}</Field.Error>
        </Field>

        <Field>
          <Field.Label htmlFor="email">Email</Field.Label>
          <Input id="email" type="email" placeholder="you@email.com" invalid={!!errors.email} {...register("email")} />
          <Field.Error>{errors.email?.message}</Field.Error>
        </Field>

        <Field>
          <Field.Label htmlFor="password">Password</Field.Label>
          <Field.Control>
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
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
          <div className="flex gap-1.5 mt-2">
            {[0, 1, 2, 3].map((i) => (
              <span
                key={i}
                className={`flex-1 h-1 rounded-pill ${pwIndex >= i ? PW_BAR_COLORS[pwIndex] : "bg-line"}`}
              />
            ))}
          </div>
          <p className={`text-xs ${pwIndex < 0 ? "text-fg-muted" : PW_COLORS[pwIndex]}`}>
            {pwIndex < 0 ? "Use 8+ characters with a number and a capital" : PW_LABELS[pwIndex]}
          </p>
        </Field>

        <Checkbox
          label={
            <>
              I agree to the <span className="text-accent-ink font-medium">Terms</span> and the
              broker-share &amp; stage-drop policy.
            </>
          }
          {...register("agree")}
        />
        <Field.Error>{errors.agree?.message}</Field.Error>

        <Button
          type="submit"
          variant="accent"
          className="w-full mt-1"
          disabled={!isValid || registerMutation.isPending}
        >
          {registerMutation.isPending ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <div className="flex items-center gap-3 my-[22px]">
        <span className="flex-1 h-px bg-line" />
        <span className="text-[11px] text-fg-muted font-mono tracking-wider">OR</span>
        <span className="flex-1 h-px bg-line" />
      </div>

      <p className="text-center text-sm text-fg-soft">
        Already have an account?{" "}
        <Link href="/login" className="text-accent-ink font-semibold no-underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
