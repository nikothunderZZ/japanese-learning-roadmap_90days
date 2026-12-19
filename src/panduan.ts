// Panduan detail tiap langkah. Pakai: panduan(teksLangkah, judulTugas). Baris target (🎯) menghasilkan null.
export type Panduan = { maksud: string; cara: string[]; contoh: string; bingung: string };
type Teks = string | ((langkah: string, judul: string) => string);
const R: [RegExp, string, string, Teks, string][] = [];
// cara dipisah dengan "|"
const p = (re: RegExp, maksud: string, cara: string, contoh: Teks, bingung: string) => R.push([re, maksud, cara, contoh, bingung]);

const huruf = (j: string) => (j.match(/[ぁ-ヿ一-鿿]/) || ["あ"])[0];
const POLA: [string, string][] = [
  ["は・を・か", "わたしは パンを たべます (saya makan roti). これは ほんですか (apakah ini buku?)."],
  ["です・ます", "がくせいです (saya pelajar). たべます (makan)."],
  ["ます・ません・ました", "いきます (pergi), いきません (tidak pergi), いきました (sudah pergi)."],
  ["の・と・も", "わたしの ほん (buku saya), パンと たまご (roti dan telur), わたしも (saya juga)."],
  ["〜が好きです", "アニメが すきです (saya suka anime). にほんへ いきたいです (saya ingin ke Jepang)."],
  ["kata sifat", "たかいです (mahal). しずかな まち (kota yang tenang)."],
  ["〜ています", "ほんを よんでいます (sedang membaca buku)."],
  ["〜ない", "たべない (tidak makan). いかない (tidak pergi)."],
  ["〜て・〜から", "おきて、たべます (bangun, lalu makan). あめだから、いきません (karena hujan, tidak pergi)."],
];
const contohPola = (l: string) => (POLA.find(([k]) => l.includes(k)) || POLA[0])[1];

// AKSARA
p(/video cara menulis/, "Melihat bentuk dan urutan goresan yang benar sebelum menulis sendiri.", "Tekan tombol YouTube.|Pilih video yang memperlihatkan urutan goresan.|Tonton sekali penuh, lalu ulangi bagian huruf yang sulit sambil jeda.", (_l, j) => "Perhatikan huruf " + huruf(j) + ": dari mana goresan pertama dimulai dan ke mana arahnya.", "Kalau video terlalu cepat, turunkan kecepatan putar menjadi 0,75x.");
p(/Tulis tiap huruf/, "Gerakan tangan membantu otak mengingat bentuk huruf.", "Siapkan kertas, buat satu baris untuk tiap huruf.|Tulis 5 kali dengan urutan goresan yang benar.|Setiap selesai satu huruf, bunyikan dalam hati.", (_l, j) => "Satu baris: " + Array(5).fill(huruf(j)).join(" ") + ".", "Kalau bentuknya berantakan, jiplak contoh 2 kali dulu.");
p(/Tutup contoh/, "Mengingat tanpa melihat jauh lebih menempel daripada menyalin.", "Tutup video dan catatan sebelumnya.|Lihat daftar bunyinya saja (misalnya a, i, u), lalu tulis hurufnya.|Buka contoh, cocokkan, lingkari yang salah.|Tulis ulang yang salah, lalu uji lagi.", (_l, j) => "Baca bunyi huruf " + huruf(j) + " dalam hati, lalu tulis bentuknya dari ingatan.", "Lupa itu bagian dari latihan. Lihat sebentar, tutup, coba lagi.");
p(/semua huruf yang sudah|semua kana yang sudah/, "Menemukan huruf yang mulai terlupa sebelum menumpuk.", "Ambil kertas kosong.|Tulis per baris (a, ka, sa, dan seterusnya) tanpa melihat.|Cocokkan dengan tabel kana.|Tandai yang salah atau kosong.", "Baris ka: か き く け こ.", "Kalau banyak yang kosong, kerjakan satu baris dulu, cocokkan, lalu lanjut.");
p(/kuis kana/, "Melatih kecepatan mengenali huruf, bukan hanya menulisnya.", "Tekan tombol Google dan buka salah satu kuis.|Pilih hanya huruf yang sudah dipelajari.|Jawab tanpa melihat tabel, catat persentasenya.", "Muncul き, Anda menjawab “ki”.", "Skor di bawah 90%? Latih huruf yang salah saja, lalu ulangi kuis.");
p(/tiap huruf yang salah|huruf yang lupa/, "Memberi latihan tambahan tepat di bagian yang lemah.", "Lihat daftar huruf yang salah atau lupa.|Tulis tiap huruf 3 kali sambil membunyikan dalam hati.|Uji lagi beberapa menit kemudian tanpa contoh.", "Sering tertukar さ dan き? Tulis berdampingan dan perhatikan bedanya.", "Buat jembatan ingatan sendiri, misalnya gambar kecil yang mirip bentuk hurufnya.");
p(/Buka bahan hari ini/, "Berlatih membaca kana pada teks asli, bukan tabel.", "Tekan tombol Google.|Pilih satu halaman atau gambar yang banyak kananya.|Siapkan kertas untuk mencatat huruf yang lupa.", "Di daftar menu: ラーメン (ramen), カレー (kari).", "Halaman terlalu penuh kanji? Pilih halaman lain.");
p(/Baca kana dalam hati/, "Membiasakan mata membaca langsung tanpa romaji.", "Baca satu kata kana sekaligus, bukan huruf per huruf kalau sudah bisa.|Lewati kanji.|Tandai huruf yang membuat Anda berhenti.", "ありがとう dibaca utuh sebagai “arigatou”.", "Cocokkan huruf yang lupa dengan tabel, lalu lanjutkan.");

// KANJI
p(/Salin prompt untuk mendapat arti/, "Mengenal kanji lewat kata dan kalimat, bukan bentuk saja.", "Tekan “Salin prompt”.|Tempel di ChatGPT lalu kirim.|Salin arti, 1 bacaan, 1 kata, dan 1 kalimat ke catatan.", "日: hari atau matahari. Kata: 日本 (にほん, Jepang).", "Kalau jawabannya terlalu panjang, minta: “ringkas untuk pemula”.");
p(/urutan goresan$|sesuai urutan goresan/, "Urutan goresan membuat bentuk kanji rapi dan mudah diingat.", "Tonton video urutan goresan.|Tulis tiap kanji 5 kali.|Ucapkan artinya dalam hati setiap menulis.", "日 terdiri dari 4 goresan: kiri, atas-kanan, tengah, bawah.", "Umumnya: atas dulu baru bawah, kiri dulu baru kanan.");
p(/per kanji ke Anki/, "Kanji lebih mudah diingat di dalam kalimat.", "Di Anki, tekan Add.|Front: kalimat berisi kanji itu.|Back: cara baca hiragana dan arti Indonesia.|Ulangi untuk kanji kedua.", "Front: 三人です。 Back: さんにんです, ada tiga orang.", "Kalimat terlalu sulit? Minta kalimat yang lebih pendek.");
p(/tulis keempat kanji/, "Menguji apakah arti bisa memanggil bentuk kanjinya.", "Tutup catatan dan Anki.|Tulis 4 arti di kertas.|Di samping tiap arti, tulis kanjinya dari ingatan.", "Tertulis “air”, Anda menulis 水.", "Lupa total? Lewati dulu, kerjakan yang lain, lalu coba lagi.");
p(/yang salah\.$/, "Memperbaiki kesalahan selagi masih segar.", "Cocokkan jawaban dengan catatan.|Tulis 5 kali kanji yang salah.|Uji ulang sekali lagi.", "Menulis 木 padahal yang diminta 本: perhatikan garis tambahan di bawah.", "Bandingkan dua kanji yang mirip secara berdampingan.");
p(/kalimat Anki yang memuat/, "Melihat lagi kanji dalam konteks.", "Buka Anki, tekan Browse.|Ketik kanjinya di kotak pencarian.|Baca kalimatnya dan tebak artinya.", "Cari 水, lalu baca: 水を のみます (minum air).", "Belum ada kalimatnya? Tambahkan satu.");
p(/Tes kanji acak/, "Memastikan kanji lama masih diingat.", "Tulis kanji yang sudah dipelajari di potongan kertas.|Acak, ambil satu per satu.|Sebutkan arti dalam hati, lalu cocokkan.|Hitung yang benar.", "Ambil 月, jawab: bulan.", "Yang salah dipisahkan dan diulang besok.");

// CHUNK DAN ANKI
p(/Pasang Anki/, "Anki menjadwalkan ulangan otomatis sebelum Anda lupa.", "Di laptop, buka apps.ankiweb.net dan unduh Anki.|Pasang, lalu buat akun AnkiWeb dan tekan Sync.|Di HP Android pasang AnkiDroid; di iPhone buka ankiweb.net.", "Kartu dibuat di laptop, diulang di HP setelah Sync.", "Cukup pakai laptop dulu; HP bisa menyusul.");
p(/Buat deck/, "Deck adalah wadah semua kartu chunk Anda.", "Di layar utama Anki, tekan Create Deck.|Ketik Chunk, lalu OK.", "Nama deck: Chunk.", "Kalau deck sudah ada, lanjut ke langkah berikutnya.");
p(/New cards\/day/, "Membatasi kartu baru agar ulangan tidak menumpuk.", "Di samping deck Chunk, tekan ikon roda gigi, pilih Options.|Pada New cards/day isi 10.|Tekan Save.", "New cards/day: 10.", "Tidak ketemu? Cari bagian Daily Limits.");
p(/Buat \d+ kartu/, "Menghafal ungkapan utuh yang langsung bisa dipakai.", "Buka deck Chunk, tekan Add.|Front: ketik satu ungkapan Jepang.|Back: arti dan kapan dipakai.|Tekan Add, lalu ulangi untuk ungkapan berikutnya.", "Front: こんにちは. Back: halo, dipakai siang hari.", "Belum bisa mengetik Jepang? Salin teks dari langkah ini.");
p(/^Depan:/, "Konteks membuat ungkapan tidak mudah lupa.", "Depan hanya berisi kalimat Jepang.|Belakang berisi arti dan satu situasi nyata.|Bayangkan siapa yang mengucapkannya dan di mana.", "Belakang: selamat makan, diucapkan sebelum menyantap makanan.", "Situasinya boleh diambil dari adegan anime yang Anda ingat.");
p(/pelafalannya/, "Mengenali bunyinya, tanpa harus berbicara.", "Tekan tombol YouTube.|Dengarkan tiap salam 2 sampai 3 kali.|Buka Anki, tekan Study Now sampai selesai.", "Dengarkan こんばんは: huruf terakhir berbunyi “wa”.", "Due adalah kartu yang waktunya diulang hari ini.");
p(/dari Irodori Starter|Irodori atau ChatGPT/, "Mengumpulkan kalimat nyata sesuai tema minggu ini.", "Tekan tombol Google, buka Irodori bahasa Indonesia.|Pilih topik yang paling dekat dengan tema.|Salin kalimat pendek beserta artinya.|Kalau kurang, tekan “Salin prompt” dan tempel di ChatGPT.", "Tema makanan: これは なんですか (ini apa?).", "Pilih kalimat terpendek yang Anda pahami artinya.");
p(/Tebak arti/, "Usaha mengingat sebelum melihat jawaban memperkuat memori.", "Di Anki tekan Study Now.|Baca sisi depan dan tebak artinya.|Buka jawaban.|Pilih Again kalau salah, Good kalau benar.", "Muncul ありがとう, tebak “terima kasih”, baru buka.", "Ragu-ragu atau lupa sebagian? Pilih Again.");
p(/Due lebih dari/, "Mencegah ulangan menumpuk sampai Anda menyerah.", "Lihat angka Due di deck Chunk.|Kalau lebih dari 120, jangan tambah kartu.|Habiskan ulangan dulu.", "Due 135: hari ini ulang saja.", "Due di bawah atau sama dengan 120 berarti aman menambah kartu.");
p(/Tandai pola/, "Tata bahasa terbentuk dari pola yang sering Anda lihat.", "Baca kalimat hari ini.|Tandai bagian yang sesuai pola.|Tulis satu kalimat tentang fungsinya menurut Anda.", (l) => contohPola(l), "Tanyakan ke ChatGPT: “jelaskan pola ini untuk pemula dengan 3 contoh”.");
p(/Masukkan ke Anki/, "Menjadikan kalimat hari ini bahan ulangan.", "Tekan Add untuk tiap kalimat.|Front: kalimat Jepang. Back: cara baca, arti, situasi.|Setelah semua masuk, tekan Study Now sampai habis.", "Front: 水を ください。 Back: minta air, di restoran.", "Sinkronkan supaya bisa diulang di HP.");
p(/Kerjakan setelah Listening/, "Kalimat yang Anda temukan sendiri lebih mudah diingat.", "Selesaikan Listening dan Reading dulu.|Kumpulkan kalimat yang sudah dicatat.|Pilih 10 yang pendek dan menarik.", "Kalimat dari lagu atau adegan yang Anda sukai.", "Kurang dari 10? Lengkapi dari Irodori.");
p(/memecah tiap kalimat/, "Memahami bagian-bagian kalimat sebelum menghafalnya.", "Tekan “Salin prompt”.|Tempel di ChatGPT.|Ganti bagian dalam kurung dengan kalimat Anda.", "雨が ふっています: hujan sedang turun.", "Kalimat terasa janggal? Cari pola serupa di Irodori.");

// LISTENING
p(/NHK .*pelajaran/, "Belajar ungkapan lewat percakapan pendek berbahasa Indonesia.", "Tekan tombol Google dan buka pelajaran bernomor sama.|Dengarkan sekali tanpa membaca.|Dengarkan lagi sambil membaca teksnya.", "Catat satu ungkapan yang Anda tangkap.", "Nomor tidak ketemu? Buka daftar pelajaran dan pilih nomornya.");
p(/Comprehensible Japanese/, "Mendengar bahasa Jepang yang bisa dipahami lewat gambar dan gerak.", "Tekan tombol YouTube.|Pilih video tingkat pemula.|Perhatikan gambar, jangan menerjemahkan kata per kata.", "Pembicara menunjuk gambar kucing sambil berkata ねこ.", "Paham kurang dari separuh? Pilih video yang lebih mudah.");
p(/1 episode anime/, "Membiasakan telinga pada bunyi dan irama bahasa Jepang.", "Pilih anime yang Anda sukai.|Pakai subtitle Indonesia.|Tonton santai; tidak perlu jeda.", "Perhatikan kalau mendengar ありがとう.", "Anime terlalu rumit? Pilih yang ceritanya tentang keseharian.");
p(/Adegan anime/, "Mengulang adegan pendek membuat bunyi mulai terpisah menjadi kata.", "Pilih adegan 1 sampai 2 menit.|Putar 1 kali dengan subtitle Indonesia.|Putar 3 kali tanpa subtitle.|Catat 3 kalimat atau potongan yang tertangkap.", "Potongan: なに? (apa?), いこう (ayo).", "Pilih adegan dengan percakapan pelan.");
p(/anime tanpa subtitle/, "Menguji pemahaman sebelum dibantu terjemahan.", "Tonton 10 menit tanpa subtitle.|Tebak isi ceritanya.|Ulangi dengan subtitle Indonesia dan bandingkan.", "Tebakan: tokoh mengajak makan. Cek dengan subtitle.", "Tidak paham sama sekali? Fokus mengenali kata yang sudah ada di Anki.");
p(/lagu sambil melihat|Lagu favorit|Anime atau lagu bebas/, "Menambah paparan bahasa dengan hal yang Anda nikmati.", "Pilih lagu atau anime sesukanya.|Cari liriknya atau nyalakan subtitle.|Perhatikan kata yang Anda kenal.", "Di lagu terdengar ゆめ (mimpi).", "Tidak perlu paham semua.");
p(/Hari cek|Hari evaluasi/, "Memberi ruang untuk cek tanpa menambah jam belajar.", "Kerjakan bagian utama dulu.|Kurangi anime atau lagu bebas sesuai selisih waktu.", "60 menit menjadi 50: potong 10 menit dari anime.", "Video pelajaran didahulukan, hiburan dikurangi.");

// READING
p(/lirik lagu favoritmu/, "Teks dari lagu kesukaan membuat latihan membaca tidak membosankan.", "Ketik judul lagu lalu tambahkan 歌詞.|Buka halaman liriknya.", "Pencarian: (judul lagu) 歌詞.", "Tidak tahu judul Jepangnya? Cari nama animenya lalu 主題歌.");
p(/Cari huruf yang sudah dipelajari/, "Mengenali huruf yang dikenal di tengah teks asli.", "Telusuri baris demi baris.|Saat menemukan huruf yang dikenal, baca dalam hati.|Beri tanda hitung tiap temuan.", "Sudah belajar あ–お: temukan い atau う di dalam lirik.", "Cocokkan dengan catatan huruf kalau ragu.");
p(/Huruf lain lewati/, "Menjaga latihan tetap ringan sesuai kemampuan saat ini.", "Jangan berhenti pada huruf yang belum dipelajari.|Lanjut ke huruf berikutnya.", "Pada あなた, baru kenal あ: baca あ saja.", "Huruf itu akan dipelajari di hari lain.");
p(/judul anime atau menu/, "Katakana sering muncul di judul dan menu.", "Tekan tombol Google.|Pilih daftar yang banyak huruf kotak (katakana).", "アニメ, コーヒー.", "Perbanyak ukuran layar kalau huruf sulit dibedakan.");
p(/Cari katakana/, "Melatih mengenali katakana dalam kata nyata.", "Cari kata berhuruf katakana.|Baca bunyi tiap huruf, gabungkan.|Tebak artinya kalau berasal dari bahasa Inggris atau lainnya.", "テレビ dibaca terebi: televisi.", "Tanda ー berarti bunyi sebelumnya dipanjangkan.");
p(/Pilih buku gratis/, "Membaca banyak teks mudah membangun kelancaran.", "Tekan tombol Google, buka buku gratis Tadoku.|Pilih level sesuai langkah ini.|Buka buku yang gambarnya menarik.", "Level 0: kalimat sangat pendek dengan banyak gambar.", "Halaman pertama sudah sulit? Ganti buku.");
p(/Aturan tadoku|tanpa kamus, lewati/, "Membiasakan memahami dari konteks dan gambar.", "Baca tanpa membuka kamus.|Lewati bagian yang tidak dipahami.|Ganti buku kalau terlalu berat.", "Gambar orang minum membantu menebak のみます.", "Cukup paham garis besar ceritanya.");
p(/mendengar audionya/, "Menghubungkan tulisan dengan bunyi.", "Putar audio buku kalau ada.|Ikuti teks dengan jari atau kursor.", "Mendengar いぬ sambil melihat tulisannya.", "Tidak ada audio? Baca ulang dalam hati.");
p(/Tadoku level 1 atau 2/, "Menambah jumlah bacaan dengan tingkat yang naik.", "Pilih satu buku level 1 atau 2.|Baca sampai tamat tanpa kamus.", "Sesudah tamat, ceritakan isinya dalam hati dengan bahasa Indonesia.", "Level 2 terlalu berat? Kembali ke level 1.");
p(/lirik lagu; untuk artinya/, "Memahami teks yang Anda sukai secara lebih rinci.", "Pilih satu lagu.|Baca liriknya dulu sendiri.|Tanyakan arti baris yang penasaran ke ChatGPT.", "Tanya: “jelaskan arti dan susunan baris ini untuk pemula”.", "Cukup pilih 3 sampai 5 baris.");
p(/Kumpulkan \d+ kalimat/, "Menyiapkan bahan kartu untuk tugas Chunk.", "Salin kalimat pendek dari buku atau lirik.|Simpan di catatan beserta sumbernya.|NHK Easy opsional.", "Catatan: “また明日” dari lagu.", "Pilih kalimat yang hanya punya satu dua kata baru.");

// CATATAN, CEK, EVALUASI, TES
p(/nyangkut dan/, "Merenungkan hasil hari ini membuat celah terlihat.", "Tanpa membuka materi, tulis 3 hal yang Anda ingat.|Lalu tulis 3 hal yang masih lupa.", "Nyangkut: あ, おはよう, いぬ. Lupa: ぬ, め, こんばんは.", "Hanya ingat satu? Tulis satu dulu, lalu buka catatan.");
p(/kartu yang lupa/, "Memperkuat yang lemah tanpa menambah tumpukan kartu.", "Di Anki tekan Browse.|Cari kata yang lupa dan baca kartunya.|Buat kartu baru hanya kalau belum ada.", "Cari こんばんは, baca arti dan situasinya.", "Sering lupa? Tambahkan situasi yang lebih jelas di belakang kartu.");
p(/jumlah episode/, "Menjadi data untuk cek mingguan.", "Hitung episode yang ditonton hari ini.|Tulis di bawah catatan dengan tanggal.", "14 Des: 1 episode.", "Tidak menonton? Tulis 0.");
p(/hitung kartu|Anki: target/, "Melihat apakah jumlah kartu sesuai rencana.", "Di Anki tekan Browse.|Klik deck Chunk di sisi kiri.|Lihat jumlah kartu di judul jendela dan bandingkan dengan target.", "Target ±56, ada 52: selisihnya kecil.", "Selisih besar? Tambah bertahap, jangan sekaligus.");
p(/Hitung episode/, "Mengukur paparan mendengar selama seminggu.", "Jumlahkan catatan episode 7 hari.|Bandingkan dengan target 5.", "1+1+0+1+1+1+1 = 6.", "Di bawah 5? Jadwalkan jam menonton yang tetap.");
p(/pola minggu ini dengan|cara belajar yang paling/, "Menemukan apa yang benar-benar bekerja untuk Anda.", "Pikirkan 7 hari terakhir.|Tulis satu jawaban singkat beserta contohnya.", "Paling membantu: menulis dari ingatan.", "Bandingkan catatan harian: apa yang paling sering nyangkut?");
p(/Di bawah target/, "Mengejar ketertinggalan tanpa membebani satu hari.", "Hitung selisihnya.|Bagi ke beberapa hari minggu depan.", "Kurang 10 kartu: tambah 2 per hari selama 5 hari.", "Kalau Due menumpuk, dahulukan ulangan.");
p(/20 kata kana/, "Mengukur kemampuan membaca kana setelah sebulan.", "Buat tes dengan “Salin prompt”.|Baca tiap kata tanpa melihat jawaban.|Tulis bacaan, lalu cocokkan.", "さくら: sakura. ホテル: hoteru.", "Belum 18 benar? Catat huruf yang salah dan latih minggu depan.");
p(/20 kartu acak/, "Mengukur ingatan chunk dan kanji setelah dua bulan.", "Di Anki, ambil 20 kartu secara acak dan tutup jawabannya.|Catat yang benar.|Lalu uji arti 40 kanji dari daftar acak.", "Lulus: 16 dari 20 kartu dan 32 dari 40 kanji.", "Belum lulus? Kurangi kartu baru sementara dan perbanyak ulangan.");
p(/Temukan celahmu/, "Menyesuaikan metode dengan diri Anda.", "Baca lagi catatan sebulan.|Pilih cara yang paling efektif dan paling tidak efektif.|Tentukan satu perubahan.", "Ubah: ulang Anki pagi hari, bukan malam.", "Ubah satu hal saja supaya hasilnya terlihat.");
p(/listening dari contoh tes/, "Mengukur kemampuan mendengar dengan format resmi.", "Buka contoh tes N5 resmi.|Putar audio sekali saja.|Jawab, lalu cocokkan dengan kunci.", "Catat skor, misalnya 14 dari 24.", "Tertinggal satu soal? Lepaskan dan fokus ke soal berikutnya.");
p(/tanpa kamus dan pakai timer/, "Mengukur kemampuan dalam kondisi seperti ujian.", "Siapkan soal kosakata, tata bahasa, dan bacaan.|Pasang timer 70 menit.|Kerjakan, lalu cocokkan.", "Catat skor tiap bagian.", "Soal sulit ditandai dan dikerjakan belakangan.");
p(/bagian terkuat/, "Menentukan arah belajar bulan keempat.", "Lihat skor tiap bagian.|Tulis yang terkuat, terlemah, dan penyebabnya.|Susun satu rencana untuk kelemahan itu.", "Lemah di listening: tambah adegan ulang.", "Bandingkan dengan evaluasi Hari 30 dan 60.");

export function panduan(langkah: string, judul: string): Panduan | null {
  if (langkah.startsWith("🎯")) return null;
  const r = R.find(([re]) => re.test(langkah));
  if (!r) return null;
  const [, maksud, cara, contoh, bingung] = r;
  return { maksud, cara: cara.split("|"), contoh: typeof contoh === "function" ? contoh(langkah, judul) : contoh, bingung };
}
