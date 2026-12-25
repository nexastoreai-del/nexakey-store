import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listUserKeys } from "@/lib/store";
import { formatRupiah } from "@/lib/packages";

export const dynamic = "force-dynamic";
export const metadata = { title: "Akun — NexaKey Store" };

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const keys = await listUserKeys(user);

  return (
    <section className="page">
      <h1>Akun kamu</h1>
      <p className="muted">
        Login sebagai {user.email}. Base URL:{" "}
        <code>https://rttjegg.abc-tunnel.us/v1</code>
      </p>

      <h2 className="section-title">API key kamu</h2>
      {keys.length === 0 ? (
        <p>
          Belum ada key. <Link href="/price">Beli paket pertama →</Link>
        </p>
      ) : (
        <div className="key-list">
          {keys.map((k) => (
            <article className="key-row" key={k.id}>
              <div>
                <div className="mono key-name">{k.keyName}</div>
                <div className="muted">
                  Paket {k.packageName}
                  {k.amount > 0 && <> · {formatRupiah(k.amount)}</>} ·{" "}
                  {new Date(k.createdAt).toLocaleString("id-ID", {
                    timeZone: "Asia/Jakarta",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}{" "}
                  WIB
                  {k.simulated && <> · key simulasi dummy</>}
                </div>
              </div>
              <div className="mono masked">{k.maskedKey}</div>
            </article>
          ))}
        </div>
      )}
      <p className="muted">
        Nilai key lengkap hanya tampil sekali saat pembelian. Di halaman ini
        yang ditampilkan versi masked-nya.
      </p>
      <p>
        <Link href="/price">Beli key lagi →</Link>
      </p>
    </section>
  );
}
