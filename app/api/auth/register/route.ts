import { NextResponse } from "next/server";
import { registerUser, dummyAuthActive } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let email = "";
  let password = "";
  try {
    const body = await request.json();
    email = typeof body?.email === "string" ? body.email : "";
    password = typeof body?.password === "string" ? body.password : "";
  } catch {
    return NextResponse.json({ error: "Body tidak valid." }, { status: 400 });
  }
  try {
    const user = await registerUser(email, password);
    return NextResponse.json({
      email: user.email,
      username: user.username,
      dummy: dummyAuthActive(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Registrasi gagal.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
