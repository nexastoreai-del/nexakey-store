"use client";

import { useState } from "react";
import Link from "next/link";
import { PACKAGES, formatRupiah } from "@/lib/packages";

type CheckoutResult = {
  orderId: string;
  packageName: string;
  amount: number;
  keyName: string;
  apiKey: string;
  simulated: boolean;
  baseUrl: string;
  models: string[];
};

export default function BuyPackages({ loggedIn }: { loggedIn: boolean }) {
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [result, setResult] = useState<CheckoutResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function buy(packageId: string) {
    setLoadingId(packageId);
    setError(null);
    setResult(null);
    setCopied(false);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          (data && typeof data.error === "string" && data.error) ||
            "Checkout gagal, coba lagi."
        );
      }
      setResult(data as CheckoutResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout gagal, coba lagi.");
    } finally {
      setLoadingId(null);
    }
  }

  async function copyKey() {
    if (!result) return;
    const text = [
      `Base URL: ${result.baseUrl}`,
      `API Key: ${result.apiKey}`,
      ...result.models.map((m) => `Model: ${m}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      {error && <div className="error">{error}</div>}

      {result && (
        <div className="result">
          <h2>Pembayaran diterima. Ini API key kamu.</h2>
          {result.simulated && (
            <p className="sim-tag">
              Key simulasi dummy — master key xrouter belum diisi, key ini
              belum bisa dipakai. Begitu env diisi, key asli yang dibuat.
            </p>
          )}
          <p>
            Paket {result.packageName} seharga {formatRupiah(result.amount)}.
            Nama key di xrouter: <code>{result.keyName}</code>. Simpan key ini
            baik-baik, nilai lengkapnya hanya tampil sekali. Daftar key kamu
            ada di halaman <Link href="/dashboard">Akun</Link>.
          </p>
          <div className="keybox">
            {`Base URL: ${result.baseUrl}\nAPI Key: ${result.apiKey}\n${result.models
              .map((m) => `Model: ${m}`)
              .join("\n")}`}
          </div>
          <button className="copy" onClick={copyKey}>
            {copied ? "Sudah tersalin" : "Salin"}
          </button>
        </div>
      )}

      <div className="grid">
        {PACKAGES.map((pkg) => (
          <div className="card" key={pkg.id}>
            <div className="name">{pkg.name}</div>
            <div className="price">
              {formatRupiah(pkg.amount)} <small>/ key</small>
            </div>
            <p className="note">{pkg.note}</p>
            <ul className="spec">
              <li>Kuota {pkg.tokenLimit.toLocaleString("id-ID")} token</li>
              <li>2 model: DeepSeek V4.1 Flash, MiMo V2.6 Flash</li>
              <li>60 request per menit</li>
            </ul>
            {loggedIn ? (
              <button
                className="buy"
                onClick={() => buy(pkg.id)}
                disabled={loadingId !== null}
              >
                {loadingId === pkg.id ? "Memproses…" : "Bayar (dummy) →"}
              </button>
            ) : (
              <Link href="/register" className="buy buy-link">
                Register untuk beli →
              </Link>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
