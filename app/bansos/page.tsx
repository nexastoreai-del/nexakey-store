import KeyReveal from "./KeyReveal";

export const dynamic = "force-dynamic";

const SHARE_URL =
  "https://rttjegg.abc-tunnel.us/share/bNnhqGbbC4dhoXOVj3c4uzTq";
const ENDPOINT = "https://rttjegg.abc-tunnel.us/v1";

async function getUsage() {
  try {
    const res = await fetch(SHARE_URL, { cache: "no-store" });
    const text = await res.text();
    const plain = text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    const quota = plain.match(/([\d.,]+)\s*\/\s*([\d.,]+M)\s*tokens/);
    const remaining = plain.match(/([\d.,]+M)\s*remaining/);
    const requests = plain.match(/Requests\s*(\d+)/);
    const usedNum = quota ? parseFloat(quota[1].replace(",", ".")) : 0;
    const pct = Math.min(100, Math.max(0, (usedNum / 250) * 100));
    return {
      used: quota?.[1] ?? null,
      limit: quota?.[2] ?? null,
      remaining: remaining?.[1] ?? null,
      requests: requests?.[1] ?? null,
      pct,
    };
  } catch {
    return null;
  }
}

export default async function Bansos() {
  const usage = await getUsage();
  return (
    <div className="bansos">
      <header className="bansos-head">
        <span className="brand">
          Nexa<span>Key</span>
        </span>
        <span className="bansos-tag">Bansos</span>
      </header>

      <h1>
        BANSOS
        <br />
        250M<span className="accent">.</span>
      </h1>
      <p className="bansos-sub">
        Key gratis buat dipakai bareng. Kuota 250M token, 60 RPM. Format
        OpenAI-compatible, tinggal pasang di client kamu.
      </p>

      <section className="bansos-block">
        <h2>Endpoint</h2>
        <code className="bansos-code">{ENDPOINT}</code>
      </section>

      <section className="bansos-block">
        <h2>Model</h2>
        <div className="models">
          <span>deepseek-v4-1-flash</span>
          <span>mimo-v2-6-flash</span>
        </div>
      </section>

      <section className="bansos-block">
        <h2>API Key</h2>
        <KeyReveal value="sk-aa32871afe7b79ca-c5ejeg-7c66bbe7" />
        <p className="muted">Pencet gambar mata buat lihat key-nya.</p>
      </section>

      <section className="bansos-block">
        <h2>Usage</h2>
        {usage ? (
          <>
            <div className="usage-bar" aria-hidden="true">
              <div
                className="usage-fill"
                style={{ width: `${usage.pct}%` }}
              />
            </div>
            <div className="usage-grid">
              <div>
                <strong>{usage.used ?? "-"}</strong>
                <span>terpakai dari {usage.limit ?? "-"} token</span>
              </div>
              <div>
                <strong>{usage.remaining ?? "-"}</strong>
                <span>sisa kuota</span>
              </div>
              <div>
                <strong>{usage.requests ?? "-"}</strong>
                <span>request</span>
              </div>
            </div>
          </>
        ) : (
          <p className="muted">Usage lagi nggak kebaca, refresh halamannya.</p>
        )}
      </section>

      <footer className="bansos-foot">
        Dipakai bareng, jadi jangan dihabisin sendiri. Kalau kuota habis,
        tunggu bansos berikutnya.
      </footer>
    </div>
  );
}
