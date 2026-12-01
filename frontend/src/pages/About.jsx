import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookmarkCheck,
  Clock,
  Compass,
  Heart,
  Map as MapIcon,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import Navbar from "../components/layout/Navbar";
import MagneticButton from "../components/common/MagneticButton";
import MaskedText from "../components/common/MaskedText";
import TiltCard from "../components/common/TiltCard";
import {
  BREWLY_EASE,
  fadeScaleCard,
  fadeUpItem,
  staggerContainer,
} from "../utils/motionVariants";
import brewlyLogo from "../assets/images/brewly-logo.png";

const CORE_CAPABILITIES = [
  {
    icon: Compass,
    title: "Location-Based Cafe Discovery",
    description:
      "Search by neighbourhood, city, or current GPS coordinates to uncover nearby coffee spots without switching across multiple apps.",
  },
  {
    icon: MapIcon,
    title: "Interactive Map & List Views",
    description:
      "Browse cafes side-by-side on an interactive OpenStreetMap powered by Leaflet with custom pins, live distance, and quick previews.",
  },
  {
    icon: Clock,
    title: "Verified Place Details & Hours",
    description:
      "View authentic outlet ratings, review counts, street addresses, opening hours, official websites, and one-tap Google Maps directions.",
  },
  {
    icon: Heart,
    title: "Personal Favourites Collection",
    description:
      "Save your go-to study cafes, brunch corners, and weekend roasteries in one curated collection synced to your account.",
  },
  {
    icon: MessageSquareHeart,
    title: "Community Reviews & Ratings",
    description:
      "Read honest member experiences and publish, edit, or manage your own 1-to-5 star reviews for every cafe you visit.",
  },
  {
    icon: BookmarkCheck,
    title: "Recently Viewed & Preferences",
    description:
      "Keep a history of places you explored and customize your cafe vibe preferences from your personal BREWLY profile.",
  },
];

const WORKFLOW_PILLARS = [
  {
    step: "01",
    title: "Discover",
    copy: "Search any locality or tap Near Me to explore cafes around you with smart filters.",
  },
  {
    step: "02",
    title: "Explore",
    copy: "Inspect real outlet details, photos, ratings, opening hours, and map pins.",
  },
  {
    step: "03",
    title: "Sip & Save",
    copy: "Bookmark your favourites, leave a review, and build your personal cafe trail.",
  },
];

export default function About() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-[#fff8f5] dark:bg-[#160e0b] text-[#3b2116] dark:text-[#f3e6df] flex flex-col transition-colors duration-300">
      <Navbar />

      <main className="flex-1">
        {/* HERO BANNER */}
        <section className="relative overflow-hidden border-b border-[#efe2dc] dark:border-[#34221b] brewly-banner-gradient">
          <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] items-center gap-10">
            <motion.div
              variants={staggerContainer(0.08, 0.03)}
              initial="hidden"
              animate="visible"
            >
              <motion.div
                variants={fadeUpItem}
                className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.22em] uppercase text-[#8b4c32] dark:text-[#dca589] mb-3"
              >
                <Sparkles
                  size={14}
                  className="text-[#a66bc0] dark:text-[#d2a3e8]"
                />
                <span>ABOUT BREWLY</span>
              </motion.div>

              <h1 className="font-display text-[36px] sm:text-[48px] lg:text-[54px] font-extrabold text-[#492515] dark:text-[#f8ede7] leading-[1.08] m-0">
                <MaskedText delay={0.04}>Discover. Explore.&nbsp;</MaskedText>
                <MaskedText delay={0.14}>
                  <em className="italic font-bold text-[#a66bc0] dark:text-[#d5a8ec]">
                    Sip.
                  </em>
                </MaskedText>
              </h1>

              <motion.p
                variants={fadeUpItem}
                className="mt-4 text-[16px] sm:text-[17.5px] leading-[1.65] text-[#4a3730] dark:text-[#d7c2b7] max-w-[580px]"
              >
                Finding the right cafe—especially in an unfamiliar neighbourhood—often
                means jumping between scattered maps, review threads, and listings.
                BREWLY brings location-based cafe discovery, interactive mapping,
                verified place details, and your personal favourites together in one
                warm, focused experience.
              </motion.p>

              <motion.div
                variants={fadeUpItem}
                className="mt-7 flex flex-wrap items-center gap-3.5"
              >
                <MagneticButton
                  type="button"
                  className="inline-block rounded-full"
                >
                  <Link
                    to="/explore"
                    className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-gradient-to-r from-[#8d4b2c] to-[#683218] hover:from-[#7a3f24] hover:to-[#562812] dark:from-[#a85b37] dark:to-[#7b3e21] text-white text-sm sm:text-[15px] font-semibold shadow-[0_8px_22px_rgba(116,61,35,0.22)] transition-colors"
                  >
                    <span>Explore Cafes</span>
                    <ArrowRight
                      size={17}
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                </MagneticButton>

                <Link
                  to="/signup"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#fffaf8] dark:bg-[#241712] hover:bg-[#f5eae4] dark:hover:bg-[#31201a] border border-[#ead9d2] dark:border-[#3f2a22] text-sm font-semibold text-[#492515] dark:text-[#f2dfd6] transition-colors"
                >
                  Create Free Account
                </Link>
              </motion.div>
            </motion.div>

            {/* Emblem Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.1, ease: BREWLY_EASE }}
              className="relative flex items-center justify-center"
            >
              <div className="relative w-64 h-64 sm:w-76 sm:h-76 flex items-center justify-center">
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 38,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="absolute inset-0 rounded-full border border-dashed border-[#cfa7e2]/70 dark:border-[#9d6ab6]/45"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-5 rounded-full bg-[#ead8f0]/65 dark:bg-[#3a2644]/65 blur-xl"
                />
                <motion.img
                  src={brewlyLogo}
                  alt="BREWLY — Discover. Explore. Sip."
                  animate={
                    prefersReducedMotion ? undefined : { y: [0, -7, 0] }
                  }
                  transition={{
                    duration: 5.2,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="relative z-10 w-52 h-52 sm:w-64 sm:h-64 object-contain drop-shadow-[0_18px_36px_rgba(73,37,21,0.18)]"
                />
              </div>
            </motion.div>
          </div>
        </section>

        {/* HOW BREWLY WORKS */}
        <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10 pt-12 pb-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4, ease: BREWLY_EASE }}
            className="text-center max-w-2xl mx-auto mb-8"
          >
            <h2 className="font-display text-[28px] sm:text-[34px] font-bold text-[#492515] dark:text-[#f7ece6] m-0">
              <MaskedText inView>How BREWLY Works</MaskedText>
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#6e564c] dark:text-[#bfa69b] m-0">
              Three simple steps from craving coffee to finding your new favourite spot.
            </p>
          </motion.div>

          <motion.div
            variants={staggerContainer(0.09, 0.04)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-5"
          >
            {WORKFLOW_PILLARS.map(({ step, title, copy }) => (
              <TiltCard
                key={step}
                maxTilt={3.5}
                variants={fadeScaleCard}
                className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-6 shadow-[0_6px_18px_rgba(73,37,21,0.05)]"
              >
                <span className="relative z-20 inline-flex items-center justify-center px-3 py-1 rounded-full bg-[#ead8f0] dark:bg-[#3a2644] text-[#492515] dark:text-[#f2e4f7] text-xs font-bold tracking-wider mb-3">
                  STEP {step}
                </span>
                <h3 className="relative z-20 font-display text-2xl font-bold text-[#492515] dark:text-[#f7ece6] mb-2">
                  {title}
                </h3>
                <p className="relative z-20 text-sm text-[#5e4438] dark:text-[#c7afa3] leading-relaxed m-0">
                  {copy}
                </p>
              </TiltCard>
            ))}
          </motion.div>
        </section>

        {/* CORE CAPABILITIES */}
        <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4, ease: BREWLY_EASE }}
            className="flex flex-wrap items-end justify-between gap-4 mb-7"
          >
            <div>
              <h2 className="font-display text-[28px] sm:text-[34px] font-bold text-[#492515] dark:text-[#f7ece6] inline-flex items-center gap-2.5 m-0">
                <MaskedText inView>Platform Capabilities</MaskedText>
                <Sparkles
                  size={20}
                  className="text-[#a66bc0] dark:text-[#d2a3e8]"
                />
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-[#6e564c] dark:text-[#bfa69b] m-0">
                Built with real Google Places data, OpenStreetMap, and secure account sync.
              </p>
            </div>
          </motion.div>

          <motion.div
            variants={staggerContainer(0.07, 0.03)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {CORE_CAPABILITIES.map(({ icon: Icon, title, description }) => (
              <TiltCard
                key={title}
                maxTilt={3.5}
                variants={fadeScaleCard}
                className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-6 shadow-[0_6px_18px_rgba(73,37,21,0.05)] flex flex-col gap-3"
              >
                <div className="relative z-20 w-11 h-11 rounded-full bg-[#f4eaf8] dark:bg-[#3a2644] text-[#743d23] dark:text-[#e4c6f2] flex items-center justify-center">
                  <Icon size={20} />
                </div>
                <h3 className="relative z-20 font-display text-xl font-bold text-[#492515] dark:text-[#f7ece6] m-0">
                  {title}
                </h3>
                <p className="relative z-20 text-sm text-[#5e4438] dark:text-[#c7afa3] leading-relaxed m-0">
                  {description}
                </p>
              </TiltCard>
            ))}
          </motion.div>
        </section>

        {/* TRUST & ATTRIBUTION FOOTER CARD */}
        <section className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-10 pb-14">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.4, ease: BREWLY_EASE }}
            className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-6 sm:p-8 shadow-[0_6px_18px_rgba(73,37,21,0.05)] flex flex-col md:flex-row md:items-center justify-between gap-6"
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-[#f4eaf8] dark:bg-[#3a2644] text-[#743d23] dark:text-[#e4c6f2] flex items-center justify-center shrink-0">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-[#492515] dark:text-[#f7ece6] m-0">
                  Authentic Data &amp; Privacy First
                </h3>
                <p className="mt-1 text-sm text-[#6e564c] dark:text-[#bfa69b] max-w-2xl m-0">
                  Cafe listings, ratings, opening hours, and photos are sourced directly
                  from Google Places API (New) via secure server-side requests, while
                  interactive maps use OpenStreetMap with full attribution.
                </p>
              </div>
            </div>

            <MagneticButton type="button" className="shrink-0 rounded-full">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#743d23] hover:bg-[#5c2e19] dark:bg-[#9c5332] dark:hover:bg-[#824225] text-white text-sm font-semibold transition-colors"
              >
                <span>Start Exploring</span>
                <ArrowRight size={16} />
              </Link>
            </MagneticButton>
          </motion.div>
        </section>
      </main>
    </div>
  );
}
