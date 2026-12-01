import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Coffee, Heart } from "lucide-react";

import Navbar from "../components/layout/Navbar";
import CafeCard from "../components/cafe/CafeCard";
import favouriteService from "../services/favouriteService";
import cafeService from "../services/cafeService";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errorHandler";

export default function Favourites() {
  const { toggleFavourite } = useAuth();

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
    <div className="min-h-screen bg-[#fff8f5] text-[#3b2116] flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Header Banner */}
        <section
          className="border-b border-[#efe2dc]"
          style={{
            background:
              "linear-gradient(120deg, #fff6f1 0%, #fcf0ed 58%, #f3e6f4 100%)",
          }}
        >
          <div className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10 flex items-center justify-between gap-6">
            <div>
              <h1 className="font-display text-[32px] sm:text-[42px] font-extrabold text-[#492515] inline-flex items-center gap-3 leading-tight m-0">
                <Heart
                  size={30}
                  strokeWidth={2}
                  className="text-[#743d23] shrink-0"
                />
                <span>Your Favourites</span>
              </h1>
              <p className="mt-2 text-[15px] sm:text-[16px] text-[#5a443b] m-0">
                Your saved cafes, all in one place.
              </p>
            </div>

            <div
              aria-hidden="true"
              className="hidden sm:flex items-center justify-center w-28 h-28 rounded-full bg-[#ead8f0]/45 border border-[#e3cceb] text-[#743d23] shrink-0"
            >
              <Coffee size={44} strokeWidth={1.4} />
            </div>
          </div>
        </section>

        {/* Saved Cafes Grid */}
        <section className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
          {partialWarning && (
            <div className="mb-5 rounded-xl bg-[#fffaf8] border border-[#ead9d2] px-4 py-2.5 text-sm text-[#8b4c32]">
              {partialWarning}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="rounded-[18px] bg-[#fffdfb] border border-[#eadfda] overflow-hidden animate-pulse"
                >
                  <div className="h-[180px] bg-[#f1e4de]" />
                  <div className="p-4 space-y-2.5">
                    <div className="h-5 w-2/3 rounded bg-[#efe2dc]" />
                    <div className="h-3.5 w-1/3 rounded bg-[#f3e9e4]" />
                    <div className="h-3.5 w-1/2 rounded bg-[#f3e9e4]" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-[#fffdfb] border border-[#eadfda] p-8 text-center shadow-xs">
              <p className="text-[#743d23] font-medium mb-4">{error}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="px-5 py-2.5 rounded-full bg-[#743d23] hover:bg-[#5c2e19] text-white text-sm font-semibold transition-colors"
              >
                Try Again
              </button>
            </div>
          ) : cafes.length === 0 ? (
            <div className="rounded-2xl bg-[#fffdfb] border border-[#eadfda] p-10 sm:p-12 text-center shadow-[0_6px_18px_rgba(73,37,21,0.05)]">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#f4eaf8] text-[#8d54a5] flex items-center justify-center mb-4">
                <Heart size={26} strokeWidth={1.8} />
              </div>
              <h2 className="font-display text-2xl font-bold text-[#492515] mb-2">
                No favourite cafes yet
              </h2>
              <p className="text-sm sm:text-base text-[#6e564c] max-w-md mx-auto mb-6">
                Explore cafes around you and tap the heart icon to save your
                go-to coffee spots here.
              </p>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#743d23] hover:bg-[#5c2e19] text-white text-sm font-semibold shadow-sm transition-colors"
              >
                <span>Explore Cafes</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {cafes.map((cafe) => (
                <CafeCard
                  key={cafe.placeId || cafe.id}
                  cafe={cafe}
                  onToggleFavourite={handleRemoveFavourite}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
