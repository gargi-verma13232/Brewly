import { useEffect, useState } from "react";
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
import { motion } from "motion/react";

import Navbar from "../components/layout/Navbar";
import CafeCard from "../components/cafe/CafeCard";
import cafeService from "../services/cafeService";
import { getErrorMessage } from "../utils/errorHandler";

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
    <div className="min-h-screen bg-[#fff8f5] text-[#3b2116] flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section
          className="relative overflow-hidden border-b border-[#f1e4de]"
          style={{
            background:
              "linear-gradient(120deg, #fff6f1 0%, #fcf0ed 52%, #f4e8f5 100%)",
          }}
        >
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12 lg:py-14 grid grid-cols-1 lg:grid-cols-[1.03fr_0.97fr] items-center gap-10 lg:gap-12">
            {/* Left Content */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="z-10"
            >
              <div className="inline-flex items-center gap-2 text-[12px] sm:text-[13px] font-semibold tracking-[0.22em] uppercase text-[#8b4c32] mb-4">
                <Sparkles size={14} className="text-[#a66bc0]" />
                <span>CAFÉ DISCOVERY PLATFORM</span>
              </div>

              <h1 className="font-display text-[42px] sm:text-[54px] xl:text-[62px] font-extrabold leading-[1.05] text-[#492515] tracking-[-0.01em] m-0">
                Find, Explore &amp;
                <br />
                Experience{" "}
                <em className="italic font-bold text-[#a66bc0]">Cafes</em>
              </h1>

              <p className="mt-4 mb-6 text-[16px] sm:text-[17.5px] leading-[1.6] text-[#4a3730] max-w-[495px]">
                Discover nearby cafes, read reviews, save your favourites and
                find your next coffee destination.
              </p>

              {/* Search Bar */}
              <form
                onSubmit={handleSearch}
                className="w-full max-w-[545px] bg-white rounded-full p-1.5 pl-5 flex items-center gap-3 border border-[#efe2dc] shadow-[0_8px_24px_rgba(73,37,21,0.08)]"
              >
                <MapPin
                  size={20}
                  className="text-[#8b4c32] shrink-0"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Find your perfect coffee spot..."
                  aria-label="Search cafes by name or location"
                  className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[15px] sm:text-[16px] text-[#492515] placeholder:text-[#9c877e]"
                />
                <button
                  type="submit"
                  aria-label="Search cafes"
                  className="w-12 h-11 sm:w-14 sm:h-12 rounded-full bg-[#8a5136] hover:bg-[#743d23] text-white flex items-center justify-center transition-colors shrink-0 shadow-xs"
                >
                  <Search size={19} strokeWidth={2.2} />
                </button>
              </form>

              {/* Category Shortcuts */}
              <div className="flex flex-wrap items-center gap-2.5 mt-4">
                {CATEGORY_SHORTCUTS.map(({ label, slug, icon: Icon }) => (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => handleCategoryClick(slug)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#fffaf8] hover:bg-[#f5eae4] border border-[#ead9d2] text-[13.5px] font-medium text-[#492515] shadow-[0_2px_6px_rgba(73,37,21,0.04)] transition-colors"
                  >
                    <Icon size={15} className="text-[#743d23]" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* Explore CTA */}
              <button
                type="button"
                onClick={() => navigate("/explore")}
                className="mt-6 inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#8d4b2c] to-[#683218] hover:from-[#7a3f24] hover:to-[#562812] text-white font-semibold text-[15.5px] shadow-[0_8px_22px_rgba(116,61,35,0.25)] transition-all"
              >
                <span>Explore Cafes</span>
                <ArrowRight size={18} />
              </button>
            </motion.div>

            {/* Right Decorative Hero Image */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.55, ease: "easeOut" }}
              className="relative flex items-center justify-center py-4 lg:py-2"
            >
              {/* Decorative Sparkles */}
              <Sparkles
                size={24}
                className="hidden sm:block absolute top-6 left-4 lg:left-2 text-[#c89be0] opacity-80 z-20"
                aria-hidden="true"
              />
              <Sparkles
                size={18}
                className="hidden sm:block absolute bottom-10 left-8 text-[#d3b0e6] opacity-80 z-20"
                aria-hidden="true"
              />

              <div className="relative w-full max-w-[520px] aspect-[1.08/1]">
                {/* Lavender Organic Backdrop */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 sm:-inset-4 bg-[#e4ccf0] opacity-90"
                  style={{
                    borderRadius: "54% 46% 42% 58% / 46% 52% 48% 54%",
                  }}
                />

                {/* Clipped Decorative Cafe Photo */}
                <div
                  className="relative w-full h-full overflow-hidden bg-gradient-to-br from-[#eddcd4] via-[#e2c9be] to-[#d9bee8] shadow-[0_18px_42px_rgba(73,37,21,0.14)]"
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
                    <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-[#492515] p-8 text-center">
                      <Coffee size={56} strokeWidth={1.5} className="text-[#743d23]" />
                      <p className="font-display text-2xl font-bold">
                        BREWLY Coffee Moments
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* FEATURED CAFES SECTION */}
        <section className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-14">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-[26px] sm:text-[32px] font-bold text-[#492515] inline-flex items-center gap-2.5 m-0">
              <span>Featured Cafes</span>
              <Sparkles
                size={20}
                className="text-[#a66bc0]"
                aria-hidden="true"
              />
            </h2>

            <button
              type="button"
              onClick={() => navigate("/explore")}
              className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[#8d54a5] hover:text-[#6f3e84] transition-colors shrink-0"
            >
              <span>Explore More</span>
              <ArrowRight size={16} />
            </button>
          </div>

          {loading ? (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
              aria-label="Loading featured cafes"
            >
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="rounded-[18px] bg-[#fffdfb] border border-[#eadfda] overflow-hidden animate-pulse"
                >
                  <div className="h-[172px] bg-[#f1e4de]" />
                  <div className="p-4 space-y-2.5">
                    <div className="h-5 w-3/4 rounded bg-[#efe2dc]" />
                    <div className="h-3.5 w-1/3 rounded bg-[#f3e9e4]" />
                    <div className="h-3.5 w-1/2 rounded bg-[#f3e9e4]" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-[#fffdfb] border border-[#eadfda] p-6 text-center shadow-xs">
              <p className="text-[#743d23] font-medium mb-3">{error}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#743d23] hover:bg-[#5c2f1a] text-white text-sm font-semibold transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : cafes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {cafes.map((cafe) => (
                <CafeCard key={cafe.placeId || cafe.id} cafe={cafe} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl bg-[#fffdfb] border border-[#eadfda] p-8 text-center">
              <p className="text-[#5e4438] mb-3">
                No featured cafes available right now.
              </p>
              <button
                type="button"
                onClick={() => navigate("/explore")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#743d23] text-white text-sm font-semibold"
              >
                Explore All Cafes
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
