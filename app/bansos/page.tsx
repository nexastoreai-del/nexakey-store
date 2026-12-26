import KeyReveal from "./KeyReveal";

export const dynamic = "force-dynamic";

const SHARE_URL =
  "https://rttjegg.abc-tunnel.us/share/1hHv2c2H6yP9NwGfD4kLmQzX";
const ENDPOINT = "https://rttjegg.abc-tunnel.us/v1";

async function getUsage() {
  try {
    const res = await fetch(SHARE_URL, { cache: "no-store" });
    const text = await res.text();
    const plain = text
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ");
    const quota = plain.match(/([\d.,]+)\s*\/\s*([\d.,]+M)\s*tokens/);
    const remaining = plain.match(/([\d.,]+M)\s*remaining/);
    const requests = plain.match(/Requests,?\s*(\d+)/);
    return {
      used: quota?.[1] ?? null,
      limit: quota?.[2] ?? null,
      remaining: remaining?.[1] ?? null,
      requests: requests?.[1] ?? null,
    };
  } catch {
    return null;
  }
}

export default async function Bansos() {
  const usage = await getUsage();
  return (
    <div className="hero">
      <h1>BANSOS 250M</h1>
      <p>Key gratis buat dipakai bareng. Kuota 250M token, RPM 60.</p>

      <h2>Endpoint</h2>
      <p>
        <code>{ENDPOINT}</code>
      </p>

      <h2>Model</h2>
      <div className="models">
        <span>deepseek-v4-1-flash</span>
        <span>mimo-v2-6-flash</span>
      </div>

      <h2>API Key</h2>
      <KeyReveal value="sk-aa32871afe7b79ca-c5ejeg-7c66bbe7" />
      <p>
        Pencet gambar mata buat lihat key-nya. Cek usage langsung di{" "}
        <a href={SHARE_URL}>halaman usage</a>.
      </p>

      <h2>Usage</h2>
      {usage ? (
        <ul>
          <li>
            Terpakai: {usage.used ?? "-"} / {usage.limit ?? "-"} token
          </li>
          <li>Sisa: {usage.remaining ?? "-"}</li>
          <li>Request: {usage.requests ?? "-"}</li>
        </ul>
      ) : (
        <p>
          Usage lagi nggak kebaca, cek langsung di{" "}
          <a href={SHARE_URL}>halaman usage</a>.
        </p>
      )}
    </div>
  );
}
