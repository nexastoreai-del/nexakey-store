import Link from "next/link";

export const metadata = { title: "Models — NexaKey Store" };

const MODELS = [
  {
    id: "deepseek-v4-1-flash",
    name: "DeepSeek V4.1 Flash",
    context: "1.000.000 token",
    maxOutput: "128.000 token",
    caps: ["Vision", "Tools", "Reasoning"],
    note: "Cepat dan tajam buat coding dan reasoning. Context sejuta token, enak buat repo besar.",
  },
  {
    id: "mimo-v2-6-flash",
    name: "MiMo V2.6 Flash",
    context: "1.048.576 token",
    maxOutput: "131.072 token",
    caps: ["Vision", "Audio input", "Video input", "Tools", "Reasoning"],
    note: "Multimodal: bisa baca gambar, audio, dan video. Cocok buat tugas yang campur media.",
  },
];

export default function ModelsPage() {
  return (
    <section className="page">
      <h1>Models</h1>
      <p className="muted">
        Setiap API key bisa memakai dua model ini. Base URL-nya sama:{" "}
        <code>https://rttjegg.abc-tunnel.us/v1</code> (OpenAI-compatible).
      </p>
      <div className="model-list">
        {MODELS.map((m) => (
          <article className="model-card" key={m.id}>
            <h2>{m.name}</h2>
            <div className="mono model-id">{m.id}</div>
            <p>{m.note}</p>
            <table className="spec-table">
              <tbody>
                <tr>
                  <th>Context window</th>
                  <td>{m.context}</td>
                </tr>
                <tr>
                  <th>Max output</th>
                  <td>{m.maxOutput}</td>
                </tr>
                <tr>
                  <th>Kemampuan</th>
                  <td>{m.caps.join(", ")}</td>
                </tr>
              </tbody>
            </table>
          </article>
        ))}
      </div>
      <p>
        <Link href="/price">Lihat harga paket →</Link>
      </p>
    </section>
  );
}
