import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  Heart,
  Info,
  LogIn,
  LogOut,
  Menu,
  UserPlus,
  UserRound,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { BREWLY_EASE, BREWLY_SPRING } from "../../utils/motionVariants";
import ThemeToggle from "../common/ThemeToggle";
import brewlyLogo from "../../assets/images/brewly-logo.png";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleLogout() {
    logout();
    setDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate("/");
  }

  const desktopNavItems = [
    { to: "/", label: "Home", end: true },
    { to: "/explore", label: "Explore Cafes", end: false },
    { to: "/favourites", label: "Favourites", icon: Heart, end: false },
    { to: "/about", label: "About", icon: Info, end: false },
  ];

  const mobileNavLinkClass = ({ isActive }) =>
    [
      "inline-flex items-center gap-2 px-4 py-2 rounded-full text-[15px] font-medium transition-colors duration-200 whitespace-nowrap",
      isActive
        ? "bg-[#743d23] text-white shadow-sm"
        : "text-[#3b2116] dark:text-[#ead8cf] hover:bg-[#f5e9e4] dark:hover:bg-[#2c1d17]",
    ].join(" ");

  return (
    <header className="sticky top-0 z-40 w-full bg-[#fff8f5]/95 dark:bg-[#19100c]/95 backdrop-blur-md border-b border-[#efe2dc] dark:border-[#34221b] transition-colors duration-300">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 h-[76px] flex items-center justify-between gap-4">
        {/* Brand + Vertical Divider */}
        <div className="flex items-center gap-5 shrink-0">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-[#492515] dark:text-[#f7ece6] group"
            onClick={() => setMobileMenuOpen(false)}
          >
            <motion.img
              src={brewlyLogo}
              alt="BREWLY logo"
              whileHover={{ rotate: [-2, 3, 0], scale: 1.07 }}
              transition={{ duration: 0.35, ease: BREWLY_EASE }}
              className="w-12 h-12 object-contain shrink-0 drop-shadow-xs"
            />
            <span
              className="text-[24px] sm:text-[27px] font-extrabold tracking-wide leading-none"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              BREWLY
            </span>
          </Link>

          <span
            className="hidden md:inline-block h-7 w-px bg-[#dfd0c8] dark:bg-[#3d2921]"
            aria-hidden="true"
          />
        </div>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-2 lg:gap-5"
        >
          {desktopNavItems.map(({ to, label, icon: Icon, end }) => {
            const isActive = end
              ? location.pathname === to
              : location.pathname.startsWith(to);

            return (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={[
                  "relative inline-flex items-center gap-2 px-4 py-2 rounded-full text-[15px] font-medium transition-colors duration-200 whitespace-nowrap",
                  isActive
                    ? "text-white"
                    : "text-[#3b2116] dark:text-[#ead8cf] hover:bg-[#f5e9e4] dark:hover:bg-[#2a1b16] hover:text-[#743d23] dark:hover:text-[#f7ece6]",
                ].join(" ")}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={BREWLY_SPRING}
                    className="absolute inset-0 rounded-full bg-[#743d23] dark:bg-[#9c5332] shadow-sm"
                  />
                )}
                {Icon && (
                  <Icon size={18} strokeWidth={1.85} className="relative z-10" />
                )}
                <span className="relative z-10">{label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right Actions: ThemeToggle + Profile Dropdown + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          <div className="relative" ref={dropdownRef}>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-2.5 px-4 sm:px-5 py-2.5 rounded-full bg-[#ead8f0] hover:bg-[#e1c9ea] dark:bg-[#3a2644] dark:hover:bg-[#493055] text-[#3b2116] dark:text-[#f2e4f7] border border-[#dfc8e8] dark:border-[#5b3d69] text-[15px] font-medium transition-colors duration-200 shadow-xs"
            >
              <UserRound
                size={18}
                strokeWidth={1.85}
                className="text-[#492515] dark:text-[#e6cbf2]"
              />
              <span className="max-w-[110px] truncate">
                {isAuthenticated
                  ? user?.name?.split(" ")[0] || "Profile"
                  : "Profile"}
              </span>
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </motion.button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  role="menu"
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: BREWLY_EASE }}
                  className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#fffdfb] dark:bg-[#231712] border border-[#eadfda] dark:border-[#3d2921] shadow-xl py-2 z-50 origin-top-right"
                >
                  {isAuthenticated ? (
                    <>
                      <div className="px-4 py-2.5 border-b border-[#f0e5e0] dark:border-[#35231c]">
                        <p className="text-sm font-semibold text-[#492515] dark:text-[#f7ece6] truncate">
                          {user?.name}
                        </p>
                        <p className="text-xs text-[#7a6359] dark:text-[#bfa69b] truncate">
                          {user?.email}
                        </p>
                      </div>

                      <Link
                        to="/profile"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#3b2116] dark:text-[#ead8cf] hover:bg-[#f8efe9] dark:hover:bg-[#31201a] transition-colors"
                      >
                        <UserRound size={16} />
                        <span>My Profile</span>
                      </Link>

                      <Link
                        to="/favourites"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#3b2116] dark:text-[#ead8cf] hover:bg-[#f8efe9] dark:hover:bg-[#31201a] transition-colors"
                      >
                        <Heart size={16} />
                        <span>Favourites</span>
                      </Link>

                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#8d3326] dark:text-[#f09589] hover:bg-[#fdf0ee] dark:hover:bg-[#3a1f1c] transition-colors text-left"
                      >
                        <LogOut size={16} />
                        <span>Logout</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <Link
                        to="/login"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#3b2116] dark:text-[#ead8cf] hover:bg-[#f8efe9] dark:hover:bg-[#31201a] transition-colors"
                      >
                        <LogIn size={16} />
                        <span>Login</span>
                      </Link>

                      <Link
                        to="/signup"
                        role="menuitem"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#3b2116] dark:text-[#ead8cf] hover:bg-[#f8efe9] dark:hover:bg-[#31201a] transition-colors"
                      >
                        <UserPlus size={16} />
                        <span>Sign Up</span>
                      </Link>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#eadfda] dark:border-[#3d2921] bg-[#fffdfb] dark:bg-[#231712] text-[#492515] dark:text-[#f3e6df]"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </motion.button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: BREWLY_EASE }}
            className="md:hidden overflow-hidden border-t border-[#efe2dc] dark:border-[#34221b] bg-[#fff8f5] dark:bg-[#19100c] px-4 py-3 flex flex-col gap-1.5"
          >
            <NavLink
              to="/"
              end
              className={mobileNavLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </NavLink>

            <NavLink
              to="/explore"
              className={mobileNavLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              Explore Cafes
            </NavLink>

            <NavLink
              to="/favourites"
              className={mobileNavLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Heart size={18} />
              <span>Favourites</span>
            </NavLink>

            <NavLink
              to="/about"
              className={mobileNavLinkClass}
              onClick={() => setMobileMenuOpen(false)}
            >
              <Info size={18} />
              <span>About</span>
            </NavLink>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
