import { motion } from "framer-motion";

/**
 * Logo JanjiCare (versi vektor dari logo 3D tim): hati, sosok pasien, cincin perawatan,
 * tanda plus, dan tiga garis "kilau". Warna mengikuti variabel CSS agar ikut mode gelap:
 *   --logo-dark  (plum #4A3F4B, terang di mode gelap)
 *   --logo-pink  (pink #D4A2BF)
 */
const DARK = "var(--logo-dark)";
const PINK = "var(--logo-pink)";
const COLOR_VARS = "[--logo-dark:#4A3F4B] [--logo-pink:#D4A2BF] dark:[--logo-dark:#F0D9E4] dark:[--logo-pink:#D9A9C5]";

export const LOGO_PATHS = {
  sparks: [[26, 5, 30, 17], [9, 15, 18, 22], [3, 33, 15, 34]],
  heart: "M64 108 C 44 92, 30 76, 30 54 C 30 38, 40 27, 53 27 C 60 27, 65 31, 68 38 C 72 36, 79 34, 87 35 C 97 36, 104 45, 102 58 C 100 76, 86 92, 64 108 Z",
  body: "M52 86 C 52 73, 60 66, 70 65 C 79 64, 86 61, 92 55 C 95 51, 100 51, 101 55 C 102 60, 97 67, 90 72 C 83 77, 76 79, 73 86 Z",
  ring: "M22 77 C 5 84, 3 96, 22 100 C 52 106, 102 92, 133 48",
};

const ease = [0.22, 1, 0.36, 1];

/**
 * Simbol logo. `animate` = true memutar animasi "logo reveal" (dipakai intro landing page):
 * hati tergambar → sosok naik → cincin menyapu → plus berputar masuk → kilau muncul.
 */
export function LogoMark({ size = 36, animate = false, className = "", title }) {
  const a = (delay, extra = {}) =>
    animate ? { initial: extra.initial, animate: extra.animate, transition: { delay, duration: extra.duration ?? 0.6, ease } } : {};
  return (
    <svg viewBox="0 0 140 120" width={size * 1.17} height={size} className={`${COLOR_VARS} flex-shrink-0 overflow-visible ${className}`}
      role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : "true"}>
      <motion.path d={LOGO_PATHS.heart} fill="none" stroke={DARK} strokeWidth="12" strokeLinejoin="round" strokeLinecap="round"
        {...a(0.1, { initial: { pathLength: 0 }, animate: { pathLength: 1 }, duration: 0.9 })} />
      <motion.g {...a(0.75, { initial: { y: 16, opacity: 0 }, animate: { y: 0, opacity: 1 }, duration: 0.55 })}>
        <circle cx="79" cy="49" r="9" fill={PINK} />
        <path d={LOGO_PATHS.body} fill={PINK} />
      </motion.g>
      <motion.path d={LOGO_PATHS.ring} fill="none" stroke={PINK} strokeWidth="8" strokeLinecap="round"
        {...a(1.05, { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, duration: 0.7 })} />
      <motion.g fill={PINK} style={{ transformOrigin: "116px 17px", transformBox: "view-box" }}
        {...a(1.4, { initial: { scale: 0, rotate: -90 }, animate: { scale: 1, rotate: 0 }, duration: 0.55 })}>
        <rect x="101" y="11.5" width="30" height="11" rx="4.5" />
        <rect x="110.5" y="2" width="11" height="30" rx="4.5" />
      </motion.g>
      <g stroke={DARK} strokeWidth="5.5" strokeLinecap="round">
        {LOGO_PATHS.sparks.map(([x1, y1, x2, y2], i) => (
          <motion.line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            {...a(1.65 + i * 0.08, { initial: { pathLength: 0, opacity: 0 }, animate: { pathLength: 1, opacity: 1 }, duration: 0.3 })} />
        ))}
      </g>
    </svg>
  );
}

/** Wordmark "JanjiCare" dengan font serif bawaan aplikasi. */
export function Wordmark({ className = "text-2xl" }) {
  return <span className={`font-serif font-semibold tracking-tight text-ink dark:text-white ${className}`}>JanjiCare</span>;
}

/** Simbol saja, ukuran persegi (dipakai sidebar & layar TV). */
export function BrandMark({ size = 36, className = "" }) {
  return (
    <span aria-hidden="true" style={{ width: size, height: size }}
      className={`inline-flex items-center justify-center flex-shrink-0 ${className}`}>
      <LogoMark size={size * 0.82} />
    </span>
  );
}

export default function Brand({ size = 36, textClass = "text-2xl", className = "" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={size} />
      <Wordmark className={textClass} />
    </span>
  );
}
