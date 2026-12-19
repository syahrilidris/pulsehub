"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { signIn, signUp } from "@/actions/auth";
import { initialActionState, type ActionResult } from "@/actions/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, NativeSelect } from "@/components/ui/input";
import { FieldError, Label } from "@/components/ui/label";
import { CURRENCIES } from "@/lib/utils";

function fieldError(state: ActionResult, name: string) {
  return !state.ok ? state.fieldErrors?.[name]?.[0] : undefined;
}

function FormAlert({ state }: { state: ActionResult }) {
  if (!state.ok) {
    return (
      <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
        {state.error}
      </p>
    );
  }
  if (state.message) {
    return (
      <p role="status" className="rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm text-success">
        {state.message}
      </p>
    );
  }
  return null;
}

export function LoginForm() {
  const params = useSearchParams();
  const [state, action, pending] = useActionState(signIn, initialActionState);
  const callbackError = params.get("error") === "auth_callback";
  const emailErr = fieldError(state, "email");
  const pwErr = fieldError(state, "password");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Sign in</CardTitle>
        <CardDescription>Welcome back. Enter your email and password.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="flex flex-col gap-4" noValidate>
          <input type="hidden" name="next" value={params.get("next") ?? "/"} />
          {callbackError && state.ok && (
            <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
              That sign-in link is invalid or has expired. Sign in again.
            </p>
          )}
          <FormAlert state={state} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required
              aria-invalid={Boolean(emailErr)} aria-describedby={emailErr ? "email-error" : undefined} />
            <FieldError id="email-error" message={emailErr} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" autoComplete="current-password" required
              aria-invalid={Boolean(pwErr)} aria-describedby={pwErr ? "password-error" : undefined} />
            <FieldError id="password-error" message={pwErr} />
          </div>
          <Button type="submit" disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden />}
            Sign in
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            New to Bintang Finance?{" "}
            <Link href="/register" className="font-medium text-primary underline-offset-4 hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(signUp, initialActionState);
  const [timezone, setTimezone] = useState("Asia/Kuala_Lumpur");

  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only value
    if (tz) setTimezone(tz);
  }, []);

  const err = (n: string) => fieldError(state, n);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Create your account</CardTitle>
        <CardDescription>Track money, habits and how they affect each other.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="flex flex-col gap-4" noValidate>
          <input type="hidden" name="timezone" value={timezone} />
          <FormAlert state={state} />
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="fullName">Name</Label>
            <Input id="fullName" name="fullName" autoComplete="name" required
              aria-invalid={Boolean(err("fullName"))} aria-describedby={err("fullName") ? "fullName-error" : undefined} />
            <FieldError id="fullName-error" message={err("fullName")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required
              aria-invalid={Boolean(err("email"))} aria-describedby={err("email") ? "email-error" : undefined} />
            <FieldError id="email-error" message={err("email")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required
              aria-invalid={Boolean(err("password"))} aria-describedby="password-hint" />
            <p id="password-hint" className="text-xs text-muted-foreground">At least 8 characters.</p>
            <FieldError message={err("password")} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="currency">Currency</Label>
            <NativeSelect id="currency" name="currency" defaultValue="MYR">
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </NativeSelect>
          </div>
          <Button type="submit" disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden />}
            Create account
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
