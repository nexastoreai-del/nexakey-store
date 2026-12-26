"use client";
import { useState } from "react";
export default function KeyReveal({ value }: { value: string }) {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);
  const masked = value.slice(0, 6) + "•".repeat(24) + value.slice(-4);
  return (
    <div className="key-row-reveal">
      <code>{show ? value : masked}</code>
      <button type="button" className="key-btn" onClick={() => setShow(!show)} aria-label={show ? "Sembunyikan key" : "Tampilkan key"} title={show ? "Sembunyikan" : "Tampilkan"}>
        {show ? "🙈" : "👁"}
      </button>
      <button type="button" className="key-btn" onClick={() => { navigator.clipboard.writeText(value); setCopied(true); setTimeout(() => setCopied(false), 1500); }}>
        {copied ? "Kesalin" : "Copy"}
      </button>
    </div>
  );
}
