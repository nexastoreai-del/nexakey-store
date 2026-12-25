import { createHash, randomBytes, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

// Auth dua mode:
// 1. Supabase Auth (email + password) kalau env Supabase terisi.
//    Token sesi disimpan di cookie httpOnly, tidak pernah ke JavaScript browser.
// 2. Auth dummy lokal untuk preview: aktif hanya kalau PAYMENT_MODE=dummy
//    DAN env Supabase kosong. User + sesi disimpan in-memory di server
//    (hilang saat server restart), password disimpan sebagai hash bersalt.
//    Mode ini hanya untuk mencoba alur, jangan dipakai production.

export type SessionUser = {
  id: string;
  email: string;
  username: string;
};

const SESSION_COOKIE = "nexa_session";
const ACCESS_COOKIE = "nexa_sb_access";
const REFRESH_COOKIE = "nexa_sb_refresh";

export function supabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function dummyAuthActive(): boolean {
  return process.env.PAYMENT_MODE === "dummy" && !supabaseConfigured();
}

export function usernameFromEmail(email: string): string {
  const raw = email.split("@")[0] || "user";
  const clean = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  return clean || "user";
}

function supabaseAuthClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

// ---------- Auth dummy in-memory (preview saja) ----------

type DummyUser = { id: string; email: string; salt: string; hash: string };

type DummyStore = {
  users: Map<string, DummyUser>;
  sessions: Map<string, string>; // token -> userId
};

const globalStore = globalThis as unknown as { __nexaDummy?: DummyStore };

function dummyStore(): DummyStore {
  if (!globalStore.__nexaDummy) {
    globalStore.__nexaDummy = { users: new Map(), sessions: new Map() };
  }
  return globalStore.__nexaDummy;
}

function hashPassword(password: string, salt: string): string {
  return createHash("sha256").update(`${salt}:${password}`).digest("hex");
}

function verifyPassword(user: DummyUser, password: string): boolean {
  const a = Buffer.from(hashPassword(password, user.salt));
  const b = Buffer.from(user.hash);
  return a.length === b.length && timingSafeEqual(a, b);
}

// ---------- Cookie sesi ----------

async function setSessionCookies(values: Record<string, string>) {
  const jar = await cookies();
  for (const [name, value] of Object.entries(values)) {
    jar.set(name, value, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === "production" && process.env.VERCEL === "1",
    });
  }
}

async function clearSessionCookies() {
  const jar = await cookies();
  for (const name of [SESSION_COOKIE, ACCESS_COOKIE, REFRESH_COOKIE]) {
    jar.delete(name);
  }
}

// ---------- API auth ----------

export async function registerUser(
  email: string,
  password: string
): Promise<SessionUser> {
  const cleanEmail = email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) {
    throw new Error("Format email tidak valid.");
  }
  if (password.length < 6) {
    throw new Error("Password minimal 6 karakter.");
  }

  if (dummyAuthActive()) {
    const store = dummyStore();
    if (store.users.has(cleanEmail)) {
      throw new Error("Email ini sudah terdaftar. Silakan login.");
    }
    const salt = randomBytes(16).toString("hex");
    const user: DummyUser = {
      id: `dummy-${randomBytes(8).toString("hex")}`,
      email: cleanEmail,
      salt,
      hash: hashPassword(password, salt),
    };
    store.users.set(cleanEmail, user);
    const token = randomBytes(32).toString("hex");
    store.sessions.set(token, user.id);
    await setSessionCookies({ [SESSION_COOKIE]: token });
    return { id: user.id, email: cleanEmail, username: usernameFromEmail(cleanEmail) };
  }

  if (!supabaseConfigured()) {
    throw new Error(
      "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY, atau set PAYMENT_MODE=dummy untuk preview lokal."
    );
  }

  const supabase = supabaseAuthClient();
  const { data, error } = await supabase.auth.signUp({
    email: cleanEmail,
    password,
  });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error("Registrasi gagal, coba lagi.");
  if (data.session) {
    await setSessionCookies({
      [ACCESS_COOKIE]: data.session.access_token,
      [REFRESH_COOKIE]: data.session.refresh_token,
    });
  }
  // Kalau konfirmasi email aktif di Supabase, session bisa kosong:
  // user harus klik link di email dulu sebelum bisa login.
  return {
    id: data.user.id,
    email: cleanEmail,
    username: usernameFromEmail(cleanEmail),
  };
}

export async function loginUser(
  email: string,
  password: string
): Promise<SessionUser> {
  const cleanEmail = email.trim().toLowerCase();

  if (dummyAuthActive()) {
    const store = dummyStore();
    const user = store.users.get(cleanEmail);
    if (!user || !verifyPassword(user, password)) {
      throw new Error("Email atau password salah.");
    }
    const token = randomBytes(32).toString("hex");
    store.sessions.set(token, user.id);
    await setSessionCookies({ [SESSION_COOKIE]: token });
    return { id: user.id, email: cleanEmail, username: usernameFromEmail(cleanEmail) };
  }

  if (!supabaseConfigured()) {
    throw new Error(
      "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY, atau set PAYMENT_MODE=dummy untuk preview lokal."
    );
  }

  const supabase = supabaseAuthClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: cleanEmail,
    password,
  });
  if (error || !data.user || !data.session) {
    throw new Error("Email atau password salah.");
  }
  await setSessionCookies({
    [ACCESS_COOKIE]: data.session.access_token,
    [REFRESH_COOKIE]: data.session.refresh_token,
  });
  return {
    id: data.user.id,
    email: cleanEmail,
    username: usernameFromEmail(cleanEmail),
  };
}

export async function logoutUser(): Promise<void> {
  if (dummyAuthActive()) {
    const jar = await cookies();
    const token = jar.get(SESSION_COOKIE)?.value;
    if (token) dummyStore().sessions.delete(token);
  }
  await clearSessionCookies();
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const jar = await cookies();

  if (dummyAuthActive()) {
    const token = jar.get(SESSION_COOKIE)?.value;
    if (!token) return null;
    const userId = dummyStore().sessions.get(token);
    if (!userId) return null;
    for (const user of dummyStore().users.values()) {
      if (user.id === userId) {
        return {
          id: user.id,
          email: user.email,
          username: usernameFromEmail(user.email),
        };
      }
    }
    return null;
  }

  if (!supabaseConfigured()) return null;
  const accessToken = jar.get(ACCESS_COOKIE)?.value;
  if (!accessToken) return null;
  const supabase = supabaseAuthClient();
  const { data, error } = await supabase.auth.getUser(accessToken);
  if (error || !data.user || !data.user.email) return null;
  return {
    id: data.user.id,
    email: data.user.email,
    username: usernameFromEmail(data.user.email),
  };
}
