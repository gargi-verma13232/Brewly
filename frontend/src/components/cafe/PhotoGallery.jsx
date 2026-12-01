import { useState } from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  BREWLY_EASE,
  clipRevealRect,
  staggerContainer,
} from "../../utils/motionVariants";
import CafePhoto from "../common/CafePhoto";

const slideVariants = {
  enter: (dir) => ({
    x: dir > 0 ? 50 : -50,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.25, ease: BREWLY_EASE },
  },
  exit: (dir) => ({
    x: dir > 0 ? -50 : 50,
    opacity: 0,
    transition: { duration: 0.18, ease: BREWLY_EASE },
  }),
};

export default function PhotoGallery({ photos = [], cafeName = "Cafe" }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [direction, setDirection] = useState(1);

  const hasPhotos = photos.length > 0;
  const mainPhoto = photos[0];
  const sidePhotos = photos.slice(1, 5);
  const extraCount = photos.length > 5 ? photos.length - 5 : 0;

  function openLightbox(index) {
    if (!hasPhotos) return;
    setDirection(1);
    setLightboxIndex(index);
  }

  function closeLightbox() {
    setLightboxIndex(null);
  }

  function showPrev() {
    setDirection(-1);
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + photos.length) % photos.length
    );
  }

  function showNext() {
    setDirection(1);
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % photos.length
    );
  }

  if (!hasPhotos) {
    return (
      <motion.div
        variants={clipRevealRect}
        initial="hidden"
        animate="visible"
        className="w-full h-[260px] sm:h-[340px] rounded-2xl overflow-hidden border border-[#eadfda] dark:border-[#3b2720] bg-[#f4ebe6] dark:bg-[#221612]"
      >
        <CafePhoto
          src={null}
          alt={`${cafeName} photo unavailable`}
          iconSize={44}
        />
      </motion.div>
    );
  }

  const activePhoto = lightboxIndex !== null ? photos[lightboxIndex] : null;

  return (
    <>
      <motion.div
        variants={staggerContainer(0.08, 0.03)}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-4 gap-3"
      >
        {/* Main Large Photo with Clip Reveal */}
        <motion.button
          variants={clipRevealRect}
          type="button"
          onClick={() => openLightbox(0)}
          className={[
            "relative overflow-hidden rounded-2xl bg-[#f2e7e1] dark:bg-[#241712] border border-[#eadfda] dark:border-[#3b2720] group text-left",
            sidePhotos.length > 0
              ? "md:col-span-2 h-[250px] sm:h-[330px] md:h-[370px]"
              : "md:col-span-4 h-[260px] sm:h-[360px]",
          ].join(" ")}
        >
          <CafePhoto
            src={mainPhoto.url}
            alt={`${cafeName} primary view`}
            className="w-full h-full object-cover group-hover:scale-[1.05] transition-transform duration-500 ease-out"
          />
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/50 text-white text-xs font-medium backdrop-blur-xs">
            <ImageIcon size={13} />
            <span>
              {photos.length} {photos.length === 1 ? "Photo" : "Photos"}
            </span>
          </span>
        </motion.button>

        {/* Side Photo Grid */}
        {sidePhotos.length > 0 && (
          <div
            className={[
              "md:col-span-2 grid gap-3 h-[240px] sm:h-[300px] md:h-[370px]",
              sidePhotos.length === 1
                ? "grid-cols-1 grid-rows-1"
                : sidePhotos.length === 2
                  ? "grid-cols-2 grid-rows-1"
                  : "grid-cols-2 grid-rows-2",
            ].join(" ")}
          >
            {sidePhotos.map((photo, index) => {
              const globalIndex = index + 1;
              const isLastVisible = index === sidePhotos.length - 1;

              return (
                <motion.button
                  variants={clipRevealRect}
                  key={photo.name || globalIndex}
                  type="button"
                  onClick={() => openLightbox(globalIndex)}
                  className="relative overflow-hidden rounded-2xl bg-[#f2e7e1] dark:bg-[#241712] border border-[#eadfda] dark:border-[#3b2720] group"
                >
                  <CafePhoto
                    src={photo.url}
                    alt={`${cafeName} view ${globalIndex + 1}`}
                    className="w-full h-full object-cover group-hover:scale-[1.07] transition-transform duration-500 ease-out"
                  />

                  {isLastVisible && extraCount > 0 && (
                    <div className="absolute inset-0 bg-[#2b140b]/55 flex items-center justify-center text-white font-semibold text-sm sm:text-base">
                      +{extraCount} Photos
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Cinematic Directional Lightbox Modal */}
      <AnimatePresence>
        {activePhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: BREWLY_EASE }}
            className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`${cafeName} photo viewer`}
            onClick={closeLightbox}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.28, ease: BREWLY_EASE }}
              className="relative max-w-4xl w-full bg-[#fffdfb] dark:bg-[#221612] rounded-2xl overflow-hidden shadow-2xl border border-[#eadfda] dark:border-[#3b2720]"
              onClick={(e) => e.stopPropagation()}
            >
              <motion.button
                type="button"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.9 }}
                onClick={closeLightbox}
                aria-label="Close photo viewer"
                className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center"
              >
                <X size={18} />
              </motion.button>

              <div className="relative h-[58vh] max-h-[540px] bg-[#1e100a] flex items-center justify-center overflow-hidden">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={activePhoto.name || lightboxIndex}
                    custom={direction}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="w-full h-full flex items-center justify-center"
                  >
                    <CafePhoto
                      src={activePhoto.url}
                      alt={`${cafeName} photo ${lightboxIndex + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </motion.div>
                </AnimatePresence>

                {photos.length > 1 && (
                  <>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={showPrev}
                      aria-label="Previous photo"
                      className="absolute left-3 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center"
                    >
                      <ChevronLeft size={20} />
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={showNext}
                      aria-label="Next photo"
                      className="absolute right-3 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center"
                    >
                      <ChevronRight size={20} />
                    </motion.button>
                  </>
                )}
              </div>

              <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6e564c] dark:text-[#bfa69b] bg-[#fff8f5] dark:bg-[#19100c] border-t border-[#efe2dc] dark:border-[#34221b]">
                <span>
                  Photo {lightboxIndex + 1} of {photos.length}
                </span>
                {activePhoto.authorAttributions?.length > 0 && (
                  <span>
                    Photo credit:{" "}
                    {activePhoto.authorAttributions
                      .map((attr) => attr.displayName)
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
