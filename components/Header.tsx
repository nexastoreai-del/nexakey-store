import Link from "next/link";
import { getCurrentUser, dummyAuthActive } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function Header() {
  const user = await getCurrentUser();
  const dummy = process.env.PAYMENT_MODE === "dummy";

  return (
    <header className="site">
      <div className="wrap header-inner">
        <Link href="/" className="brand">
          Nexa<span>Key</span> Store
        </Link>
        <nav className="main-nav" aria-label="Utama">
          <Link href="/models">Models</Link>
          <Link href="/uptime">Uptime</Link>
          <Link href="/price">Price</Link>
          {user ? (
            <>
              <Link href="/dashboard">Akun</Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login">Login</Link>
              <Link href="/register" className="nav-cta">
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
      {dummy && (
        <div className="wrap">
          <div className="dummy-tag">
            Mode dummy — pembayaran simulasi
            {dummyAuthActive() ? " · akun dummy lokal" : ""}
          </div>
        </div>
      )}
    </header>
  );
}
