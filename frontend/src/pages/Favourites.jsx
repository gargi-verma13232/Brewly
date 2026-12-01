import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Heart } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import Navbar from "../components/layout/Navbar";
import CafeCard from "../components/cafe/CafeCard";
import MagneticButton from "../components/common/MagneticButton";
import MaskedText from "../components/common/MaskedText";
import ShimmerSkeleton from "../components/common/ShimmerSkeleton";
import favouriteService from "../services/favouriteService";
import cafeService from "../services/cafeService";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errorHandler";
import {
  BREWLY_EASE,
  fadeUpItem,
  staggerContainer,
} from "../utils/motionVariants";
import brewlyLogo from "../assets/images/brewly-logo.png";

export default function Favourites() {
  const { toggleFavourite } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  const [cafes, setCafes] = useState([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const [error, setError] = useState("");
  const [partialWarning, setPartialWarning] = useState("");

  const requestKey = `favourites:${reloadTick}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;

    async function loadFavourites() {
      try {
        const favouriteRecords = await favouriteService.getFavourites();
        if (!active) return;

        if (favouriteRecords.length === 0) {
          setCafes([]);
          setError("");
          setPartialWarning("");
          setLoadedKey(requestKey);
          return;
        }

        const settled = await Promise.allSettled(
          favouriteRecords.map((item) => cafeService.getCafeDetails(item.placeId))
        );
        if (!active) return;

        const hydrated = [];
        let failedCount = 0;

        settled.forEach((result) => {
          if (result.status === "fulfilled" && result.value) {
            hydrated.push(result.value);
          } else {
            failedCount += 1;
          }
        });

        setCafes(hydrated);
        setError("");
        setPartialWarning(
          failedCount > 0
            ? `${failedCount} saved ${failedCount === 1 ? "cafe" : "cafes"} could not be loaded right now.`
            : ""
        );
        setLoadedKey(requestKey);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load your favourite cafes."));
        setLoadedKey(requestKey);
      }
    }

    loadFavourites();

    return () => {
      active = false;
    };
  }, [requestKey]);

  async function handleRemoveFavourite(cafe) {
    const placeId = cafe.placeId || cafe.id;
    if (!placeId) return;

    try {
      const result = await toggleFavourite(placeId);
      if (result && result.saved === false) {
        setCafes((prev) =>
          prev.filter((item) => (item.placeId || item.id) !== placeId)
        );
      }
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update favourites."));
    }
  }

  function handleRetry() {
    setError("");
    setPartialWarning("");
    setReloadTick((prev) => prev + 1);
  }

  return (
    <div className="min-h-screen bg-[#fff8f5] dark:bg-[#160e0b] text-[#3b2116] dark:text-[#f3e6df] flex flex-col transition-colors duration-300">
      <Navbar />

      <main className="flex-1">
        {/* Header Banner */}
        <section className="border-b border-[#efe2dc] dark:border-[#34221b] brewly-banner-gradient">
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 flex items-center justify-between gap-6">
            <motion.div
              variants={staggerContainer(0.06, 0.02)}
              initial="hidden"
              animate="visible"
            >
              <h1 className="font-display text-[32px] sm:text-[42px] font-extrabold text-[#492515] dark:text-[#f8ede7] inline-flex items-center gap-3 leading-tight m-0">
                <motion.span
                  animate={
                    prefersReducedMotion ? undefined : { scale: [1, 1.12, 1] }
                  }
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className="inline-flex"
                >
                  <Heart
                    size={30}
                    strokeWidth={2}
                    className="text-[#743d23] dark:text-[#d99f82] shrink-0"
                  />
                </motion.span>
                <MaskedText delay={0.04}>Your Favourites</MaskedText>
              </h1>
              <motion.p
                variants={fadeUpItem}
                className="mt-2 text-[15px] sm:text-[16px] text-[#5a443b] dark:text-[#d7c2b7] m-0"
              >
                Your saved cafes, all in one place.
              </motion.p>
            </motion.div>

            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: BREWLY_EASE }}
              whileHover={{ rotate: 4, scale: 1.04 }}
              className="hidden sm:flex items-center justify-center w-28 h-28 rounded-full bg-[#ead8f0]/45 dark:bg-[#3a2644]/55 border border-[#e3cceb] dark:border-[#5b3d69] p-1.5 shrink-0"
            >
              <img
                src={brewlyLogo}
                alt=""
                className="w-full h-full object-contain drop-shadow-xs"
              />
            </motion.div>
          </div>
        </section>

        {/* Saved Cafes Grid */}
        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          {partialWarning && (
            <div className="mb-5 rounded-xl bg-[#fffaf8] dark:bg-[#241712] border border-[#ead9d2] dark:border-[#3d2921] px-4 py-2.5 text-sm text-[#8b4c32] dark:text-[#e6b398]">
              {partialWarning}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="rounded-[18px] bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] overflow-hidden"
                >
                  <ShimmerSkeleton className="h-[180px] w-full" />
                  <div className="p-4 space-y-2.5">
                    <ShimmerSkeleton className="h-5 w-2/3 rounded" />
                    <ShimmerSkeleton className="h-3.5 w-1/3 rounded" />
                    <ShimmerSkeleton className="h-3.5 w-1/2 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-8 text-center shadow-xs">
              <p className="text-[#743d23] dark:text-[#e6c3af] font-medium mb-4">
                {error}
              </p>
              <MagneticButton
                type="button"
                onClick={handleRetry}
                className="px-5 py-2.5 rounded-full bg-[#743d23] hover:bg-[#5c2e19] text-white text-sm font-semibold transition-colors"
              >
                Try Again
              </MagneticButton>
            </div>
          ) : cafes.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: BREWLY_EASE }}
              className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-10 sm:p-12 text-center shadow-[0_6px_18px_rgba(73,37,21,0.05)]"
            >
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [0, -5, 0], scale: [1, 1.06, 1] }
                }
                transition={{
                  duration: 3.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="w-14 h-14 mx-auto rounded-full bg-[#f4eaf8] dark:bg-[#3a2644] text-[#8d54a5] dark:text-[#d2a3e8] flex items-center justify-center mb-4"
              >
                <Heart size={26} strokeWidth={1.8} />
              </motion.div>
              <h2 className="font-display text-2xl font-bold text-[#492515] dark:text-[#f7ece6] mb-2">
                No favourite cafes yet
              </h2>
              <p className="text-sm sm:text-base text-[#6e564c] dark:text-[#bfa69b] max-w-md mx-auto mb-6">
                Explore cafes around you and tap the heart icon to save your
                go-to coffee spots here.
              </p>
              <MagneticButton
                type="button"
                className="inline-block rounded-full"
              >
                <Link
                  to="/explore"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#743d23] hover:bg-[#5c2e19] dark:bg-[#9c5332] dark:hover:bg-[#824225] text-white text-sm font-semibold shadow-sm transition-colors"
                >
                  <span>Explore Cafes</span>
                  <ArrowRight size={16} />
                </Link>
              </MagneticButton>
            </motion.div>
          ) : (
            <motion.div
              variants={staggerContainer(0.075, 0.03)}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {cafes.map((cafe) => (
                  <CafeCard
                    key={cafe.placeId || cafe.id}
                    cafe={cafe}
                    onToggleFavourite={handleRemoveFavourite}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </section>
      </main>
    </div>
  );
}
