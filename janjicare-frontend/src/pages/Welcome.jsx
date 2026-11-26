import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import Head from "@/components/Head";
import Brand from "@/components/Brand";
import IntroReveal from "@/components/landing/IntroReveal";

/* Ikon garis sederhana */
const Icon = ({ d, className = "w-6 h-6" }) => (
  <svg className={className} fill="none" stroke="currentColor" strokeWidth="1.6" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d={d} />
  </svg>
);
const ArrowIcon = () => <Icon className="w-4 h-4" d="M7 17L17 7M17 7H8M17 7v9" />;

/* ---------- Animasi ---------- */
const EASE = [0.22, 1, 0.36, 1];
const MLink = (motion.create ?? motion)(Link);
/** Umpan balik klik/sentuh: tombol sedikit mengecil saat ditekan. */
const tap = { whileTap: { scale: 0.95 }, whileHover: { y: -2 }, transition: { type: "spring", stiffness: 500, damping: 30 } };

/** Muncul saat di-scroll ke layar (sekali). */
function Reveal({ children, delay = 0, y = 28, className = "", as = "div" }) {
  const C = motion[as];
  return (
    <C className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }} transition={{ duration: 0.7, delay, ease: EASE }}>
      {children}
    </C>
  );
}
const listParent = { hidden: {}, show: { transition: { staggerChildren: 0.12 } } };
const listChild = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } } };

const SERVICES = [
  {
    title: "Cari dokter",
    text: "Lihat dokter yang berpraktik, spesialisasinya, dan jadwal yang dibuka klinik.",
    to: "/register",
    action: "Lihat dokter",
    icon: "M21 21l-5.2-5.2M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z",
  },
  {
    title: "Buat janji temu",
    text: "Pilih tanggal dan sesi yang masih memiliki kuota, lalu tulis keluhan Anda.",
    to: "/register",
    action: "Pesan jadwal",
    icon: "M8 7V3m8 4V3M4 11h16M5 21h14a1 1 0 001-1V7a1 1 0 00-1-1H5a1 1 0 00-1 1v13a1 1 0 001 1z",
  },
  {
    title: "Pantau antrean",
    text: "Setelah check-in, nomor antrean muncul di akun Anda dan di layar ruang tunggu.",
    to: "/queue/tv",
    action: "Buka layar antrean",
    icon: "M4 6h16M4 12h16M4 18h9",
  },
];

const STEPS = [
  { no: "01", title: "Daftar akun pasien", text: "Cukup nama, email, dan kata sandi." },
  { no: "02", title: "Pilih dokter & sesi", text: "Kuota setiap sesi terlihat sebelum Anda memesan." },
  { no: "03", title: "Konfirmasi dari klinik", text: "Petugas atau dokter mengonfirmasi janji temu Anda." },
  { no: "04", title: "Check-in & dipanggil", text: "Nomor antrean dibuat otomatis saat Anda check-in." },
];

/**
 * Kartu layanan. Di ponsel: geser (swipe) ke samping, kartu yang aktif membesar
 * dan titik penanda ikut berpindah. Di layar lebar: grid 3 kolom yang muncul bergantian.
 */
function ServiceCards() {
  const scroller = useRef(null);
  const [active, setActive] = useState(0);
  const reduce = useReducedMotion();
  const [narrow, setNarrow] = useState(() => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setNarrow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const onScroll = () => {
    const el = scroller.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const card = el.firstElementChild;
    const step = card ? card.getBoundingClientRect().width + 24 : el.clientWidth;
    setActive(Math.min(SERVICES.length - 1, Math.round(el.scrollLeft / step)));
  };
  const goTo = (i) => {
    const el = scroller.current;
    const card = el?.children[i];
    if (el && card) el.scrollTo({ left: card.offsetLeft - el.offsetLeft - 20, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <>
      <motion.div ref={scroller} onScroll={onScroll} data-testid="services-swipe"
        className="mt-14 -mx-5 px-5 flex md:grid md:grid-cols-3 gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory md:mx-0 md:px-0 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        variants={listParent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}
        aria-label="Layanan JanjiCare, geser untuk melihat lainnya">
        {SERVICES.map((s, i) => (
          <motion.div key={s.title} variants={listChild} className="snap-center shrink-0 w-[82%] sm:w-[60%] md:w-auto flex">
            <motion.article animate={{ scale: narrow && active !== i ? 0.94 : 1, opacity: narrow && active !== i ? 0.75 : 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 26 }} whileTap={{ scale: 0.97 }}
              className="w-full flex flex-col bg-heather/40 dark:bg-slate-900 rounded-[1.5rem] p-8 border border-heather dark:border-slate-800 transition-shadow hover:shadow-[0_18px_40px_-24px_rgba(74,63,75,0.5)]">
              <motion.span className="w-12 h-12 rounded-full bg-white dark:bg-slate-800 text-plum dark:text-heather flex items-center justify-center"
                whileHover={{ rotate: -8, scale: 1.08 }}>
                <Icon d={s.icon} />
              </motion.span>
              <h3 className="mt-8 text-2xl font-medium text-ink dark:text-white">{s.title}</h3>
              <p className="mt-3 leading-relaxed text-gray-600 dark:text-slate-400 flex-1">{s.text}</p>
              <MLink to={s.to} {...tap} className="mt-8 self-start inline-flex items-center gap-1.5 text-sm font-semibold text-ink dark:text-white hover:text-plum">
                {s.action} <ArrowIcon />
              </MLink>
            </motion.article>
          </motion.div>
        ))}
      </motion.div>
      {/* Penanda posisi geser (ponsel) */}
      <div className="mt-6 flex justify-center gap-2 md:hidden">
        {SERVICES.map((s, i) => (
          <button key={s.title} type="button" onClick={() => goTo(i)} aria-label={`Tampilkan layanan ${s.title}`} aria-current={active === i}
            className="h-2.5 rounded-full bg-decant/50 overflow-hidden" style={{ width: active === i ? 28 : 10, transition: "width .35s cubic-bezier(.22,1,.36,1)" }}>
            {active === i && <motion.span layoutId="svc-dot" className="block h-full w-full rounded-full bg-plum dark:bg-heather" />}
          </button>
        ))}
      </div>
    </>
  );
}

export default function Welcome({ auth }) {
  const [dark, setDark] = useState(() => {
    try { return JSON.parse(localStorage.getItem("darkMode") || "false"); } catch { return false; }
  });
  useEffect(() => {
    try { localStorage.setItem("darkMode", JSON.stringify(dark)); } catch { /* abaikan */ }
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const [introDone, setIntroDone] = useState(false);
  const reduce = useReducedMotion();

  // Garis progres di atas halaman saat di-scroll
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  // Parallax ringan foto hero
  const heroRef = useRef(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroImgY = useTransform(heroProgress, [0, 1], reduce ? [0, 0] : [0, 60]);

  const loggedIn = !!auth?.user;
  const primaryTo = loggedIn ? "/dashboard" : "/register";
  const heroIn = (delay) => ({
    initial: { opacity: 0, y: 26 },
    animate: introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 26 },
    transition: { duration: 0.75, delay, ease: EASE },
  });

  return (
    <div className="min-h-screen bg-cream dark:bg-slate-950 text-gray-700 dark:text-slate-300">
      <Head title="Janji Temu Klinik" />
      <IntroReveal onDone={() => setIntroDone(true)} />
      <motion.div aria-hidden="true" style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-plum dark:bg-heather" />

      {/* Navigasi */}
      <header className="max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between">
        <Link to="/" aria-label="JanjiCare — beranda"><Brand size={34} textClass="text-2xl" /></Link>
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-gray-600 dark:text-slate-400" aria-label="Navigasi utama">
          <a href="#layanan" className="hover:text-ink dark:hover:text-white">Layanan</a>
          <a href="#cara-kerja" className="hover:text-ink dark:hover:text-white">Cara Kerja</a>
          <Link to="/queue/tv" className="hover:text-ink dark:hover:text-white">Layar Antrean</Link>
        </nav>
        <div className="flex items-center gap-2">
          <motion.button type="button" onClick={() => setDark(!dark)} aria-label={dark ? "Gunakan mode terang" : "Gunakan mode gelap"}
            whileTap={{ scale: 0.85 }}
            className="hidden sm:inline-flex p-2 rounded-full text-gray-500 hover:bg-white dark:hover:bg-slate-800">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={dark ? "sun" : "moon"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.25 }}>
                <Icon className="w-5 h-5" d={dark ? "M12 3v1m0 16v1m9-9h-1M4 12H3m15.4 6.4l-.7-.7M6.3 6.3l-.7-.7m12.8 0l-.7.7M6.3 17.7l-.7.7M16 12a4 4 0 11-8 0 4 4 0 018 0z" : "M20.4 15.4A9 9 0 018.6 3.6 9 9 0 1020.4 15.4z"} />
              </motion.span>
            </AnimatePresence>
          </motion.button>
          {!loggedIn && <MLink to="/login" {...tap} className="px-4 py-2 text-sm font-semibold text-gray-700 hover:text-ink dark:text-slate-300 dark:hover:text-white">Masuk</MLink>}
          <MLink to={primaryTo} {...tap} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-semibold border border-ink/80 text-ink hover:bg-ink hover:text-cream dark:border-heather dark:text-heather dark:hover:bg-heather dark:hover:text-ink transition-colors">
            {loggedIn ? "Buka Dasbor" : "Daftar"} <ArrowIcon />
          </MLink>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section ref={heroRef} className="max-w-7xl mx-auto px-5 sm:px-8 pt-8 pb-20 lg:pt-14 lg:pb-28 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <motion.span {...heroIn(0)} className="inline-block px-3 py-1 rounded-full border border-decant text-[11px] font-semibold uppercase tracking-[0.18em] text-moon dark:text-decant">
              Janji temu klinik
            </motion.span>
            <motion.h1 {...heroIn(0.08)} className="mt-6 text-5xl sm:text-6xl xl:text-7xl font-medium leading-[1.04] text-ink dark:text-white">
              Datang ke klinik <em className="italic text-plum dark:text-heather">sesuai jadwal</em>, bukan menunggu giliran.
            </motion.h1>
            <motion.p {...heroIn(0.18)} className="mt-7 text-lg leading-relaxed text-gray-600 dark:text-slate-400 max-w-lg">
              Pesan sesi praktik dokter, lakukan check-in saat tiba, dan lihat nomor antrean Anda langsung dari ponsel.
            </motion.p>
            <motion.div {...heroIn(0.28)} className="mt-10 flex flex-wrap items-center gap-4">
              <MLink to={primaryTo} {...tap} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold bg-ink text-cream hover:bg-plum dark:bg-heather dark:text-ink dark:hover:bg-white transition-colors">
                {loggedIn ? "Buka Dasbor" : "Buat Janji Temu"} <ArrowIcon />
              </MLink>
              <motion.a href="#cara-kerja" {...tap} className="font-semibold text-ink dark:text-white underline underline-offset-[6px] decoration-decant hover:decoration-plum">
                Lihat cara kerjanya
              </motion.a>
            </motion.div>
          </div>
          <div className="lg:col-span-6 relative">
            <motion.div className="relative overflow-hidden rounded-[2rem] bg-heather aspect-[4/3.4]"
              initial={{ clipPath: "inset(12% 12% 12% 12% round 2rem)" }}
              animate={introDone ? { clipPath: "inset(0% 0% 0% 0% round 2rem)" } : undefined}
              transition={{ duration: 1, ease: EASE, delay: 0.1 }}>
              <motion.img src="/image/perawat1.jpg" alt="Perawat mendampingi pasien di lorong klinik"
                style={{ y: heroImgY }} initial={{ scale: 1.12 }} animate={introDone ? { scale: 1 } : undefined} transition={{ duration: 1.4, ease: EASE }}
                className="absolute inset-x-0 -top-[12%] w-full h-[124%] object-cover" width="500" height="500" fetchpriority="high" />
            </motion.div>
            <motion.div className="hidden sm:block absolute -bottom-6 -left-6 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-slate-800 px-6 py-5 max-w-[15rem]"
              initial={{ opacity: 0, y: 30, rotate: -4 }} animate={introDone ? { opacity: 1, y: 0, rotate: 0 } : undefined}
              transition={{ type: "spring", stiffness: 160, damping: 16, delay: 0.7 }}>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-moon">Setelah check-in</p>
              <p className="mt-1 font-serif text-lg leading-snug text-ink dark:text-white">Nomor antrean langsung tampil di akun Anda.</p>
            </motion.div>
          </div>
        </section>

        {/* Tentang */}
        <section className="bg-white dark:bg-slate-900 border-y border-gray-200 dark:border-slate-800 overflow-hidden">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 order-2 lg:order-1">
              <motion.div className="overflow-hidden rounded-[1.5rem] aspect-square max-w-md"
                initial={{ opacity: 0, x: -50, rotate: -3 }} whileInView={{ opacity: 1, x: 0, rotate: 0 }}
                viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.9, ease: EASE }}>
                <motion.img src="/image/hospital.jpg" alt="Gedung fasilitas kesehatan" loading="lazy"
                  initial={{ scale: 1.2 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EASE }}
                  whileHover={{ scale: 1.04 }}
                  className="w-full h-full object-cover" width="736" height="736" />
              </motion.div>
            </div>
            <div className="lg:col-span-7 order-1 lg:order-2">
              <Reveal as="span" className="inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-moon dark:text-decant">• Tentang JanjiCare</Reveal>
              <Reveal as="p" delay={0.08} className="mt-6 font-serif text-3xl sm:text-4xl leading-snug text-ink dark:text-white">
                JanjiCare dibuat agar setiap kunjungan terasa terencana — dari memilih dokter sampai dipanggil ke ruang periksa.
              </Reveal>
              <Reveal as="p" delay={0.16} className="mt-6 text-lg leading-relaxed text-gray-600 dark:text-slate-400 max-w-2xl">
                Pasien, dokter, dan petugas klinik melihat jadwal dan antrean yang sama. Pasien tahu kapan harus datang,
                dokter tahu siapa pasien berikutnya, dan petugas tidak perlu mencatat antrean secara manual.
              </Reveal>
              <Reveal delay={0.24}>
                <MLink to={primaryTo} {...tap} className="mt-9 inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold border border-gray-300 dark:border-slate-700 text-ink dark:text-white hover:border-ink dark:hover:border-heather transition-colors">
                  Mulai sekarang <ArrowIcon />
                </MLink>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Layanan */}
        <section id="layanan" className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 overflow-hidden md:overflow-visible">
          <Reveal className="text-center max-w-2xl mx-auto">
            <span className="inline-block px-3 py-1 rounded-full border border-decant text-[11px] font-semibold uppercase tracking-[0.18em] text-moon dark:text-decant">Layanan</span>
            <h2 className="mt-5 text-4xl sm:text-5xl font-medium text-ink dark:text-white">Semua dalam satu alur</h2>
          </Reveal>
          <ServiceCards />
        </section>

        {/* Cara kerja */}
        <section id="cara-kerja" className="bg-ink text-gray-300">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28 grid lg:grid-cols-12 gap-12">
            <Reveal className="lg:col-span-4">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-decant">• Cara kerja</span>
              <h2 className="mt-5 text-4xl sm:text-5xl font-medium text-white leading-tight">Empat langkah sampai diperiksa.</h2>
              <MLink to={primaryTo} {...tap} className="mt-10 inline-flex items-center gap-2 px-6 py-3 rounded-full font-semibold bg-heather text-ink hover:bg-white transition-colors">
                {loggedIn ? "Buka Dasbor" : "Daftar sebagai pasien"} <ArrowIcon />
              </MLink>
            </Reveal>
            <motion.ol className="lg:col-span-8 grid sm:grid-cols-2 gap-x-10"
              variants={listParent} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.2 }}>
              {STEPS.map((s) => (
                <motion.li key={s.no} variants={listChild} className="relative py-8">
                  <motion.span aria-hidden="true" className="absolute left-0 top-0 h-px w-full origin-left bg-white/15"
                    variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.8, ease: EASE } } }} />
                  <span className="font-serif text-decant text-xl">{s.no}</span>
                  <h3 className="mt-3 text-2xl font-medium text-white">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-gray-400">{s.text}</p>
                </motion.li>
              ))}
            </motion.ol>
          </div>
        </section>

        {/* Ajakan */}
        <section className="max-w-7xl mx-auto px-5 sm:px-8 py-20 lg:py-28">
          <motion.div className="rounded-[2rem] bg-heather dark:bg-mauve-800 px-8 py-14 sm:px-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8"
            initial={{ opacity: 0, scale: 0.94 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.7, ease: EASE }}>
            <h2 className="text-3xl sm:text-4xl font-medium text-ink dark:text-white max-w-xl leading-snug">
              Siap membuat janji temu pertama Anda?
            </h2>
            <div className="flex flex-wrap gap-3">
              <MLink to={primaryTo} {...tap} className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold bg-ink text-cream hover:bg-plum transition-colors">
                {loggedIn ? "Buka Dasbor" : "Daftar gratis"} <ArrowIcon />
              </MLink>
              {!loggedIn && (
                <MLink to="/login" {...tap} className="inline-flex items-center px-7 py-3.5 rounded-full font-semibold border border-ink/30 text-ink dark:text-white dark:border-white/30 hover:border-ink">
                  Saya sudah punya akun
                </MLink>
              )}
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-gray-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 grid sm:grid-cols-4 gap-8 text-sm">
          <div className="sm:col-span-2">
            <Brand size={30} textClass="text-xl" />
            <p className="mt-4 text-gray-500 max-w-sm leading-relaxed">Sistem janji temu dan antrean klinik.</p>
          </div>
          <div>
            <p className="font-semibold text-ink dark:text-white mb-3">Akun</p>
            <ul className="space-y-2 text-gray-500">
              <li><Link to="/login" className="hover:text-ink dark:hover:text-white">Masuk</Link></li>
              <li><Link to="/register" className="hover:text-ink dark:hover:text-white">Daftar pasien</Link></li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-ink dark:text-white mb-3">Klinik</p>
            <ul className="space-y-2 text-gray-500">
              <li><Link to="/queue/tv" className="hover:text-ink dark:hover:text-white">Layar antrean</Link></li>
              <li><a href="mailto:support@janjicare.com" className="hover:text-ink dark:hover:text-white">support@janjicare.com</a></li>
            </ul>
          </div>
        </div>
        <p className="border-t border-gray-200 dark:border-slate-800 py-5 text-center text-xs text-gray-400">© {new Date().getFullYear()} JanjiCare</p>
      </footer>
    </div>
  );
}
