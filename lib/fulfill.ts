import { randomBytes, randomUUID } from "crypto";
import type { ApiPackage } from "@/lib/packages";
import type { SessionUser } from "@/lib/auth";
import { createXrouterKey, BASE_URL, MODEL_LIST } from "@/lib/xrouter";
import { maskKey, recordPurchase } from "@/lib/store";

// Fulfillment order yang pembayarannya sudah valid.
// Di mode dummy, fungsi ini dipanggil langsung dari checkout sebagai
// simulasi webhook gateway. Di production, fungsi yang sama dipanggil
// dari webhook gateway asli setelah signature terverifikasi.
// Nama key di xrouter mengikuti pembeli: <username>-<paket>-<kode pendek>.

export type FulfilledOrder = {
  orderId: string;
  packageName: string;
  amount: number;
  keyName: string;
  apiKey: string;
  simulated: boolean;
  baseUrl: string;
  models: string[];
};

export async function fulfillPaidOrder(params: {
  user: SessionUser;
  pkg: ApiPackage;
}): Promise<FulfilledOrder> {
  const orderId = randomUUID();
  const shortCode = randomBytes(3).toString("hex");
  const keyName = `${params.user.username}-${params.pkg.id}-${shortCode}`;

  const created = await createXrouterKey({
    name: keyName,
    tokenLimit: params.pkg.tokenLimit,
  });

  await recordPurchase({
    orderId,
    user: params.user,
    packageId: params.pkg.id,
    packageName: params.pkg.name,
    amount: params.pkg.amount,
    keyName: created.name,
    keyId: created.id || null,
    maskedKey: maskKey(created.key),
    simulated: created.simulated,
  });

  return {
    orderId,
    packageName: params.pkg.name,
    amount: params.pkg.amount,
    keyName: created.name,
    apiKey: created.key,
    simulated: created.simulated,
    baseUrl: BASE_URL,
    models: MODEL_LIST,
  };
}
