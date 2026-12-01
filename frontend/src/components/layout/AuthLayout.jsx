import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { BREWLY_EASE } from "../../utils/motionVariants";
import MaskedText from "../common/MaskedText";
import ThemeToggle from "../common/ThemeToggle";
import brewlyLogo from "../../assets/images/brewly-logo.png";

const AUTH_DECORATIVE_IMAGE =
  "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=85";

export default function AuthLayout({
  title,
  subtitle,
  children,
  decorativeAlt = "Warm espresso and cafe ambiance",
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-[#fff8f5] dark:bg-[#160e0b] text-[#3b2116] dark:text-[#f3e6df] grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] transition-colors duration-300">
      {/* Left Brand & Atmospheric Cafe Panel */}
      <aside className="relative hidden lg:flex flex-col items-center justify-center overflow-hidden bg-[#2b150c] text-white px-12 py-12">
        {!imageFailed && (
          <motion.img
            src={AUTH_DECORATIVE_IMAGE}
            alt={decorativeAlt}
            onError={() => setImageFailed(true)}
            initial={prefersReducedMotion ? undefined : { scale: 1.08 }}
            animate={prefersReducedMotion ? undefined : { scale: 1 }}
            transition={{ duration: 1.2, ease: BREWLY_EASE }}
            className="absolute inset-0 w-full h-full object-cover opacity-65"
          />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#231009]/80 via-[#2c150c]/60 to-[#231009]/85"
        />

        {/* Subtle Breathing Lavender Glow */}
        {!prefersReducedMotion && (
          <motion.div
            aria-hidden="true"
            animate={{ opacity: [0.22, 0.42, 0.22], scale: [1, 1.08, 1] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute w-96 h-96 rounded-full bg-[#a66bc0]/25 blur-3xl pointer-events-none"
          />
        )}

        {/* Pale Lavender Organic Wave Divider */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 800"
          preserveAspectRatio="none"
          className="absolute top-0 right-0 h-full w-20 xl:w-24 pointer-events-none z-10"
        >
          <path
            d="M40,0 C95,180 -10,360 55,540 C95,655 55,745 35,800 L120,800 L120,0 Z"
            className="fill-[#e5cef0] dark:fill-[#4a2f59] transition-colors duration-300"
          />
          <path
            d="M62,0 C112,185 15,365 75,545 C110,655 78,745 58,800 L120,800 L120,0 Z"
            className="fill-[#fff8f5] dark:fill-[#160e0b] transition-colors duration-300"
          />
        </svg>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: BREWLY_EASE }}
          className="relative z-20 max-w-sm text-center pr-8"
        >
          <Link to="/" className="inline-flex flex-col items-center gap-3 group">
            <motion.img
              src={brewlyLogo}
              alt="BREWLY — Café Discovery Platform"
              animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="w-44 h-44 xl:w-52 xl:h-52 object-contain drop-shadow-[0_14px_30px_rgba(0,0,0,0.45)] group-hover:scale-[1.03] transition-transform duration-200"
            />
          </Link>

          <p className="mt-4 text-base font-medium text-[#f5e7df] leading-relaxed">
            Discover &bull; Save &bull; Experience
            <br />
            Your Favourite Cafes
          </p>
        </motion.div>
      </aside>

      {/* Right Form Panel */}
      <main className="flex flex-col justify-between px-5 sm:px-10 lg:px-16 py-6 sm:py-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="group inline-flex items-center gap-2 text-sm font-medium text-[#6e564c] dark:text-[#bfa69b] hover:text-[#492515] dark:hover:text-[#f7ece6] transition-colors"
          >
            <ArrowLeft
              size={16}
              className="transition-transform duration-200 group-hover:-translate-x-1"
            />
            <span>Back to Home</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="lg:hidden inline-flex items-center gap-2 text-[#492515] dark:text-[#f7ece6]"
            >
              <img
                src={brewlyLogo}
                alt="BREWLY logo"
                className="w-9 h-9 object-contain"
              />
              <span className="font-display text-xl font-extrabold tracking-wide">
                BREWLY
              </span>
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.38, ease: BREWLY_EASE }}
          className="w-full max-w-[420px] mx-auto my-auto py-8"
        >
          <div className="text-center mb-7">
            <h1 className="font-display text-[32px] sm:text-[36px] font-extrabold text-[#492515] dark:text-[#f8ede7] leading-tight m-0">
              <MaskedText delay={0.04}>{title}</MaskedText>
            </h1>
            {subtitle && (
              <p className="mt-2 text-sm sm:text-[15px] text-[#6e564c] dark:text-[#bfa69b] m-0">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </motion.div>

        <div className="text-center text-xs text-[#8b7368] dark:text-[#9c8276]">
          BREWLY &mdash; Discover. Explore. Sip.
        </div>
      </main>
    </div>
  );
}
