export const WA_LINK =
  "https://wa.me/6285591402079?text=Halo%20mimin%20Nero%2C%20saya%20ingin%20tanya-tanya%20nih";

/** Banner GO-TBK dan Free Tryout #1 tampil sampai 1 Januari 2027 (WIB). */
export const promoOpen = () =>
  Date.now() < new Date("2027-01-02T00:00:00+07:00").getTime();

export const ALUMNI = [
  ["yasmin", "Yasmin", "UNPAD"],
  ["Djordan", "Djordan", "UNS"],
  ["Zulfa2", "Zulfa", "UPI"],
  ["Firyal2", "Firyal", "UNBRAW"],
] as const;
