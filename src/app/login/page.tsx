"use client";

import { useState, useEffect, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { ApiError } from "@/lib/api";

const PREVIEW_THREAD = [
  { from: "them", text: "Landing page ready for review?" },
  { from: "me", text: "Just shipped it 🚀" },
  { from: "them", text: "Nice — reviewing now." },
];

export default function LoginPage() {
  const router = useRouter();
  const { login, token, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && token) router.replace("/chat");
  }, [isLoading, token, router]);

  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedPhone = phone.trim();
    const trimmedName = name.trim();
    if (!trimmedPhone || !trimmedName) {
      setError("Phone number and name are both required.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(trimmedPhone, trimmedName);
      router.push("/chat");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="grid flex-1 lg:grid-cols-2 bg-[#F7F6F3]">
      {/* Left: brand panel — signature radar-ping + live thread preview */}
      <section className="relative hidden overflow-hidden bg-[#14141A] px-12 py-14 lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium tracking-wide text-white/90">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#FF5470] animate-radar" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF5470]" />
            </span>
            PingBoard
          </div>
        </div>

        {/* Radar signature, centered */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="relative flex h-64 w-64 items-center justify-center">
            <span className="absolute h-full w-full rounded-full bg-[#FF5470]/20 animate-radar" />
            <span
              className="absolute h-full w-full rounded-full bg-[#FF5470]/20 animate-radar"
              style={{ animationDelay: "0.8s" }}
            />
            <span
              className="absolute h-full w-full rounded-full bg-[#FF5470]/20 animate-radar"
              style={{ animationDelay: "1.6s" }}
            />
            <span className="h-3 w-3 rounded-full bg-[#FF5470]" />
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <p className="max-w-xs text-2xl font-semibold leading-snug tracking-tight text-white">
            Every message, the second it lands.
          </p>

          {/* Mini thread preview, staggered entrance */}
          <div className="space-y-2 pt-2">
            {PREVIEW_THREAD.map((m, i) => (
              <div
                key={i}
                className={`flex animate-rise-in ${
                  m.from === "me" ? "justify-end" : "justify-start"
                }`}
                style={{ animationDelay: `${0.15 + i * 0.15}s` }}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${
                    m.from === "me"
                      ? "rounded-br-sm bg-[#FF5470] text-white"
                      : "rounded-bl-sm bg-white/10 text-white/90"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Right: form panel */}
      <section className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-sm">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-neutral-400">
            Sign in
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#14141A]">
            Welcome to PingBoard
          </h1>
          <p className="mt-2 text-sm text-neutral-500">
            New numbers are registered automatically — no separate sign-up.
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="phone"
                className="font-mono text-[11px] uppercase tracking-wider text-neutral-400"
              >
                Phone number
              </label>
              <input
                id="phone"
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+8801XXXXXXXXX"
                disabled={isSubmitting}
                className="mt-1.5 w-full border-0 border-b-2 border-neutral-200 bg-transparent px-0 py-2 text-base text-[#14141A] outline-none transition-colors placeholder:text-neutral-300 focus:border-[#FF5470] disabled:opacity-50"
              />
            </div>

            <div>
              <label
                htmlFor="name"
                className="font-mono text-[11px] uppercase tracking-wider text-neutral-400"
              >
                Your name
              </label>
              <input
                id="name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Avi Saha"
                disabled={isSubmitting}
                className="mt-1.5 w-full border-0 border-b-2 border-neutral-200 bg-transparent px-0 py-2 text-base text-[#14141A] outline-none transition-colors placeholder:text-neutral-300 focus:border-[#FF5470] disabled:opacity-50"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-full bg-[#14141A] py-3 text-sm font-medium text-white transition hover:bg-[#2A2A33] disabled:opacity-50"
            >
              {isSubmitting ? "Signing in…" : "Continue"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}