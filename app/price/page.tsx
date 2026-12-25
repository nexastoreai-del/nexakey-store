import BuyPackages from "@/components/BuyPackages";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Price — NexaKey Store" };

export default async function PricePage() {
  const user = await getCurrentUser();
  return (
    <section className="page">
      <h1>Price</h1>
      <p className="muted">
        Sekali bayar per key, kuota token langsung nempel di key-nya. Semua
        paket dapat dua model dan batas 60 request per menit.
        {user
          ? ` Kamu login sebagai ${user.email}, nama key akan mengikuti akunmu.`
          : " Register atau login dulu untuk membeli."}
      </p>
      <BuyPackages loggedIn={Boolean(user)} />
    </section>
  );
}
