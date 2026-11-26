import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LogoMark } from "@/components/Brand";

const KEY = "janjicare-intro-seen";
const DURATION_MS = 2700;

function alreadySeen() {
  try { return sessionStorage.getItem(KEY) === "1"; } catch { return false; }
}
function markSeen() {
  try { sessionStorage.setItem(KEY, "1"); } catch { /* penyimpanan diblokir: abaikan */ }
}

/**
 * Intro "logo reveal" ±2,7 detik di landing page: bagian logo muncul satu per satu,
 * lalu tirai terangkat ke landing page. Hanya sekali per sesi browser, bisa dilewati
 * (tombol / Esc), dan dilewati otomatis bila pengguna memilih "kurangi gerakan".
 */
export default function IntroReveal({ onDone }) {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(() => !alreadySeen());

  useEffect(() => {
    if (!show || reduce) { setShow(false); onDone?.(); return undefined; }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const finish = () => setShow(false);
    const t = setTimeout(finish, DURATION_MS);
    const onKey = (e) => { if (e.key === "Escape") finish(); };
    window.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); window.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show, reduce]);

  return (
    <AnimatePresence onExitComplete={() => { markSeen(); onDone?.(); }}>
      {show && !reduce && (
        <motion.div key="intro" data-testid="intro-reveal"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-heather dark:bg-slate-950"
          initial={{ opacity: 1 }} exit={{ y: "-100%", transition: { duration: 0.65, ease: [0.76, 0, 0.24, 1] } }}>
          <div className="flex items-center gap-4 sm:gap-6" aria-hidden="true">
            <LogoMark size={150} animate className="w-[96px] sm:w-[176px] h-auto" />
            <motion.span className="font-serif font-semibold tracking-tight text-ink dark:text-white text-5xl sm:text-7xl"
              initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 1.2, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
              JanjiCare
            </motion.span>
          </div>
          <motion.p className="mt-10 text-plum/80 dark:text-slate-400 text-lg sm:text-xl"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8, duration: 0.5 }}>
            Janji temu dan antrean klinik
          </motion.p>
          <button type="button" onClick={() => setShow(false)}
            className="absolute bottom-6 right-6 px-4 py-2 rounded-full text-sm font-semibold text-plum dark:text-heather hover:bg-white/60 dark:hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-plum">
            Lewati intro
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
