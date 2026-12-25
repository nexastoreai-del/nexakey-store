import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Supabase dipakai untuk mencatat order. Kalau env-nya belum diisi,
// fungsi ini mengembalikan null dan checkout tetap jalan tanpa database
// (berguna buat tes lokal). Di production, isi kedua env ini.

let cached: SupabaseClient | null | undefined;

export function getSupabaseAdmin(): SupabaseClient | null {
  if (cached !== undefined) return cached;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    cached = null;
    return cached;
  }

  // Service role key hanya dipakai di server. Jangan pernah
  // menaruhnya di variabel NEXT_PUBLIC_.
  cached = createClient(url, serviceRoleKey, {
    auth: { persistSession: false },
  });
  return cached;
}

export type OrderRecord = {
  id: string;
  package_id: string;
  amount: number;
  status: string;
  xrouter_key_name: string | null;
  xrouter_key_id: string | null;
};

export async function saveOrder(order: OrderRecord): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return; // Tanpa DB, lewati pencatatan.

  const { error } = await supabase.from("orders").insert(order);
  if (error) {
    // Order tetap dianggap berhasil buat pembeli (key sudah dibuat),
    // tapi kegagalan catat harus kelihatan di log server.
    console.error("Gagal menyimpan order ke Supabase:", error.message);
  }
}
