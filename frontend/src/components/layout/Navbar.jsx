import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Coffee,
  Heart,
  Info,
  LogIn,
  LogOut,
  Menu,
  Sparkles,
  UserPlus,
  UserRound,
  X,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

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

  function handleAboutClick(event) {
    setMobileMenuOpen(false);
    const aboutSection = document.getElementById("about");
    if (aboutSection) {
      event.preventDefault();
      aboutSection.scrollIntoView({ behavior: "smooth" });
    }
  }

  const navLinkClass = ({ isActive }) =>
    [
      "inline-flex items-center gap-2 px-4 py-2 rounded-full text-[15px] font-medium transition-colors duration-200 whitespace-nowrap",
      isActive
        ? "bg-[#743d23] text-white shadow-sm"
        : "text-[#3b2116] hover:bg-[#f5e9e4] hover:text-[#743d23]",
    ].join(" ");

  return (
    <header className="sticky top-0 z-40 w-full bg-[#fff8f5]/95 backdrop-blur-sm border-b border-[#efe2dc]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10 h-[76px] flex items-center justify-between gap-4">
        {/* Brand + Vertical Divider */}
        <div className="flex items-center gap-5 shrink-0">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 text-[#492515] group"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="relative inline-flex items-center justify-center text-[#743d23]">
              <Coffee size={32} strokeWidth={1.75} />
              <Sparkles
                size={13}
                className="absolute -top-1 -left-2 text-[#a66bc0]"
                strokeWidth={2}
              />
            </span>
            <span
              className="text-[26px] sm:text-[28px] font-extrabold tracking-wide leading-none"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              BREWLY
            </span>
          </Link>

          <span
            className="hidden md:inline-block h-7 w-px bg-[#dfd0c8]"
            aria-hidden="true"
          />
        </div>

        {/* Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-3 lg:gap-6"
        >
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/explore" className={navLinkClass}>
            Explore Cafes
          </NavLink>

          <NavLink to="/favourites" className={navLinkClass}>
            <Heart size={18} strokeWidth={1.85} />
            <span>Favourites</span>
          </NavLink>

          <Link
            to="/#about"
            onClick={handleAboutClick}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[15px] font-medium text-[#3b2116] hover:bg-[#f5e9e4] hover:text-[#743d23] transition-colors duration-200 whitespace-nowrap"
          >
            <Info size={18} strokeWidth={1.85} />
            <span>About</span>
          </Link>
        </nav>

        {/* Right Actions: Profile Dropdown + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-2.5 px-4 sm:px-5 py-2.5 rounded-full bg-[#ead8f0] hover:bg-[#e1c9ea] text-[#3b2116] border border-[#dfc8e8] text-[15px] font-medium transition-colors duration-200 shadow-xs"
            >
              <UserRound size={18} strokeWidth={1.85} className="text-[#492515]" />
              <span className="max-w-[110px] truncate">
                {isAuthenticated ? user?.name?.split(" ")[0] || "Profile" : "Profile"}
              </span>
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdownOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#fffdfb] border border-[#eadfda] shadow-lg py-2 z-50"
              >
                {isAuthenticated ? (
                  <>
                    <div className="px-4 py-2.5 border-b border-[#f0e5e0]">
                      <p className="text-sm font-semibold text-[#492515] truncate">
                        {user?.name}
                      </p>
                      <p className="text-xs text-[#7a6359] truncate">{user?.email}</p>
                    </div>

                    <Link
                      to="/profile"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#3b2116] hover:bg-[#f8efe9] transition-colors"
                    >
                      <UserRound size={16} />
                      <span>My Profile</span>
                    </Link>

                    <Link
                      to="/favourites"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#3b2116] hover:bg-[#f8efe9] transition-colors"
                    >
                      <Heart size={16} />
                      <span>Favourites</span>
                    </Link>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#8d3326] hover:bg-[#fdf0ee] transition-colors text-left"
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
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#3b2116] hover:bg-[#f8efe9] transition-colors"
                    >
                      <LogIn size={16} />
                      <span>Login</span>
                    </Link>

                    <Link
                      to="/signup"
                      role="menuitem"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[#3b2116] hover:bg-[#f8efe9] transition-colors"
                    >
                      <UserPlus size={16} />
                      <span>Sign Up</span>
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-[#eadfda] bg-[#fffdfb] text-[#492515]"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#efe2dc] bg-[#fff8f5] px-4 py-3 flex flex-col gap-1.5"
        >
          <NavLink
            to="/"
            end
            className={navLinkClass}
            onClick={() => setMobileMenuOpen(false)}
          >
            Home
          </NavLink>

          <NavLink
            to="/explore"
            className={navLinkClass}
            onClick={() => setMobileMenuOpen(false)}
          >
            Explore Cafes
          </NavLink>

          <NavLink
            to="/favourites"
            className={navLinkClass}
            onClick={() => setMobileMenuOpen(false)}
          >
            <Heart size={18} />
            <span>Favourites</span>
          </NavLink>

          <Link
            to="/#about"
            onClick={handleAboutClick}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[15px] font-medium text-[#3b2116] hover:bg-[#f5e9e4]"
          >
            <Info size={18} />
            <span>About</span>
          </Link>
        </nav>
      )}
    </header>
  );
}
