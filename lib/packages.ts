// Paket yang dijual. Harga di bawah ini masih contoh, ubah sesukamu di file ini.
// tokenLimit = kuota token API key yang dibuat di xrouter.
// amount = harga dalam rupiah (angka bulat, tanpa titik).

export type ApiPackage = {
  id: string;
  name: string;
  tokenLimit: number;
  amount: number;
  note: string;
};

export const PACKAGES: ApiPackage[] = [
  {
    id: "10m",
    name: "10M token",
    tokenLimit: 10_000_000,
    amount: 10_000,
    note: "Buat coba-coba dulu.",
  },
  {
    id: "50m",
    name: "50M token",
    tokenLimit: 50_000_000,
    amount: 40_000,
    note: "Paling masuk akal buat pemakaian harian.",
  },
  {
    id: "100m",
    name: "100M token",
    tokenLimit: 100_000_000,
    amount: 70_000,
    note: "Buat yang request-nya banyak.",
  },
];

export function findPackage(id: string): ApiPackage | undefined {
  return PACKAGES.find((p) => p.id === id);
}

export function formatRupiah(amount: number): string {
  return "Rp" + amount.toLocaleString("id-ID");
}
