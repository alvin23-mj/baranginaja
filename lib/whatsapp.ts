import { formatRupiah } from "@/lib/pricing";
import type { ShippingOption } from "@/lib/types/database";

export const ADMIN_WHATSAPP_NUMBER = "085730221385";

export function normalizeIndonesianPhoneForWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/[^0-9]/g, "");
  if (digits.startsWith("62")) return digits;
  if (digits.startsWith("0")) return `62${digits.slice(1)}`;
  return `62${digits}`;
}

const OPSI_PENGIRIMAN_LABEL: Record<ShippingOption, string> = {
  cod: "COD / Ambil Sendiri",
  kurir: "Kurir Platform",
};

export function buildOrderWhatsAppLink({
  namaBarang,
  productId,
  namaPenjual,
  opsiPengiriman,
  totalHarga,
  orderId,
}: {
  sellerPhone?: string | null;
  namaBarang: string;
  productId: string;
  namaPenjual: string;
  opsiPengiriman: ShippingOption;
  totalHarga: number;
  orderId: string;
}): string {
  const message = [
    `Halo Admin BaranginAja, saya mau konfirmasi pesanan:`,
    "",
    `Barang: ${namaBarang} (ID: ${productId})`,
    `Penjual: ${namaPenjual}`,
    `Opsi pengiriman: ${OPSI_PENGIRIMAN_LABEL[opsiPengiriman]}`,
    `Total: ${formatRupiah(totalHarga)}`,
    `ID Pesanan: ${orderId}`,
    "",
    "Mohon konfirmasi ya, terima kasih.",
  ].join("\n");

  const adminPhone = normalizeIndonesianPhoneForWhatsApp(ADMIN_WHATSAPP_NUMBER);
  return `https://wa.me/${adminPhone}?text=${encodeURIComponent(message)}`;
}

export function buildAdminToBuyerWhatsAppLink({
  buyerPhone,
  buyerName,
  namaBarang,
  orderId,
}: {
  buyerPhone: string;
  buyerName?: string | null;
  namaBarang?: string | null;
  orderId: string;
}): string {
  const itemText = namaBarang ? ` untuk barang "${namaBarang}"` : "";
  const message = `Halo ${buyerName || "Kak"}, mengenai pesanan #${orderId.slice(0, 8)}${itemText} di BaranginAja:`;
  const phone = normalizeIndonesianPhoneForWhatsApp(buyerPhone);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
