export const dynamic = "force-dynamic";
export const metadata = { title: "Uptime — NexaKey Store" };

// Cek gateway server-side tanpa key: endpoint /v1/models membalas 401
// kalau gateway hidup tapi request tidak berautentikasi. 401 = online.
// Tidak ada secret yang dipakai atau ditampilkan di halaman ini.

async function checkGateway(): Promise<{
  online: boolean;
  status: number | null;
  latencyMs: number | null;
  checkedAt: string;
}> {
  const checkedAt = new Date().toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "full",
    timeStyle: "medium",
  });
  const start = Date.now();
  try {
    const res = await fetch("https://rttjegg.abc-tunnel.us/v1/models", {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    return {
      online: res.status === 401 || res.ok,
      status: res.status,
      latencyMs: Date.now() - start,
      checkedAt,
    };
  } catch {
    return { online: false, status: null, latencyMs: null, checkedAt };
  }
}

export default async function UptimePage() {
  const result = await checkGateway();
  return (
    <section className="page">
      <h1>Uptime</h1>
      <p className="muted">
        Status gateway API saat halaman ini dibuka. Muat ulang halaman untuk
        cek lagi.
      </p>
      <div className="status-box">
        <div className={result.online ? "status-dot on" : "status-dot off"} />
        <div>
          <div className="status-text">
            {result.online ? "Online" : "Offline / tidak terjangkau"}
          </div>
          <div className="muted">
            Gateway <code>rttjegg.abc-tunnel.us</code>
            {result.status !== null && <> · HTTP {result.status}</>}
            {result.latencyMs !== null && <> · {result.latencyMs} ms</>}
          </div>
          <div className="muted">Dicek {result.checkedAt} WIB</div>
        </div>
      </div>
      <p className="muted">
        Catatan: status ini hanya memastikan gateway menjawab. Model di
        belakangnya bisa saja sedang antre saat trafik ramai.
      </p>
    </section>
  );
}
