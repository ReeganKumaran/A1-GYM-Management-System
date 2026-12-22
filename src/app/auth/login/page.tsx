"use client";

import { useEffect, useState } from "react";
import { getSession, signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthCard from "@/components/AuthCard";
import PasswordInput from "@/components/PasswordInput";
import { Alert, Spinner, inputClasses, labelClasses, primaryButton } from "@/components/ui";
import { getHomeForRole } from "@/components/navLinks";

/** The page the user was sent here from, if their role is allowed to open it. */
function getReturnPath(role: string): string | null {
  const path = new URLSearchParams(window.location.search).get("callbackUrl");
  return path?.startsWith(`/${role}/`) ? path : null;
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [justRegistered, setJustRegistered] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setJustRegistered(new URLSearchParams(window.location.search).has("registered"));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setJustRegistered(false);
    setLoading(true);

    try {
      const result = await signIn("credentials", { email, password, redirect: false });

      if (!result?.ok || result.error) {
        setError(result?.error || "Could not sign in. Please try again.");
        setLoading(false);
        return;
      }

      const role = (await getSession())?.user?.role;
      router.push(role ? getReturnPath(role) ?? getHomeForRole(role) : "/");
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Welcome Back"
      subtitle="Sign in to your gym account"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href="/auth/register"
            className="text-orange-400 hover:text-orange-300 font-medium transition-colors"
          >
            Register here
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && <Alert tone="error">{error}</Alert>}
        {justRegistered && (
          <Alert tone="success">Your account was created. Sign in to continue.</Alert>
        )}

        <div>
          <label htmlFor="email" className={labelClasses}>
            Email Address
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
            className={inputClasses}
          />
        </div>

        <div>
          <label htmlFor="password" className={labelClasses}>
            Password
          </label>
          <PasswordInput
            id="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter your password"
          />
        </div>

        <button type="submit" disabled={loading} className={`${primaryButton} w-full`}>
          {loading && <Spinner />}
          {loading ? "Signing In..." : "Sign In"}
        </button>
      </form>
    </AuthCard>
  );
}
