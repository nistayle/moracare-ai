export interface Customer {
  id: string;
  name: string;
  customerId: string;
  address: string;
  packageName: string;
  serviceStatus: "Aktif" | "Gangguan" | "Pemeliharaan";
}
