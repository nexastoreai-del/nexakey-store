import { getSupabaseAdmin } from "@/lib/supabase";
import { dummyAuthActive, type SessionUser } from "@/lib/auth";

// Pencatatan order + key milik user.
// - Mode Supabase: tabel orders dan user_keys (lihat supabase/schema.sql),
//   ditulis server pakai service role key.
// - Mode dummy preview: in-memory, hilang saat server restart.
// Nilai API key lengkap tidak disimpan; yang disimpan hanya nama key,
// id di xrouter, dan versi masked untuk ditampilkan di dashboard.

export type UserKeyRecord = {
  id: string;
  userId: string;
  packageId: string;
  packageName: string;
  amount: number;
  keyName: string;
  keyId: string | null;
  maskedKey: string;
  simulated: boolean;
  createdAt: string;
};

const globalStore = globalThis as unknown as {
  __nexaKeys?: UserKeyRecord[];
};

function memoryKeys(): UserKeyRecord[] {
  if (!globalStore.__nexaKeys) globalStore.__nexaKeys = [];
  return globalStore.__nexaKeys;
}

export function maskKey(key: string): string {
  if (key.length <= 12) return "sk-••••";
  return `${key.slice(0, 8)}••••${key.slice(-4)}`;
}

export async function recordPurchase(params: {
  orderId: string;
  user: SessionUser;
  packageId: string;
  packageName: string;
  amount: number;
  keyName: string;
  keyId: string | null;
  maskedKey: string;
  simulated: boolean;
}): Promise<UserKeyRecord> {
  const record: UserKeyRecord = {
    id: params.orderId,
    userId: params.user.id,
    packageId: params.packageId,
    packageName: params.packageName,
    amount: params.amount,
    keyName: params.keyName,
    keyId: params.keyId,
    maskedKey: params.maskedKey,
    simulated: params.simulated,
    createdAt: new Date().toISOString(),
  };

  if (dummyAuthActive()) {
    memoryKeys().unshift(record);
    return record;
  }

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error: orderError } = await supabase.from("orders").insert({
      id: params.orderId,
      user_id: params.user.id,
      package_id: params.packageId,
      amount: params.amount,
      status: params.simulated ? "paid_dummy" : "paid",
      xrouter_key_name: params.keyName,
      xrouter_key_id: params.keyId,
    });
    if (orderError) {
      console.error("Gagal menyimpan order:", orderError.message);
    }
    const { error: keyError } = await supabase.from("user_keys").insert({
      user_id: params.user.id,
      order_id: params.orderId,
      package_id: params.packageId,
      key_name: params.keyName,
      xrouter_key_id: params.keyId,
      masked_key: params.maskedKey,
    });
    if (keyError) {
      console.error("Gagal menyimpan user_keys:", keyError.message);
    }
  }

  return record;
}

export async function listUserKeys(
  user: SessionUser
): Promise<UserKeyRecord[]> {
  if (dummyAuthActive()) {
    return memoryKeys().filter((k) => k.userId === user.id);
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("user_keys")
    .select(
      "id, user_id, package_id, key_name, xrouter_key_id, masked_key, created_at, orders(amount)"
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error || !data) {
    if (error) console.error("Gagal membaca user_keys:", error.message);
    return [];
  }

  return data.map((row: Record<string, unknown>) => ({
    id: String(row.id),
    userId: String(row.user_id),
    packageId: String(row.package_id),
    packageName: String(row.package_id),
    amount:
      row.orders && typeof row.orders === "object"
        ? Number((row.orders as { amount?: number }).amount ?? 0)
        : 0,
    keyName: String(row.key_name),
    keyId: row.xrouter_key_id ? String(row.xrouter_key_id) : null,
    maskedKey: String(row.masked_key ?? "sk-••••"),
    simulated: false,
    createdAt: String(row.created_at),
  }));
}
