import { useState } from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon, X } from "lucide-react";
import CafePhoto from "../common/CafePhoto";

export default function PhotoGallery({ photos = [], cafeName = "Cafe" }) {
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const hasPhotos = photos.length > 0;
  const mainPhoto = photos[0];
  const sidePhotos = photos.slice(1, 5);
  const extraCount = photos.length > 5 ? photos.length - 5 : 0;

  function openLightbox(index) {
    if (!hasPhotos) return;
    setLightboxIndex(index);
  }

  function closeLightbox() {
    setLightboxIndex(null);
  }

  function showPrev() {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + photos.length) % photos.length
    );
  }

  function showNext() {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % photos.length
    );
  }

  if (!hasPhotos) {
    return (
      <div className="w-full h-[260px] sm:h-[340px] rounded-2xl overflow-hidden border border-[#eadfda] bg-[#f4ebe6]">
        <CafePhoto src={null} alt={`${cafeName} photo unavailable`} iconSize={44} />
      </div>
    );
  }

  const activePhoto = lightboxIndex !== null ? photos[lightboxIndex] : null;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        {/* Main Large Photo */}
        <button
          type="button"
          onClick={() => openLightbox(0)}
          className={[
            "relative overflow-hidden rounded-2xl bg-[#f2e7e1] border border-[#eadfda] group text-left",
            sidePhotos.length > 0
              ? "md:col-span-2 h-[250px] sm:h-[330px] md:h-[370px]"
              : "md:col-span-4 h-[260px] sm:h-[360px]",
          ].join(" ")}
        >
          <CafePhoto
            src={mainPhoto.url}
            alt={`${cafeName} primary view`}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          />
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 text-white text-xs font-medium backdrop-blur-xs">
            <ImageIcon size={13} />
            <span>
              {photos.length} {photos.length === 1 ? "Photo" : "Photos"}
            </span>
          </span>
        </button>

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
                <button
                  key={photo.name || globalIndex}
                  type="button"
                  onClick={() => openLightbox(globalIndex)}
                  className="relative overflow-hidden rounded-2xl bg-[#f2e7e1] border border-[#eadfda] group"
                >
                  <CafePhoto
                    src={photo.url}
                    alt={`${cafeName} view ${globalIndex + 1}`}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />

                  {isLastVisible && extraCount > 0 && (
                    <div className="absolute inset-0 bg-[#2b140b]/55 flex items-center justify-center text-white font-semibold text-sm sm:text-base">
                      +{extraCount} Photos
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`${cafeName} photo viewer`}
          onClick={closeLightbox}
        >
          <div
            className="relative max-w-4xl w-full bg-[#fffdfb] rounded-2xl overflow-hidden shadow-2xl border border-[#eadfda]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeLightbox}
              aria-label="Close photo viewer"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center"
            >
              <X size={18} />
            </button>

            <div className="relative h-[58vh] max-h-[540px] bg-[#24140d] flex items-center justify-center">
              <CafePhoto
                src={activePhoto.url}
                alt={`${cafeName} photo ${lightboxIndex + 1}`}
                className="w-full h-full object-contain"
              />

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous photo"
                    className="absolute left-3 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next photo"
                    className="absolute right-3 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6e564c] bg-[#fff8f5] border-t border-[#efe2dc]">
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
          </div>
        </div>
      )}
    </>
  );
}
