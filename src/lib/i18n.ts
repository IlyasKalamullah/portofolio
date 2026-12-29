// Semua teks tetap di website (bukan data dari admin) dalam bahasa Indonesia dan Inggris.
// Tambah teks baru di `id`, lalu TypeScript akan meminta terjemahannya di `en`.

export type Lang = "id" | "en";

const id = {
  nav: { about: "Tentang", projects: "Proyek", experience: "Pengalaman", skills: "Skill", games: "Game", contact: "Kontak", cta: "Hubungi saya", menu: "Menu" },
  theme: { toLight: "Ganti ke mode terang", toDark: "Ganti ke mode gelap", light: "Mode terang", dark: "Mode gelap" },
  hero: { hello: "Halo, saya", available: "Tersedia untuk project baru", work: "Lihat karya saya", cv: "Unduh CV" },
  marquee: "Skill dan tools yang dikuasai",
  about: {
    title: "Sedikit cerita tentang saya", label: "Tentang saya",
    menu: { profile: "Profil", stats: "Pencapaian", stack: "Tech stack", status: "Status" },
    // [setelah profesi, kata 1, penghubung, kata 2]
    intro: ["yang senang membangun produk digital yang", "berguna", "dan", "indah"],
    noBio: "Tulis bio Anda dari admin dashboard.",
    years: "Tahun pengalaman", done: "Proyek selesai", clients: "Klien puas",
    open: "Open to work", busy: "Sedang sibuk", openDesc: "Siap berkolaborasi di project berikutnya.", busyDesc: "Tetap boleh menyapa!", based: "Berbasis di",
  },
  projects: {
    title: "Proyek pilihan", desc: "Beberapa karya yang pernah saya kerjakan, dari ide sampai rilis.",
    empty: "Belum ada proyek. Tambahkan dari admin dashboard.", prev: "Proyek sebelumnya", next: "Proyek berikutnya", list: "Daftar proyek, geser ke samping",
    featured: "Unggulan", role: "Peran", view: "Lihat proyek", demo: "Live demo", source: "Source",
    back: "Kembali", visit: "Kunjungi website", code: "Source code", did: "Yang saya kerjakan", myRole: "Peran saya", year: "Tahun", tech: "Teknologi", others: "Proyek lainnya",
  },
  journey: {
    title: "Pengalaman & pendidikan", work: "Pengalaman", study: "Pendidikan", now: "Kini", present: "Sekarang",
    label: "Jalur pengalaman dan pendidikan, geser ke samping", prev: "Riwayat sebelumnya", next: "Riwayat berikutnya", of: "dari",
  },
  all: "Semua",
  skills: "Tools & teknologi yang saya kuasai",
  certs: { title: "Sertifikat, organisasi & kegiatan", cert: "Sertifikasi", activity: "Organisasi & Kegiatan" },
  contact: {
    title: "Mari bekerja bersama.", accent: "bersama.", desc: "Punya ide project, tawaran kerja, atau sekadar ingin menyapa? Kirim pesan dan saya akan membalas secepatnya.",
    window: "Pesan baru", name: "Nama", namePh: "Nama Anda", emailPh: "nama@email.com", subject: "Subjek", optional: "Opsional", message: "Pesan",
    messagePh: "Ceritakan tentang project atau pertanyaan Anda...", send: "Kirim pesan", sent: "Pesan terkirim! Saya akan segera membalas.",
    required: "Nama, email, dan pesan wajib diisi.", badEmail: "Format email tidak valid.", failed: "Gagal mengirim pesan. Coba lagi nanti.",
  },
  footer: "Kembali ke atas",
  notFound: { text: "Halaman tidak ditemukan.", home: "Kembali ke beranda" },
  games: {
    title: "Istirahat sejenak", desc: "Tiga mini game buatan saya sendiri. Coba kalahkan skor terbaikmu!", pick: "Pilih game",
    score: "Skor", best: "Terbaik", start: "Mulai", again: "Main lagi", record: "Rekor baru!",
    board: {
      title: "Papan skor", empty: "Belum ada skor. Jadilah yang pertama!", you: "kamu", yours: "Skor kamu", place: "Peringkat {n}!", enter: "Tulis namamu untuk masuk papan skor.", name: "Nama kamu", hint: "Nama akan terlihat oleh semua pengunjung.",
      save: "Simpan skor", saving: "Menyimpan…", saved: "Skor tersimpan!", need: "Kurang {n} poin lagi untuk masuk 10 besar.", keep: "Skor tersimpanmu masih lebih tinggi.",
      failed: "Papan skor belum bisa dimuat.", retry: "Coba lagi",
      errors: { name: "Nama ini tidak bisa dipakai. Coba nama lain.", busy: "Papan skor sedang ramai. Coba lagi sebentar lagi.", run: "Permainan ini tidak bisa disimpan. Main lagi, ya.", other: "Skor gagal disimpan. Coba lagi." },
    },
    smash: {
      desc: "Pukul bug secepatnya, jangan sampai kena fitur.", feature: "Fitur, jangan dipukul", bug: "Bug, pukul!", empty: "Kosong",
      hit: "Pukul bug", fast: "Bug cepat", avoid: "Jangan pukul fitur", tip: "Pukul berturut-turut untuk combo x2 & x3 · 30 detik",
      over: "Waktu habis", hits: "bug dibasmi", missed: "lolos", intern: "Intern — coba lagi! ☕",
    },
    run: {
      desc: "Lompati bug dan kumpulkan kopi sejauh mungkin.", aria: "Game Dev Runner. Tekan spasi atau ketuk untuk melompat.", coffee: "Kopi",
      // potongan kalimat petunjuk; yang di antaranya diberi warna
      how: ["Lompati", "bug", ", ambil", "kopi", "(+50), dan", "jangan lompat", "saat", "deadline", "terbang lewat!"],
      tip: "Spasi / ↑ untuk lompat · ketuk layar di HP", over: "Kena bug!", drunk: "kopi diminum",
    },
    cloud: {
      desc: "Naik setinggi mungkin dari sore sampai malam.", aria: "Game Cloud Jump. Tekan spasi untuk mulai, panah kiri dan kanan untuk bergerak.", stars: "Bintang",
      how: ["Lompat setinggi mungkin dari sore sampai malam. Ambil", "bintang", "(+50), dan hati-hati: awan kelabu hanya bisa dipijak sekali!"],
      tip: "← → atau gerakkan mouse · geser jari di HP", over: "Jatuh!", got: "bintang terkumpul",
    },
  },
};

const en: typeof id = {
  nav: { about: "About", projects: "Projects", experience: "Experience", skills: "Skills", games: "Games", contact: "Contact", cta: "Contact me", menu: "Menu" },
  theme: { toLight: "Switch to light mode", toDark: "Switch to dark mode", light: "Light mode", dark: "Dark mode" },
  hero: { hello: "Hi, I'm", available: "Available for new projects", work: "View my work", cv: "Download CV" },
  marquee: "Skills and tools I work with",
  about: {
    title: "A little about me", label: "About me",
    menu: { profile: "Profile", stats: "Achievements", stack: "Tech stack", status: "Status" },
    intro: ["who loves building digital products that are", "useful", "and", "beautiful"],
    noBio: "Write your bio from the admin dashboard.",
    years: "Years of experience", done: "Projects completed", clients: "Happy clients",
    open: "Open to work", busy: "Currently busy", openDesc: "Ready to collaborate on the next project.", busyDesc: "Feel free to say hi anyway!", based: "Based in",
  },
  projects: {
    title: "Selected projects", desc: "Some of the work I've done, from idea to release.",
    empty: "No projects yet. Add one from the admin dashboard.", prev: "Previous project", next: "Next project", list: "Project list, swipe sideways",
    featured: "Featured", role: "Role", view: "View project", demo: "Live demo", source: "Source",
    back: "Back", visit: "Visit website", code: "Source code", did: "What I did", myRole: "My role", year: "Year", tech: "Technology", others: "Other projects",
  },
  journey: {
    title: "Experience & education", work: "Experience", study: "Education", now: "Now", present: "Present",
    label: "Experience and education timeline, swipe sideways", prev: "Previous entry", next: "Next entry", of: "of",
  },
  all: "All",
  skills: "Tools & technologies I work with",
  certs: { title: "Certificates, organizations & activities", cert: "Certifications", activity: "Organizations & Activities" },
  contact: {
    title: "Let's work together.", accent: "together.", desc: "Have a project idea, a job offer, or just want to say hi? Send me a message and I'll reply as soon as I can.",
    window: "New message", name: "Name", namePh: "Your name", emailPh: "name@email.com", subject: "Subject", optional: "Optional", message: "Message",
    messagePh: "Tell me about your project or question...", send: "Send message", sent: "Message sent! I'll get back to you soon.",
    required: "Name, email, and message are required.", badEmail: "Please enter a valid email address.", failed: "Couldn't send your message. Please try again later.",
  },
  footer: "Back to top",
  notFound: { text: "Page not found.", home: "Back to home" },
  games: {
    title: "Take a short break", desc: "Three mini games I built myself. Try to beat your best score!", pick: "Choose a game",
    score: "Score", best: "Best", start: "Start", again: "Play again", record: "New record!",
    board: {
      title: "High scores", empty: "No scores yet. Be the first!", you: "you", yours: "Your score", place: "You placed #{n}!", enter: "Enter your name to join the high scores.", name: "Your name", hint: "Your name will be visible to all visitors.",
      save: "Save score", saving: "Saving…", saved: "Score saved!", need: "{n} more points to reach the top 10.", keep: "Your saved score is still higher.",
      failed: "The high scores couldn't be loaded.", retry: "Try again",
      errors: { name: "That name can't be used. Try another one.", busy: "The scoreboard is busy. Try again in a moment.", run: "This game can't be saved. Please play again.", other: "Your score couldn't be saved. Try again." },
    },
    smash: {
      desc: "Smash the bugs fast, but don't hit the features.", feature: "Feature, don't hit it", bug: "Bug, smash it!", empty: "Empty",
      hit: "Smash a bug", fast: "Fast bug", avoid: "Don't hit features", tip: "Hit in a row for x2 & x3 combos · 30 seconds",
      over: "Time's up", hits: "bugs squashed", missed: "missed", intern: "Intern — try again! ☕",
    },
    run: {
      desc: "Jump over bugs and collect coffee as far as you can.", aria: "Dev Runner game. Press space or tap to jump.", coffee: "Coffee",
      how: ["Jump over", "bugs", ", grab", "coffee", "(+50), and", "don't jump", "when a", "deadline", "flies by!"],
      tip: "Space / ↑ to jump · tap the screen on mobile", over: "Hit a bug!", drunk: "coffees consumed",
    },
    cloud: {
      desc: "Climb as high as you can, from dusk to night.", aria: "Cloud Jump game. Press space to start, left and right arrows to move.", stars: "Stars",
      how: ["Jump as high as you can, from dusk to night. Collect", "stars", "(+50), and watch out: gray clouds hold you only once!"],
      tip: "← → or move the mouse · slide your finger on mobile", over: "You fell!", got: "stars collected",
    },
  },
};

export const dict = { id, en };
/** Alamat halaman sesuai bahasa: versi Inggris berada di bawah /en. */
export const localPath = (lang: Lang, path: string) => (lang === "en" ? `/en${path === "/" ? "" : path}` : path);
/** Pasangan alamat kedua bahasa untuk mesin pencari. */
export const alternates = (lang: Lang, path: string) => ({
  canonical: localPath(lang, path),
  languages: { id: path, en: localPath("en", path), "x-default": path },
});
/** Gambar yang muncul saat link dibagikan (public/og). Nama dan profesi tertulis di gambarnya, jadi buat ulang bila berubah. */
export const shareImage = (lang: Lang) => ({ url: `/og/${lang}.jpg`, width: 1200, height: 630, alt: "Ilyas Kalamullah, Full-Stack Developer" });
