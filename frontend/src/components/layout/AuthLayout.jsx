import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Coffee, Sparkles } from "lucide-react";

const AUTH_DECORATIVE_IMAGE =
  "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=85";

export default function AuthLayout({
  title,
  subtitle,
  children,
  decorativeAlt = "Warm espresso and cafe ambiance",
}) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="min-h-screen bg-[#fff8f5] text-[#3b2116] grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr]">
      {/* Left Brand & Atmospheric Cafe Panel */}
      <aside className="relative hidden lg:flex flex-col items-center justify-center overflow-hidden bg-[#2b150c] text-white px-12 py-12">
        {!imageFailed && (
          <img
            src={AUTH_DECORATIVE_IMAGE}
            alt={decorativeAlt}
            onError={() => setImageFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-65"
          />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#231009]/80 via-[#2c150c]/60 to-[#231009]/85"
        />

        {/* Pale Lavender Organic Wave Divider */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 800"
          preserveAspectRatio="none"
          className="absolute top-0 right-0 h-full w-20 xl:w-24 pointer-events-none z-10"
        >
          <path
            d="M40,0 C95,180 -10,360 55,540 C95,655 55,745 35,800 L120,800 L120,0 Z"
            fill="#e5cef0"
          />
          <path
            d="M62,0 C112,185 15,365 75,545 C110,655 78,745 58,800 L120,800 L120,0 Z"
            fill="#fff8f5"
          />
        </svg>

        <div className="relative z-20 max-w-sm text-center pr-8">
          <Link to="/" className="inline-flex flex-col items-center gap-3 group">
            <span className="relative inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/10 border border-white/20 backdrop-blur-xs">
              <Coffee size={32} strokeWidth={1.75} className="text-[#fff8f5]" />
              <Sparkles
                size={14}
                className="absolute -top-1 -right-1 text-[#ead8f0]"
              />
            </span>
            <span className="font-display text-4xl font-extrabold tracking-wider text-white">
              BREWLY
            </span>
          </Link>

          <p className="mt-4 text-base font-medium text-[#f5e7df] leading-relaxed">
            Discover &bull; Save &bull; Experience
            <br />
            Your Favourite Cafes
          </p>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="flex flex-col justify-between px-5 sm:px-10 lg:px-16 py-6 sm:py-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#6e564c] hover:text-[#492515] transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Back to Home</span>
          </Link>

          <Link
            to="/"
            className="lg:hidden inline-flex items-center gap-2 text-[#492515]"
          >
            <Coffee size={22} className="text-[#743d23]" />
            <span className="font-display text-xl font-extrabold tracking-wide">
              BREWLY
            </span>
          </Link>
        </div>

        <div className="w-full max-w-[420px] mx-auto my-auto py-8">
          <div className="text-center mb-7">
            <h1 className="font-display text-[32px] sm:text-[36px] font-extrabold text-[#492515] leading-tight m-0">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-sm sm:text-[15px] text-[#6e564c] m-0">
                {subtitle}
              </p>
            )}
          </div>

          {children}
        </div>

        <div className="text-center text-xs text-[#8b7368]">
          BREWLY &mdash; Discover. Explore. Sip.
        </div>
      </main>
    </div>
  );
}
