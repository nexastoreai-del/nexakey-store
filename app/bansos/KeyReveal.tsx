"use client";
import { useState } from "react";
export default function KeyReveal({ value }: { value: string }) {
  const [show, setShow] = useState(false);
  const masked = value.slice(0, 6) + "•".repeat(24) + value.slice(-4);
  return (
    <p style={{ display: "flex", gap: "0.5rem", alignItems: "center", flexWrap: "wrap" }}>
      <code>{show ? value : masked}</code>
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Sembunyikan key" : "Tampilkan key"} title={show ? "Sembunyikan" : "Tampilkan"} style={{ background: "none", border: "1px solid currentColor", borderRadius: "6px", padding: "0.2rem 0.5rem", cursor: "pointer" }}>
        {show ? "🙈" : "👁"}
      </button>
      <button type="button" onClick={() => navigator.clipboard.writeText(value)} style={{ background: "none", border: "1px solid currentColor", borderRadius: "6px", padding: "0.2rem 0.5rem", cursor: "pointer" }}>
        Copy
      </button>
    </p>
  );
}
