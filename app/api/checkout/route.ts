import { NextResponse } from "next/server";
import { findPackage } from "@/lib/packages";
import { getCurrentUser } from "@/lib/auth";
import { fulfillPaidOrder } from "@/lib/fulfill";

export const dynamic = "force-dynamic";

// POST /api/checkout  Body: { "packageId": "50m" }
// Wajib login. MODE DUMMY: pembayaran dianggap lunas, lalu trigger
// fulfillment (simulasi webhook gateway valid) membuat key di xrouter
// dengan nama sesuai pembeli. Hanya aktif kalau PAYMENT_MODE=dummy.

export async function POST(request: Request) {
  if (process.env.PAYMENT_MODE !== "dummy") {
    return NextResponse.json(
      {
        error:
          "Checkout dummy tidak aktif. Set PAYMENT_MODE=dummy untuk mode tes, atau sambungkan payment gateway asli.",
      },
      { status: 501 }
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json(
      { error: "Login dulu sebelum membeli." },
      { status: 401 }
    );
  }

  let packageId = "";
  try {
    const body = await request.json();
    packageId = typeof body?.packageId === "string" ? body.packageId : "";
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }

  const pkg = findPackage(packageId);
  if (!pkg) {
    return NextResponse.json({ error: "Paket tidak ditemukan." }, { status: 400 });
  }

  try {
    const result = await fulfillPaidOrder({ user, pkg });
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Gagal membuat API key.";
    console.error("Checkout dummy gagal:", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
