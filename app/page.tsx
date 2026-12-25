import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await getCurrentUser();
  return (
    <>
      <div className="hero">
        <h1>API key, langsung jadi.</h1>
        <p>
          Register, pilih paket, bayar, API key langsung dibuat atas namamu
          dan bisa dipakai saat itu juga. Base URL-nya{" "}
          <code>https://rttjegg.abc-tunnel.us/v1</code>, formatnya
          OpenAI-compatible, jadi tinggal pasang di client yang sudah kamu
          pakai.
        </p>
        <div className="models">
          <span>deepseek-v4-1-flash</span>
          <span>mimo-v2-6-flash</span>
        </div>
        <div className="hero-cta">
          {user ? (
            <Link href="/price" className="buy buy-link">
              Lihat paket →
            </Link>
          ) : (
            <>
              <Link href="/register" className="buy buy-link">
                Register →
              </Link>
              <Link href="/price" className="copy copy-link">
                Lihat harga
              </Link>
            </>
          )}
        </div>
      </div>

      <section className="steps">
        <h2>Cara beli</h2>
        <ol>
          <li>
            <strong>Register.</strong> Buat akun pakai email, tidak sampai
            semenit.
          </li>
          <li>
            <strong>Pilih paket.</strong> Kuota token sesuai kebutuhan, harga
            sekali bayar per key.
          </li>
          <li>
            <strong>Bayar.</strong> Begitu pembayaran valid, key langsung
            dibuat di gateway dengan nama sesuai akunmu.
          </li>
          <li>
            <strong>Pakai.</strong> Pasang base URL dan key di client kamu,
            pilih salah satu dari dua model.
          </li>
        </ol>
      </section>
    </>
  );
}
