"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Moon, Sun } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/components/providers/theme-provider";
import { useMemora } from "@/components/providers/memora-provider";

type AuthMode = "login" | "register" | "recover";

export default function AuthPage() {
  const { theme, toggleTheme } = useTheme();
  const { toast } = useMemora();
  const [mode, setMode] = React.useState<AuthMode>("login");
  const [displayName, setDisplayName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (mode !== "recover" && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setError(null);
    if (mode === "login") {
      toast("Demo UI preview — connect Supabase env vars to enable live sign in.", "info");
    } else if (mode === "register") {
      toast("Demo UI preview — registration API is ready at /api/auth/register.", "info");
    } else {
      toast("Demo UI preview — recovery API is ready at /api/auth/recover.", "info");
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="mb-6 flex w-full max-w-[420px] items-center justify-between">
        <Link href="/landing">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        </Link>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] border border-border bg-surface text-foreground hover:border-primary"
        >
          {theme === "dark" ? (
            <Moon className="h-4 w-4 text-primary" />
          ) : (
            <Sun className="h-4 w-4 text-primary" />
          )}
        </button>
      </div>

      <Card className="w-full max-w-[420px] rounded-[16px] p-7 shadow-md">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandMark className="mb-3 h-10 w-10 rounded-[11px]" />
          <h1 className="font-display text-2xl font-bold">
            {mode === "login"
              ? "Welcome back"
              : mode === "register"
                ? "Create your account"
                : "Recover password"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {mode === "login"
              ? "Sign in to sync your vocabulary and daily reviews."
              : mode === "register"
                ? "Start building your English–Vietnamese library."
                : "Enter your email to receive a password reset link."}
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="mb-5 grid grid-cols-3 rounded-[9px] border border-border bg-background p-1 text-xs font-medium">
          {(
            [
              ["login", "Sign in"],
              ["register", "Register"],
              ["recover", "Recover"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMode(id);
                setError(null);
              }}
              className={`cursor-pointer rounded-[6px] py-1.5 transition-colors ${
                mode === id
                  ? "bg-surface font-semibold text-foreground shadow-sm"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          {mode === "register" ? (
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">
                Display name
              </label>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Alex Lin"
              />
            </div>
          ) : null}

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">
              Email address
            </label>
            <Input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError(null);
              }}
              placeholder="you@example.com"
            />
          </div>

          {mode !== "recover" ? (
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">
                Password
              </label>
              <Input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                placeholder="At least 8 characters"
              />
            </div>
          ) : null}

          {error ? (
            <p role="alert" className="text-xs font-medium text-danger">
              {error}
            </p>
          ) : null}

          <Button type="submit" variant="primary" className="mt-1 w-full">
            {mode === "login"
              ? "Sign in"
              : mode === "register"
                ? "Create account"
                : "Send recovery link"}
          </Button>
        </form>

        <div className="mt-5 rounded-[8px] border border-border bg-background px-3 py-2 text-[11px] text-muted">
          Auth UI prototype connected conceptually to <code>/api/auth/*</code>.
          Live authentication activates once dev Supabase env vars are configured.
        </div>

        <div className="mt-4 text-center">
          <Link
            href="/"
            className="text-xs font-medium text-primary hover:underline"
          >
            Continue to Demo Dashboard →
          </Link>
        </div>
      </Card>
    </div>
  );
}
