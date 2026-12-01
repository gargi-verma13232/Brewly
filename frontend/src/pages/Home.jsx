import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Coffee,
  MapPin,
  Search,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";

import Navbar from "../components/layout/Navbar";
import CafeCard from "../components/cafe/CafeCard";
import MagneticButton from "../components/common/MagneticButton";
import MaskedText from "../components/common/MaskedText";
import ShimmerSkeleton from "../components/common/ShimmerSkeleton";
import cafeService from "../services/cafeService";
import { getErrorMessage } from "../utils/errorHandler";
import {
  BREWLY_EASE,
  fadeUpItem,
  staggerContainer,
} from "../utils/motionVariants";
import brewlyLogo from "../assets/images/brewly-logo.png";

const HERO_DECORATIVE_IMAGE =
  "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=85";

const CATEGORY_SHORTCUTS = [
  { label: "Nearby", slug: "nearby", icon: MapPin },
  { label: "Top Rated", slug: "top-rated", icon: Coffee },
  { label: "Trending", slug: "trending", icon: TrendingUp },
  { label: "New Cafes", slug: "new-cafes", icon: Star },
];

export default function Home() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const heroImageY = useTransform(scrollYProgress, [0, 1], [0, -38]);
  const haloY = useTransform(scrollYProgress, [0, 1], [0, 26]);
  const haloRotate = useTransform(scrollYProgress, [0, 1], [0, 8]);

  const [search, setSearch] = useState("");
  const [cafes, setCafes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchFeatured() {
      try {
        const { cafes: results } = await cafeService.searchCafes(
          "cafes in South Delhi"
        );
        if (!active) return;
        setCafes(results.slice(0, 4));
        setError("");
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load featured cafes right now."));
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchFeatured();

    return () => {
      active = false;
    };
  }, [reloadTick]);

  function handleRetry() {
    setLoading(true);
    setError("");
    setReloadTick((prev) => prev + 1);
  }

  function handleSearch(event) {
    event.preventDefault();
    const trimmed = search.trim();
    if (trimmed) {
      navigate(`/explore?query=${encodeURIComponent(trimmed)}`);
    } else {
      navigate("/explore");
    }
  }

  function handleCategoryClick(categorySlug) {
    navigate(`/explore?category=${encodeURIComponent(categorySlug)}`);
  }

  return (
    <div className="min-h-screen bg-[#fff8f5] dark:bg-[#160e0b] text-[#3b2116] dark:text-[#f3e6df] flex flex-col transition-colors duration-300">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section
          ref={heroRef}
          className="relative overflow-hidden border-b border-[#f1e4de] dark:border-[#34221b] brewly-banner-gradient"
        >
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12 lg:py-14 grid grid-cols-1 lg:grid-cols-[1.03fr_0.97fr] items-center gap-10 lg:gap-12">
            {/* Left Content */}
            <motion.div
              variants={staggerContainer(0.08, 0.04)}
              initial="hidden"
              animate="visible"
              className="z-10"
            >
              <motion.div
                variants={fadeUpItem}
                className="inline-flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold tracking-[0.22em] uppercase text-[#8b4c32] dark:text-[#dca589] mb-4"
              >
                <Sparkles size={14} className="text-[#a66bc0] dark:text-[#d2a3e8]" />
                <span>DISCOVER. EXPLORE. SIP.</span>
              </motion.div>

              <h1 className="font-display text-[42px] sm:text-[54px] xl:text-[62px] font-extrabold leading-[1.05] text-[#492515] dark:text-[#f8ede7] tracking-[-0.01em] m-0">
                <MaskedText delay={0.05}>Find, Explore &amp;</MaskedText>
                <br />
                <MaskedText delay={0.14}>Experience&nbsp;</MaskedText>
                <MaskedText delay={0.22}>
                  <em className="italic font-bold text-[#a66bc0] dark:text-[#d5a8ec]">
                    Cafes
                  </em>
                </MaskedText>
              </h1>

              <motion.p
                variants={fadeUpItem}
                className="mt-4 mb-6 text-[16px] sm:text-[17.5px] leading-[1.6] text-[#4a3730] dark:text-[#d7c2b7] max-w-[495px]"
              >
                Discover nearby cafes, read reviews, save your favourites and
                find your next coffee destination.
              </motion.p>

              {/* Search Bar */}
              <motion.form
                variants={fadeUpItem}
                onSubmit={handleSearch}
                className="w-full max-w-[545px] bg-white dark:bg-[#241712] rounded-full p-1.5 pl-5 flex items-center gap-3 border border-[#efe2dc] dark:border-[#3d2921] shadow-[0_8px_24px_rgba(73,37,21,0.08)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.35)] focus-within:border-[#c8a3d8] dark:focus-within:border-[#a66bc0] focus-within:ring-2 focus-within:ring-[#ead8f0] dark:focus-within:ring-[#4c3059] transition-all"
              >
                <MapPin
                  size={20}
                  className="text-[#8b4c32] dark:text-[#d99f82] shrink-0"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Find your perfect coffee spot..."
                  aria-label="Search cafes by name or location"
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[15px] sm:text-[16px] text-[#492515] dark:text-[#f7ece6] placeholder:text-[#9c877e] dark:placeholder:text-[#8f7468]"
                />
                <MagneticButton
                  type="submit"
                  aria-label="Search cafes"
                  className="w-12 h-11 sm:w-14 sm:h-12 rounded-full bg-[#8a5136] hover:bg-[#743d23] dark:bg-[#a45b39] dark:hover:bg-[#8d4b2c] text-white flex items-center justify-center transition-colors shrink-0 shadow-xs"
                >
                  <Search size={19} strokeWidth={2.2} />
                </MagneticButton>
              </motion.form>

              {/* Category Shortcuts */}
              <motion.div
                variants={fadeUpItem}
                className="flex flex-wrap items-center gap-2.5 mt-4"
              >
                {CATEGORY_SHORTCUTS.map(({ label, slug, icon: Icon }) => (
                  <motion.button
                    key={slug}
                    type="button"
                    whileHover={{ y: -2.5, scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ duration: 0.18, ease: BREWLY_EASE }}
                    onClick={() => handleCategoryClick(slug)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#fffaf8] dark:bg-[#261914] hover:bg-[#f5eae4] dark:hover:bg-[#33221c] border border-[#ead9d2] dark:border-[#3f2a22] text-[13.5px] font-medium text-[#492515] dark:text-[#f2dfd6] shadow-[0_2px_6px_rgba(73,37,21,0.04)] transition-colors"
                  >
                    <Icon
                      size={15}
                      className="text-[#743d23] dark:text-[#d99f82]"
                    />
                    <span>{label}</span>
                  </motion.button>
                ))}
              </motion.div>

              {/* Explore CTA */}
              <motion.div variants={fadeUpItem}>
                <MagneticButton
                  type="button"
                  onClick={() => navigate("/explore")}
                  className="group mt-6 inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#8d4b2c] to-[#683218] hover:from-[#7a3f24] hover:to-[#562812] dark:from-[#a85b37] dark:to-[#7b3e21] text-white font-semibold text-[15.5px] shadow-[0_8px_22px_rgba(116,61,35,0.25)] transition-colors"
                >
                  <span>Explore Cafes</span>
                  <ArrowRight
                    size={18}
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  />
                </MagneticButton>
              </motion.div>
            </motion.div>

            {/* Right Decorative Hero Image with Parallax + Orbital Ring + Clip Reveal */}
            <div className="relative flex items-center justify-center py-4 lg:py-2">
              {/* Subtle Floating Decorative Sparkles */}
              <motion.span
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [0, -8, 0], rotate: [0, 8, 0], scale: [1, 1.08, 1] }
                }
                transition={{
                  duration: 4.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="hidden sm:block absolute top-6 left-4 lg:left-2 text-[#c89be0] opacity-85 z-20"
              >
                <Sparkles size={24} />
              </motion.span>
              <motion.span
                aria-hidden="true"
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [0, 7, 0], rotate: [0, -8, 0], scale: [1, 1.06, 1] }
                }
                transition={{
                  duration: 4.8,
                  delay: 0.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="hidden sm:block absolute bottom-10 left-8 text-[#d3b0e6] opacity-85 z-20"
              >
                <Sparkles size={18} />
              </motion.span>

              <motion.div
                style={prefersReducedMotion ? undefined : { y: heroImageY }}
                className="relative w-full max-w-[520px] aspect-[1.08/1]"
              >
                {/* Slow Circulating Orbital Hairline Ring */}
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 36,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    className="hidden sm:block absolute -inset-7 rounded-full border border-dashed border-[#cfa7e2]/55 dark:border-[#9d6ab6]/40 pointer-events-none"
                  />
                )}

                {/* Lavender Organic Parallax Halo */}
                <motion.div
                  aria-hidden="true"
                  animate={
                    prefersReducedMotion ? undefined : { scale: [1, 1.02, 1] }
                  }
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="absolute -inset-3 sm:-inset-4 bg-[#e4ccf0] dark:bg-[#4b2d5a]/80 opacity-90"
                  style={{
                    borderRadius: "54% 46% 42% 58% / 46% 52% 48% 54%",
                    ...(prefersReducedMotion
                      ? {}
                      : { y: haloY, rotate: haloRotate }),
                  }}
                />

                {/* Cinematic Clip-Path Revealed Decorative Cafe Photo */}
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : {
                          opacity: 0,
                          clipPath: "circle(14% at 50% 50%)",
                          scale: 1.08,
                        }
                  }
                  animate={{
                    opacity: 1,
                    clipPath: "circle(75% at 50% 50%)",
                    scale: 1,
                  }}
                  transition={{ duration: 0.85, delay: 0.1, ease: BREWLY_EASE }}
                  className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#eddcd4] via-[#e2c9be] to-[#d9bee8] dark:from-[#2b1c17] dark:via-[#241813] dark:to-[#3f294a] shadow-[0_18px_42px_rgba(73,37,21,0.16)]"
                  style={{
                    borderRadius: "52% 48% 43% 57% / 47% 50% 50% 53%",
                  }}
                >
                  {!heroImageFailed ? (
                    <img
                      src={HERO_DECORATIVE_IMAGE}
                      alt="Warm specialty latte and cozy cafe table"
                      onError={() => setHeroImageFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-[#492515] dark:text-[#f7ece6] p-8 text-center">
                      <img
                        src={brewlyLogo}
                        alt="BREWLY logo"
                        className="w-32 h-32 object-contain drop-shadow-md"
                      />
                      <p className="font-display text-2xl font-bold">
                        BREWLY Coffee Moments
                      </p>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* FEATURED CAFES SECTION */}
        <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-14">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.38, ease: BREWLY_EASE }}
            className="flex items-center justify-between gap-4 mb-5"
          >
            <h2 className="font-display text-[26px] sm:text-[32px] font-bold text-[#492515] dark:text-[#f7ece6] inline-flex items-center gap-2.5 m-0">
              <MaskedText inView>Featured Cafes</MaskedText>
              <Sparkles
                size={20}
                className="text-[#a66bc0] dark:text-[#d2a3e8]"
                aria-hidden="true"
              />
            </h2>

            <motion.button
              type="button"
              whileHover={{ x: 3 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate("/explore")}
              className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[#8d54a5] dark:text-[#d2a3e8] hover:text-[#6f3e84] dark:hover:text-[#e5c7f5] transition-colors shrink-0"
            >
              <span>Explore More</span>
              <ArrowRight size={16} />
            </motion.button>
          </motion.div>

          {loading ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
              aria-label="Loading featured cafes"
            >
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="rounded-[18px] bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] overflow-hidden"
                >
                  <ShimmerSkeleton className="h-[172px] w-full" />
                  <div className="p-4 space-y-2.5">
                    <ShimmerSkeleton className="h-5 w-3/4 rounded" />
                    <ShimmerSkeleton className="h-3.5 w-1/3 rounded" />
                    <ShimmerSkeleton className="h-3.5 w-1/2 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: BREWLY_EASE }}
              className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-6 text-center shadow-xs"
            >
              <p className="text-[#743d23] dark:text-[#e6c3af] font-medium mb-3">
                {error}
              </p>
              <MagneticButton
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#743d23] hover:bg-[#5c2f1a] text-white text-sm font-semibold transition-colors"
              >
                Try Again
              </MagneticButton>
            </motion.div>
          ) : cafes.length > 0 ? (
            <motion.div
              variants={staggerContainer(0.085, 0.04)}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
            >
              {cafes.map((cafe) => (
                <CafeCard key={cafe.placeId || cafe.id} cafe={cafe} />
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-8 text-center"
            >
              <p className="text-[#5e4438] dark:text-[#c7afa3] mb-3">
                No featured cafes available right now.
              </p>
              <button
                type="button"
                onClick={() => navigate("/explore")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#743d23] text-white text-sm font-semibold"
              >
                Explore All Cafes
              </button>
            </motion.div>
          )}
        </section>
      </main>
    </div>
  );
}
