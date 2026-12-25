"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";
import { BrandMark } from "@/components/AppShell";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Password tidak cocok");
        setBusy(false);
        return;
      }
      router.push("/");
      router.refresh();
    } catch {
      setError("Gagal menghubungi server lokal");
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen drafting-grid flex items-center justify-center p-6">
      <div className="w-full max-w-md sc-panel overflow-hidden">
        <div className="px-7 pt-7 pb-5 border-b" style={{ borderColor: "var(--border-subtle)" }}>
          <div className="flex items-center gap-2.5 mb-5">
            <BrandMark />
            <span className="font-serif text-[19px] font-medium tracking-tight relative top-[3px]">SpecCraft</span>
            <span className="sc-tag ml-auto">PRIVATE</span>
          </div>
          <h1 className="font-serif text-[26px] leading-tight font-medium tracking-tight">
            Masuk ke ruang kerja spesifikasi.
          </h1>
          <p className="text-[13.5px] mt-1.5 leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            Data proyek, snapshot arsitektur, dan kunci API tersimpan lokal di mesin ini.
          </p>
        </div>

        <form onSubmit={onSubmit} className="p-7 space-y-4">
          <div>
            <label htmlFor="sc-pass" className="sc-label">
              Password Akses
            </label>
            <div className="relative">
              <Lock
                className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--ink-muted)" }}
                strokeWidth={1.5}
              />
              <input
                id="sc-pass"
                type="password"
                autoFocus
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan APP_PASSWORD…"
                className="sc-input !pl-9"
              />
            </div>
          </div>

          {error && (
            <div
              className="px-3 py-2 rounded-ctl border text-[12.5px]"
              style={{ background: "var(--danger-soft)", borderColor: "var(--danger-ink)", color: "var(--danger-ink)" }}
              role="alert"
            >
              {error}
            </div>
          )}

          <button type="submit" disabled={busy} className="sc-btn sc-btn-primary w-full !py-2">
            {busy ? "Memeriksa…" : "Masuk Workspace"}
            {!busy && <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />}
          </button>

          <p className="font-mono text-[11px] text-center pt-1" style={{ color: "var(--ink-muted)" }}>
            Default lokal: <code>admin</code> · ubah lewat <code>.env.local</code>
          </p>
        </form>
      </div>
    </main>
  );
}
