// Materi 90 hari. Satu-satunya sumber isi pembelajaran: tasks(hari).
export type Link = { k: "yt" | "gg" | "ai"; q: string };
export type Task = { t: string; m: number; s: string[]; c: Link[] };

const yt = (q: string): Link => ({ k: "yt", q });
const gg = (q: string): Link => ({ k: "gg", q });
const ai = (q: string): Link => ({ k: "ai", q });
const goal = (x: string) => "🎯 Selesai kalau: " + x;

const KANA = [
  "Hiragana あいうえお", "Hiragana かきくけこ", "Hiragana さしすせそ", "Hiragana たちつてと",
  "Hiragana なにぬねの", "Ulang hiragana あ sampai の", "Hiragana はひふへほ", "Hiragana まみむめも",
  "Hiragana やゆよ らりるれろ", "Hiragana わをん + ulang semua", "Hiragana dakuten が ざ だ ば ぱ",
  "Hiragana gabungan きゃ しゃ ちゃ", "Hiragana っ kecil dan vokal panjang", "Tes hiragana",
  "Katakana ア sampai ソ", "Katakana タ sampai ホ", "Katakana マ sampai ン",
  "Katakana dakuten ガ ザ ダ バ パ", "Katakana ャ ュ ョ ッ dan ー", "Ulang + baca campuran", "Tes katakana",
];
const MIX: [string, string][] = [ // hari 22-30
  ["lirik lagu", "アニメ 主題歌 歌詞"], ["nama karakter anime", "アニメ キャラクター 名前 一覧"],
  ["menu makanan", "日本 レストラン メニュー"], ["papan dan rambu", "日本 看板 写真"],
  ["kata serapan", "カタカナ 外来語 一覧"], ["lirik lagu lain", "人気曲 歌詞"],
  ["judul anime", "アニメ タイトル 一覧"], ["cerita pendek", "ひらがな 短い お話"],
  ["campuran (catat waktumu)", "ひらがな カタカナ 読み練習"],
];
const K1 = [..."一二三四五六七八九十日月火水木金土人男女子食飲肉魚米大小中上下本学校先生年今何名"];
const K2 = [..."来行見聞読書話言思知気時分前後間午外国高長新古多少早友会私店駅電車口手目耳足力天"];
const THEME = ["Salam dasar", "Perkenalan diri", "Ini apa dan di mana", "Angka dan waktu",
  "Makan dan minum", "Belanja", "Kegiatan sehari-hari", "Keluarga dan teman", "Anime dan musik",
  "Cuaca dan perasaan", "Lirik lagu", "Bacaan", "Adegan anime"];
const POLA = ["は・を・か (partikel は dibaca wa, を dibaca o)", "です・ます", "ます・ません・ました",
  "の・と・も", "〜が好きです・〜たいです", "kata sifat い dan な", "〜ています", "〜ない", "〜て・〜から"]; // minggu 5-13
const GREET = [ // hari 2-7
  ["おはようございます (selamat pagi, sopan)", "こんにちは (halo; は dibaca wa)", "こんばんは (selamat malam; は dibaca wa)"],
  ["ありがとうございます (terima kasih, sopan)", "どういたしまして (sama-sama)", "ごめんなさい (maaf, saya salah)"],
  ["はい (ya)", "いいえ (tidak)", "わかりました (baik, saya mengerti)"],
  ["いただきます (sebelum makan)", "ごちそうさまでした (sesudah makan)", "おやすみなさい (selamat tidur)"],
  ["いってきます (saya berangkat)", "いってらっしゃい (kepada yang berangkat)", "ただいま (saya pulang)"],
  ["おかえりなさい (menyambut yang pulang)", "さようなら (selamat tinggal)", "またあした (sampai besok)"],
];

export const chunkTarget = (d: number) => (d <= 7 ? 3 * d : d <= 30 ? 21 + 5 * (d - 7) : 136 + 10 * (d - 30));
export const kanjiTarget = (d: number) => {
  if (d <= 30) return 0;
  const i = d > 60 ? d - 60 : d - 30;
  return (d > 60 ? 40 : 0) + Math.floor(i / 3) * 4 + (i % 3) * 2;
};

function aksara(d: number): Task {
  if (d <= 21) {
    const g = KANA[d - 1];
    const review = /Ulang|Tes/.test(g) && !g.includes("わをん");
    return review
      ? { t: "Aksara: " + g, m: 30, s: ["Tulis dari ingatan semua huruf yang sudah dipelajari, lalu cocokkan.", "Kerjakan kuis kana online.", "Tulis 3 kali tiap huruf yang salah.", goal("kuis benar minimal 90%.")], c: [gg("kuis hiragana katakana online")] }
      : { t: "Aksara: " + g, m: 30, s: ["Tonton 1 video cara menulis huruf hari ini.", "Tulis tiap huruf 5 kali, bunyikan dalam hati.", "Tutup contoh, tulis lagi dari ingatan.", goal("semua huruf hari ini bisa ditulis dari ingatan.")], c: [yt("belajar " + g)] };
  }
  if (d <= 30) {
    const [name, q] = MIX[d - 22];
    return { t: "Baca kana: " + name, m: 30, s: ["Buka bahan hari ini: " + name + ".", "Baca kana dalam hati tanpa romaji (lewati kanji), tandai yang lupa.", "Tulis 3 kali huruf yang lupa.", goal("20 kata terbaca.")], c: [gg(q)] };
  }
  const i = (d - 31) % 30, list = d <= 60 ? K1 : K2;
  const four = list.slice(Math.floor(i / 3) * 4, Math.floor(i / 3) * 4 + 4);
  if (i % 3 === 2) {
    return { t: "Ulang kanji: " + four.join(" "), m: 30, s: ["Tutup catatan. Dari artinya, tulis keempat kanji.", "Cocokkan, tulis 5 kali yang salah.", "Baca kalimat Anki yang memuat kanji itu.", goal("minimal 3 dari 4 benar.")], c: [] };
  }
  const k = four.slice((i % 3) * 2, (i % 3) * 2 + 2).join(" ");
  return { t: "Kanji baru: " + k, m: 30, s: ["Salin prompt untuk mendapat arti, cara baca, kata, dan kalimat.", "Tulis tiap kanji 5 kali sesuai urutan goresan.", "Masukkan 1 kalimat per kanji ke Anki (ikut hitungan chunk).", goal("kedua kanji bisa ditulis dan diartikan tanpa contekan.")], c: [yt("urutan goresan kanji " + k), ai("Untuk kanji " + k + ": beri arti bahasa Indonesia, cara baca paling umum, 1 kata, dan 1 kalimat pendek untuk pemula dengan cara baca hiragana. Tanpa romaji.")] };
}

function chunk(d: number): Task {
  const w = Math.floor((d - 1) / 7), th = THEME[w];
  const due = "Kalau kartu Due lebih dari 120, ulang saja dan tunda kartu baru.";
  if (d === 1) return { t: "Chunk: siapkan Anki", m: 45, s: ["Pasang Anki di laptop (apps.ankiweb.net). Android: AnkiDroid gratis. iPhone: pakai ankiweb.net, karena AnkiMobile berbayar.", "Buat deck “Chunk”.", "Buat 3 kartu: おはよう, ありがとう, すみません (belakang: arti dan situasi).", goal("3 kartu sudah diulang sekali.")], c: [gg("cara membuat deck anki")] };
  if (d <= 7) return { t: "Chunk: 3 salam baru", m: 45, s: [...(d === 3 ? ["Atur sekali saja: Deck Options, New cards/day = 10."] : []), "Buat 3 kartu: " + GREET[d - 2].join(", ") + ".", "Depan: kalimat Jepang. Belakang: arti dan situasi pemakaian.", "Dengarkan pelafalannya, lalu selesaikan semua Due.", goal("3 kartu baru masuk dan Due = 0.")], c: [yt("salam bahasa jepang sehari-hari")] };
  if (d <= 30) {
    const script = d < 15 ? "hiragana saja" : d < 22 ? "hiragana; katakana hanya untuk kata serapan, beri bacaan hiragananya" : "hiragana dan katakana";
    return { t: "Chunk: 5 kalimat, " + th, m: 45, s: ["Ambil 5 kalimat bertema ini dari Irodori Starter. Kalau kurang, pakai prompt ChatGPT.", "Depan: kalimat Jepang. Belakang: arti dan situasi pemakaian.", "Tebak arti dalam hati sebelum membuka jawaban.", due, goal("Due = 0 dan 5 kartu baru masuk (kecuali sedang ditunda).")], c: [gg("Irodori Bahasa Jepang untuk Kehidupan di Jepang Starter"), ai("Buat 5 kalimat pendek bahasa Jepang untuk pemula, tema “" + th + "”. Tulis dengan " + script + ", tanpa romaji dan tanpa kanji. Beri arti Indonesia dan situasi pemakaiannya.")] };
  }
  const pola = POLA[w - 4];
  if (d <= 60) return { t: "Chunk: 10 kalimat, " + th, m: 45, s: ["Ambil 10 kalimat dari Irodori atau ChatGPT.", "Tandai pola minggu ini: " + pola + ". Tulis 1 baris kesimpulanmu.", "Masukkan ke Anki, lalu selesaikan semua Due.", due, goal("Due = 0 dan 10 kartu baru masuk (kecuali sedang ditunda).")], c: [gg("Irodori Bahasa Jepang untuk Kehidupan di Jepang"), ai("Buat 10 kalimat pendek bahasa Jepang untuk pemula, tema “" + th + "”, banyak memakai pola " + pola + ". Beri cara baca hiragana dan arti Indonesia, tanpa romaji. Jelaskan polanya dalam 2 kalimat.")] };
  return { t: "Chunk: 10 kalimat temuanmu", m: 45, s: ["Kerjakan setelah Listening dan Reading: pakai kalimat yang terkumpul. Kurang dari 10, tambah dari Irodori.", "Salin prompt untuk memecah tiap kalimat.", "Tandai pola kalau muncul: " + pola + ".", "Masukkan ke Anki, lalu selesaikan semua Due.", due, goal("Due = 0 dan 10 kartu baru masuk (kecuali sedang ditunda).")], c: [ai("Jelaskan kalimat ini dalam bahasa Indonesia, pecah per bagian, beri cara baca hiragana dan 3 kalimat serupa: (tempel kalimat di sini)")] };
}

function listening(d: number): Task {
  const nhk = Math.floor(((Math.max(d, 3) - 3) * 48) / 58) + 1; // pelajaran 1 mulai hari 3
  const lesson = "NHK “Belajar Bahasa Jepang” pelajaran " + nhk + " (10 menit).";
  const c = [gg("NHK World Belajar Bahasa Jepang pelajaran " + nhk), yt("Comprehensible Japanese complete beginner")];
  if (d <= 30) return { t: "Listening: NHK, anime, lagu", m: 60, s: [lesson, "1 episode anime dengan subtitle Indonesia, nikmati saja (25 menit).", "Video Comprehensible Japanese tingkat complete beginner (15 menit).", "1 lagu sambil melihat liriknya (10 menit).", goal("keempatnya dilakukan.")], c };
  if (d <= 60) return { t: "Listening: ulang adegan", m: 60, s: [lesson, "Adegan anime 1–2 menit: 1 kali dengan subtitle Indonesia, 3 kali tanpa subtitle (15 menit).", "Video Comprehensible Japanese (20 menit).", "Anime atau lagu bebas (15 menit).", goal("3 kalimat yang tertangkap tercatat.")], c };
  return { t: "Listening: tanpa subtitle dulu", m: 60, s: ["10 menit anime tanpa subtitle, lalu ulang dengan subtitle Indonesia (20 menit). Subtitle Jepang juga bagus kalau tersedia.", "Video Comprehensible Japanese (25 menit).", "Lagu favorit (15 menit).", goal("5 kalimat terkumpul untuk Chunk.")], c: [c[1]] };
}

function reading(d: number): Task {
  if (d <= 14) return { t: "Reading: berburu hiragana", m: 30, s: ["Buka lirik lagu favoritmu (judul + 歌詞).", "Cari huruf yang sudah dipelajari, baca tanpa romaji.", "Huruf lain lewati saja.", goal("20 huruf ditemukan dan dibaca.")], c: [gg("アニメ 主題歌 歌詞")] };
  if (d <= 21) return { t: "Reading: berburu katakana", m: 30, s: ["Buka daftar judul anime atau menu makanan.", "Cari katakana yang sudah dipelajari, baca dalam hati.", goal("10 kata atau potongan kata terbaca.")], c: [gg("アニメ タイトル カタカナ")] };
  if (d <= 60) {
    const lv = d <= 45 ? 0 : 1, n = lv === 0 ? 2 : 1;
    return { t: "Reading: Tadoku level " + lv, m: 30, s: ["Pilih buku gratis level " + lv + ".", "Aturan tadoku: tanpa kamus, lewati yang sulit, ganti buku kalau terlalu berat.", "Ulangi sambil mendengar audionya kalau tersedia.", goal(n + " buku tamat.")], c: [gg("tadoku.org free books level " + lv)] };
  }
  return { t: "Reading: buku dan lirik", m: 30, s: ["Tadoku level 1 atau 2: 1 buku tanpa kamus (15 menit).", "1 lirik lagu; untuk artinya boleh tanya ChatGPT (15 menit).", "Kumpulkan 5 kalimat untuk Chunk. NHK Easy hanya kalau bisa dibuka.", goal("1 buku tamat dan 5 kalimat terkumpul.")], c: [gg("tadoku.org free books level 1"), gg("好きな曲 歌詞")] };
}

const notes = (): Task => ({ t: "Catatan harian", m: 15, s: ["Tulis 3 hal yang nyangkut dan 3 hal yang lupa.", "Buka lagi kartu yang lupa. Buat kartu hanya kalau belum ada.", "Catat jumlah episode hari ini.", goal("3 + 3 tertulis.")], c: [] });

export function tasks(d: number): Task[] {
  const a = aksara(d), c = chunk(d), l = listening(d), r = reading(d), n = notes();
  if (d === 90) {
    const src = [gg("jlpt.jp N5 official practice test")];
    return [a, { ...c, m: 30 },
      { t: "Tes N5: listening", m: 35, s: ["Kerjakan bagian listening dari contoh tes resmi, audio diputar sekali.", goal("skor tercatat.")], c: src },
      { t: "Tes N5: kosakata, tata bahasa, bacaan", m: 70, s: ["Kerjakan tanpa kamus dan pakai timer.", goal("skor tercatat.")], c: src },
      { ...n, m: 5 },
      { t: "🏆 Hasil dan rencana bulan 4", m: 10, s: ["Tulis bagian terkuat, terlemah, dan celah metode yang kamu temukan.", goal("rencana bulan 4 tertulis.")], c: [] }];
  }
  const all = [a, c, l, r, n];
  if (d % 7 === 0) {
    l.m = 50;
    l.s = ["Hari cek: total 50 menit, pangkas bagian bebas.", ...l.s];
    const kj = kanjiTarget(d);
    all.push({ t: "🎯 Cek mingguan", m: 10, s: ["Anki, Browse: hitung kartu. Target ±" + chunkTarget(d) + ".", kj ? "Tes kanji acak. Target sudah kenal " + kj + " kanji." : "Tulis dari ingatan semua kana yang sudah dipelajari.", "Hitung episode minggu ini (target 5).", d > 30 ? "Tulis pola minggu ini dengan 1 contoh buatanmu." : "Tulis 1 cara belajar yang paling membantu.", "Di bawah target? Tambah sedikit-sedikit minggu depan.", goal("semua angka tercatat.")], c: [] });
  }
  if (d === 30 || d === 60) {
    l.m = 40;
    l.s = ["Hari evaluasi: total 40 menit, pangkas bagian bebas.", ...l.s];
    all.push({ t: "🏆 Evaluasi bulan", m: 20, s: [d === 30 ? "Tes baca 20 kata kana tanpa romaji. Lulus: 18 benar." : "Tes 20 kartu acak (lulus 16) dan arti 40 kanji (lulus 32).", "Anki: target ±" + chunkTarget(d) + " kartu.", "Temukan celahmu: cara mana yang paling nyangkut? Ubah 1 hal bulan depan.", goal("skor dan 1 perubahan tertulis.")], c: d === 30 ? [ai("Buat tes 20 kata bahasa Jepang pemula dalam hiragana dan katakana, tanpa romaji. Taruh jawabannya terpisah di akhir.")] : [] });
  }
  return all;
}
