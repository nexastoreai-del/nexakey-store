"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isRegister = mode === "register";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Gagal, coba lagi."
        );
      }
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal, coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-box">
      <h1>{isRegister ? "Buat akun" : "Login"}</h1>
      <p className="muted">
        {isRegister
          ? "Register dulu, setelah itu kamu bisa beli API key."
          : "Masuk untuk membeli dan melihat API key kamu."}
      </p>
      {error && <div className="error">{error}</div>}
      <form onSubmit={submit} className="auth-form">
        <label>
          Email
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
          />
        </label>
        <label>
          Password
          <input
            type="password"
            required
            minLength={6}
            autoComplete={isRegister ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 6 karakter"
          />
        </label>
        <button type="submit" className="buy" disabled={loading}>
          {loading
            ? "Memproses…"
            : isRegister
              ? "Register →"
              : "Login →"}
        </button>
      </form>
      <p className="muted auth-switch">
        {isRegister ? (
          <>
            Sudah punya akun? <Link href="/login">Login</Link>
          </>
        ) : (
          <>
            Belum punya akun? <Link href="/register">Register</Link>
          </>
        )}
      </p>
    </div>
  );
}
