import { randomBytes } from "crypto";

// Membuat API key di xrouter.
// Endpoint: POST {XROUTER_BASE_URL}/api/keys
// Auth: header Authorization: Bearer {XROUTER_MASTER_KEY}
// Master key adalah API key xrouter berizin manageApiKeys, hanya di server.
//
// Kalau XROUTER_MASTER_KEY kosong (preview dummy), key disimulasikan
// supaya alur toko bisa dicek end-to-end. Begitu env diisi, kode yang
// sama membuat key asli. Hasil simulasi ditandai simulated: true dan
// UI wajib menampilkannya sebagai key dummy.

export const ALLOWED_MODELS = "deepseek-v4-1-flash,mimo-v2-6-flash";
export const MODEL_LIST = ["deepseek-v4-1-flash", "mimo-v2-6-flash"];
export const BASE_URL = "https://rttjegg.abc-tunnel.us/v1";
export const RPM_LIMIT = 60;

export type CreatedKey = {
  key: string;
  id: string;
  name: string;
  simulated: boolean;
};

export async function createXrouterKey(params: {
  name: string;
  tokenLimit: number;
}): Promise<CreatedKey> {
  const baseUrl = process.env.XROUTER_BASE_URL;
  const masterKey = process.env.XROUTER_MASTER_KEY;

  if (!baseUrl || !masterKey) {
    if (process.env.PAYMENT_MODE === "dummy") {
      return {
        key: `sk-dummy-${randomBytes(16).toString("hex")}`,
        id: "",
        name: params.name,
        simulated: true,
      };
    }
    throw new Error(
      "XROUTER_BASE_URL dan XROUTER_MASTER_KEY belum diisi di environment variable."
    );
  }

  const res = await fetch(`${baseUrl.replace(/\/$/, "")}/api/keys`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${masterKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: params.name,
      tokenLimit: params.tokenLimit,
      rpmLimit: RPM_LIMIT,
      allowedModels: ALLOWED_MODELS,
    }),
    cache: "no-store",
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const message =
      (data && typeof data.error === "string" && data.error) ||
      `xrouter menolak request (HTTP ${res.status}).`;
    throw new Error(message);
  }

  if (!data || typeof data.key !== "string") {
    throw new Error("Respons xrouter tidak berisi API key.");
  }

  return {
    key: data.key,
    id: String(data.id ?? ""),
    name: String(data.name ?? params.name),
    simulated: false,
  };
}
