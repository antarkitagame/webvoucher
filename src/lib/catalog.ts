export type Variant = "weekday" | "weekend";

export type Room = {
  slug: string;
  name: string;
  tagline: string;
  entertainment: string[];
  facilities: string[];
  capacity: number;
  price: Record<Variant, number>;
  image: string;
  smokingOption?: boolean;
};

export const ROOMS: Room[] = [
  {
    slug: "vip-room-a",
    name: "VIP Room A",
    tagline: "Nintendo & Netflix untuk nongkrong santai",
    entertainment: ["Nintendo", "Netflix"],
    facilities: ["Private Room", "TV 55 Inch khusus gamer (4K 100 Hz)", "Small Table"],
    capacity: 5,
    price: { weekday: 50000, weekend: 70000 },
    image: "/images/vip-a-new.webp",
  },
  {
    slug: "vip-room-b",
    name: "VIP Room B",
    tagline: "PS5 & Netflix, tersedia smoking / non-smoking",
    entertainment: ["PS5", "Netflix"],
    facilities: ["Private Room", "TV 55 Inch khusus gamer (4K 100 Hz)", "PlayStation Network", "Small Table"],
    capacity: 5,
    price: { weekday: 60000, weekend: 80000 },
    image: "/images/vip-b-new.webp",
    smokingOption: true,
  },
  {
    slug: "v-vip-room",
    name: "V-VIP Room",
    tagline: "PS5, Nintendo, Netflix & Disney Plus dalam satu ruangan",
    entertainment: ["PS5", "Nintendo", "Netflix", "Disney Plus"],
    facilities: [
      "Private Room",
      "TV 68 Inch khusus gamer (4K 100 Hz)",
      "PlayStation Network",
      "Dock Nintendo",
      "Double Table",
      "Sofa Bed",
    ],
    capacity: 6,
    price: { weekday: 100000, weekend: 140000 },
    image: "/images/vvip-new.webp",
  },
  {
    slug: "suite-a-room",
    name: "Suite A Room",
    tagline: "Nintendo, streaming & karaoke dengan home theater",
    entertainment: ["Nintendo", "Netflix", "Disney Plus", "Karaoke"],
    facilities: [
      "Private Room",
      "TV 75 Inch khusus gamer (4K 100 Hz)",
      "Double Table",
      "Sofa Cinema",
      "Home Theater",
    ],
    capacity: 8,
    price: { weekday: 160000, weekend: 200000 },
    image: "/images/suite-a-new.webp",
  },
  {
    slug: "suite-b-room",
    name: "Suite B Room",
    tagline: "PS5, Nintendo & karaoke untuk rombongan besar",
    entertainment: ["PS5", "Nintendo", "Netflix", "Karaoke"],
    facilities: [
      "Private Room",
      "TV 75 Inch khusus gamer (4K 100 Hz)",
      "PlayStation Network",
      "Double Table",
      "Sofa Cinema",
      "Home Theater",
    ],
    capacity: 10,
    price: { weekday: 160000, weekend: 200000 },
    image: "/images/suite-b-new.webp",
    smokingOption: true,
  },
  {
    slug: "private-leisure-space",
    name: "Private Leisure Space",
    tagline: "Play, watch, sing, board game & more",
    entertainment: ["Nintendo", "Mini Karaoke", "Board Game", "Gitar"],
    facilities: ["Smart TV 65 Inch", "Nintendo", "Mini Karaoke", "Board Game", "Gitar"],
    capacity: 7,
    price: { weekday: 100000, weekend: 140000 },
    image: "/images/leisure-space.webp",
  },
];

export const EXTRAS = [
  { title: "Extra stick PS5 & Joy-Con", text: "Tambahan stick PS5 dan Joy-Con Nintendo, hingga 4." },
  { title: "Free 15 menit", text: "Bonus 15 menit bermain." },
  { title: "Board game seru", text: "Berbagai macam board game untuk main bareng." },
  { title: "Membership", text: "Program membership untuk pelanggan setia." },
  { title: "HDMI & LAN", text: "Koneksi HDMI dan LAN untuk perangkat pribadi." },
];

export const VARIANT_LABEL: Record<Variant, string> = {
  weekday: "Weekday",
  weekend: "Weekend & Tanggal Merah",
};

export const VARIANT_HINT: Record<Variant, string> = {
  weekday: "Berlaku Senin–Jumat (bukan tanggal merah)",
  weekend: "Berlaku setiap hari, termasuk Sabtu, Minggu & tanggal merah",
};

export const RULES = {
  durationHours: 2,
  verifyMinutes: 20,
  voucherValidDays: 30,
  unpaidExpiryHours: 24,
  maxQty: 10,
};

export const BANK = {
  bank: "BCA",
  accountNumber: "8162132368",
  accountNumberDisplay: "816 213 2368",
  accountName: "Septian Taufan Widayanto",
};

export function getRoom(slug: string) {
  return ROOMS.find((r) => r.slug === slug);
}

/** Admin WhatsApp: customers confirm room availability here before using a ticket. */
export const ADMIN_WA = {
  number: "628811456777",
  display: "+62 881-1456-777",
  url: "https://api.whatsapp.com/send/?phone=%2B628811456777&text&type=phone_number&app_absent=0",
};
