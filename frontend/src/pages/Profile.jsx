import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import {
  Check,
  Clock,
  LogOut,
  Pencil,
  Sparkles,
  Trash2,
  UserRound,
  X,
} from "lucide-react";

import Navbar from "../components/layout/Navbar";
import CafeCard from "../components/cafe/CafeCard";
import CountUpNumber from "../components/common/CountUpNumber";
import MagneticButton from "../components/common/MagneticButton";
import MaskedText from "../components/common/MaskedText";
import ShimmerSkeleton from "../components/common/ShimmerSkeleton";
import TiltCard from "../components/common/TiltCard";
import { useAuth } from "../hooks/useAuth";
import userService from "../services/userService";
import recentlyViewedService from "../services/recentlyViewedService";
import cafeService from "../services/cafeService";
import { getErrorMessage } from "../utils/errorHandler";
import {
  BREWLY_EASE,
  BREWLY_SPRING,
  fadeUpItem,
  panelFade,
  staggerContainer,
} from "../utils/motionVariants";
import brewlyLogo from "../assets/images/brewly-logo.png";

const PREFERENCE_OPTIONS = [
  "Coffee",
  "Desserts",
  "Work Friendly",
  "Aesthetic",
  "Specialty Brew",
  "Outdoor Seating",
  "Bakery",
  "Quiet Ambience",
];

function formatMemberSince(dateValue) {
  if (!dateValue) return "Member";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Member";
  return date.toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });
}

function getInitials(name) {
  if (!name) return "B";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function Profile() {
  const { user, setUser, logout, favouriteIds } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("profile");
  const [profileData, setProfileData] = useState(user);
  const [recentCafes, setRecentCafes] = useState([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [reloadTick, setReloadTick] = useState(0);
  const [error, setError] = useState("");

  const [editingProfile, setEditingProfile] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");

  const [selectedPrefs, setSelectedPrefs] = useState(user?.preferences || []);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsMessage, setPrefsMessage] = useState("");

  const [clearingHistory, setClearingHistory] = useState(false);

  const requestKey = `profile:${reloadTick}`;
  const loading = loadedKey !== requestKey;

  useEffect(() => {
    let active = true;

    async function loadProfileAndHistory() {
      try {
        const [fetchedUser, recentItems] = await Promise.all([
          userService.getProfile(),
          recentlyViewedService.getRecentlyViewed(),
        ]);
        if (!active) return;

        if (fetchedUser) {
          setProfileData(fetchedUser);
          setNameInput(fetchedUser.name || "");
          setSelectedPrefs(
            Array.isArray(fetchedUser.preferences)
              ? fetchedUser.preferences
              : []
          );
          setUser(fetchedUser);
        }

        if (recentItems.length > 0) {
          const settled = await Promise.allSettled(
            recentItems.map((entry) => cafeService.getCafeDetails(entry.placeId))
          );
          if (!active) return;

          const hydrated = settled
            .filter((res) => res.status === "fulfilled" && res.value)
            .map((res) => res.value);
          setRecentCafes(hydrated);
        } else {
          setRecentCafes([]);
        }

        setError("");
        setLoadedKey(requestKey);
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, "Unable to load your profile."));
        setLoadedKey(requestKey);
      }
    }

    loadProfileAndHistory();

    return () => {
      active = false;
    };
  }, [requestKey, setUser]);

  async function handleSaveProfile(event) {
    event.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setError("Name cannot be empty.");
      return;
    }

    try {
      setSavingProfile(true);
      setError("");
      setProfileMessage("");
      const data = await userService.updateProfile({ name: trimmed });
      if (data?.user) {
        setProfileData(data.user);
        setUser(data.user);
      }
      setEditingProfile(false);
      setProfileMessage("Profile updated successfully.");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update profile."));
    } finally {
      setSavingProfile(false);
    }
  }

  function togglePreference(pref) {
    setPrefsMessage("");
    setSelectedPrefs((prev) =>
      prev.includes(pref)
        ? prev.filter((item) => item !== pref)
        : [...prev, pref]
    );
  }

  async function handleSavePreferences() {
    try {
      setSavingPrefs(true);
      setError("");
      setPrefsMessage("");
      const data = await userService.updatePreferences(selectedPrefs);
      const updated = Array.isArray(data?.preferences)
        ? data.preferences
        : selectedPrefs;
      setSelectedPrefs(updated);
      setProfileData((prev) => (prev ? { ...prev, preferences: updated } : prev));
      if (profileData) {
        setUser({ ...profileData, preferences: updated });
      }
      setPrefsMessage("Preferences saved.");
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save preferences."));
    } finally {
      setSavingPrefs(false);
    }
  }

  async function handleClearHistory() {
    try {
      setClearingHistory(true);
      setError("");
      await recentlyViewedService.clearRecentlyViewed();
      setRecentCafes([]);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to clear recently viewed history."));
    } finally {
      setClearingHistory(false);
    }
  }

  function handleLogout() {
    logout();
    navigate("/");
  }

  const displayUser = profileData || user;

  const sidebarItems = [
    { id: "profile", label: "Profile", icon: UserRound },
    { id: "preferences", label: "Preferences", icon: Sparkles },
    { id: "recent", label: "Recently Viewed", icon: Clock },
  ];

  return (
    <div className="min-h-screen bg-[#fff8f5] dark:bg-[#160e0b] text-[#3b2116] dark:text-[#f3e6df] flex flex-col transition-colors duration-300">
      <Navbar />

      <main className="flex-1">
        {/* Header Banner */}
        <section className="border-b border-[#efe2dc] dark:border-[#34221b] brewly-banner-gradient">
          <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-9 flex items-center justify-between gap-6">
            <motion.div
              variants={staggerContainer(0.06, 0.02)}
              initial="hidden"
              animate="visible"
            >
              <h1 className="font-display text-[32px] sm:text-[42px] font-extrabold text-[#492515] dark:text-[#f8ede7] leading-tight m-0">
                <MaskedText delay={0.04}>My Profile</MaskedText>
              </h1>
              <motion.p
                variants={fadeUpItem}
                className="mt-1.5 text-[15px] sm:text-[16px] text-[#5a443b] dark:text-[#d7c2b7] m-0"
              >
                Manage your account, preferences and activity.
              </motion.p>
            </motion.div>

            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scale: 0.85, rotate: -6 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.45, delay: 0.1, ease: BREWLY_EASE }}
              whileHover={{ rotate: 4, scale: 1.04 }}
              className="hidden sm:flex items-center justify-center w-24 h-24 rounded-full bg-[#ead8f0]/45 dark:bg-[#3a2644]/55 border border-[#e3cceb] dark:border-[#5b3d69] p-1.5 shrink-0"
            >
              <img
                src={brewlyLogo}
                alt=""
                className="w-full h-full object-contain drop-shadow-xs"
              />
            </motion.div>
          </div>
        </section>

        <section className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-10 py-7 sm:py-9 space-y-6">
          {/* Top User Summary Card with 3D Tilt + Animated Stats */}
          <TiltCard
            maxTilt={2.2}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: BREWLY_EASE }}
            className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-5 sm:p-6 shadow-[0_6px_18px_rgba(73,37,21,0.05)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="relative z-20 flex items-center gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#ead8f0] to-[#d9bee6] dark:from-[#493055] dark:to-[#32203b] border-2 border-white dark:border-[#5b3d69] shadow-sm flex items-center justify-center font-display text-2xl sm:text-3xl font-bold text-[#492515] dark:text-[#f2e4f7] shrink-0">
                {getInitials(displayUser?.name)}
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-2xl font-bold text-[#492515] dark:text-[#f7ece6] truncate m-0">
                  {displayUser?.name || "BREWLY Member"}
                </h2>
                <p className="text-sm text-[#6e564c] dark:text-[#bfa69b] truncate m-0 mt-0.5">
                  {displayUser?.email}
                </p>
                <p className="text-xs font-medium text-[#743d23] dark:text-[#e2aa8e] m-0 mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span>
                    <strong className="font-bold">
                      <CountUpNumber value={favouriteIds?.size || 0} />
                    </strong>{" "}
                    Favourites
                  </span>
                  <span aria-hidden="true" className="text-[#c8b2a8] dark:text-[#5e4438]">
                    &bull;
                  </span>
                  <span>
                    <strong className="font-bold">
                      <CountUpNumber value={recentCafes.length} />
                    </strong>{" "}
                    Recently Viewed
                  </span>
                  <span aria-hidden="true" className="text-[#c8b2a8] dark:text-[#5e4438]">
                    &bull;
                  </span>
                  <span>
                    <strong className="font-bold">
                      <CountUpNumber value={selectedPrefs.length} />
                    </strong>{" "}
                    Preferences
                  </span>
                </p>
              </div>
            </div>

            <MagneticButton
              type="button"
              onClick={() => {
                setActiveTab("profile");
                setEditingProfile((prev) => !prev);
                setProfileMessage("");
              }}
              className="relative z-20 self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#fffaf8] dark:bg-[#2a1c17] hover:bg-[#f5eae4] dark:hover:bg-[#38251e] border border-[#e7dad4] dark:border-[#493229] text-sm font-semibold text-[#492515] dark:text-[#f2dfd6] transition-colors"
            >
              <Pencil size={15} />
              <span>{editingProfile ? "Cancel Edit" : "Edit Profile"}</span>
            </MagneticButton>
          </TiltCard>

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-[#fdf0ee] dark:bg-[#3a1d1a] border border-[#f0c7c2] dark:border-[#6a342e] px-4 py-3 text-sm text-[#8d3326] dark:text-[#f5a89f] flex items-center justify-between gap-3"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setReloadTick((prev) => prev + 1)}
                className="text-xs font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {/* Sidebar + Main Content */}
          <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 items-start">
            {/* Sidebar */}
            <LayoutGroup id="profile-sidebar">
              <aside className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-3 shadow-[0_6px_18px_rgba(73,37,21,0.04)] flex flex-row lg:flex-col gap-1.5 overflow-x-auto">
                {sidebarItems.map(({ id, label, icon: Icon }) => {
                  const isActive = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveTab(id)}
                      className={[
                        "relative inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm whitespace-nowrap transition-colors text-left",
                        isActive
                          ? "text-[#492515] dark:text-[#f2e4f7] font-semibold"
                          : "text-[#5a443b] dark:text-[#c7afa3] hover:bg-[#f7eee9] dark:hover:bg-[#2f1f19] font-medium",
                      ].join(" ")}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="profile-active-tab"
                          transition={BREWLY_SPRING}
                          className="absolute inset-0 rounded-xl bg-[#ead8f0] dark:bg-[#3e2948]"
                        />
                      )}
                      <Icon size={17} className="relative z-10" />
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="lg:mt-2 inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-[#9e3328] dark:text-[#f09589] hover:bg-[#fdf0ee] dark:hover:bg-[#3a1f1c] whitespace-nowrap transition-colors text-left"
                >
                  <LogOut size={17} />
                  <span>Logout</span>
                </button>
              </aside>
            </LayoutGroup>

            {/* Right Panel */}
            <div className="space-y-6">
              <AnimatePresence mode="wait">
                {activeTab === "profile" && (
                  <motion.div
                    key="profile-overview-tab"
                    variants={panelFade}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="space-y-6"
                  >
                    {/* Account Information Card */}
                    <div className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-6 shadow-[0_6px_18px_rgba(73,37,21,0.05)]">
                      <h3 className="font-display text-xl font-bold text-[#492515] dark:text-[#f7ece6] mb-4">
                        Account Information
                      </h3>

                      {profileMessage && (
                        <motion.div
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="mb-4 rounded-xl bg-[#eef8f1] dark:bg-[#1a3324] border border-[#cde7d4] dark:border-[#2e5e40] px-3.5 py-2 text-sm text-[#2c7a4b] dark:text-[#7ee0a3]"
                        >
                          {profileMessage}
                        </motion.div>
                      )}

                      <AnimatePresence mode="wait">
                        {editingProfile ? (
                          <motion.form
                            key="profile-edit-form"
                            variants={panelFade}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            onSubmit={handleSaveProfile}
                            className="space-y-4"
                          >
                            <div>
                              <label
                                htmlFor="profile-name-input"
                                className="block text-xs font-semibold uppercase tracking-wider text-[#6e564c] dark:text-[#bfa69b] mb-1.5"
                              >
                                Full Name
                              </label>
                              <input
                                id="profile-name-input"
                                type="text"
                                maxLength={50}
                                value={nameInput}
                                onChange={(e) => setNameInput(e.target.value)}
                                className="w-full max-w-md rounded-full bg-white dark:bg-[#2a1c17] border border-[#e7dad4] dark:border-[#493229] px-4 py-2.5 text-sm text-[#3b2116] dark:text-[#f7ece6] outline-none focus:border-[#a66bc0] focus:ring-2 focus:ring-[#ead8f0] dark:focus:ring-[#4c3059]"
                              />
                            </div>

                            <div className="flex items-center gap-2.5">
                              <MagneticButton
                                type="submit"
                                disabled={savingProfile}
                                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#743d23] hover:bg-[#5c2e19] dark:bg-[#9c5332] text-white text-sm font-semibold disabled:opacity-60"
                              >
                                <Check size={15} />
                                <span>
                                  {savingProfile ? "Saving..." : "Save Changes"}
                                </span>
                              </MagneticButton>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProfile(false);
                                  setNameInput(displayUser?.name || "");
                                }}
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#e7dad4] dark:border-[#493229] text-sm font-medium text-[#5a443b] dark:text-[#d7c2b7] hover:bg-[#f7eee9] dark:hover:bg-[#31201a]"
                              >
                                <X size={15} />
                                <span>Cancel</span>
                              </button>
                            </div>
                          </motion.form>
                        ) : (
                          <motion.dl
                            key="profile-info-read"
                            variants={panelFade}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="divide-y divide-[#f2e6e0] dark:divide-[#35231c] text-sm m-0"
                          >
                            <div className="py-3 grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1">
                              <dt className="font-medium text-[#755e54] dark:text-[#bfa69b]">
                                Full Name
                              </dt>
                              <dd className="font-semibold text-[#492515] dark:text-[#f7ece6] m-0">
                                {displayUser?.name || "—"}
                              </dd>
                            </div>
                            <div className="py-3 grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1">
                              <dt className="font-medium text-[#755e54] dark:text-[#bfa69b]">
                                Email Address
                              </dt>
                              <dd className="font-semibold text-[#492515] dark:text-[#f7ece6] m-0">
                                {displayUser?.email || "—"}
                              </dd>
                            </div>
                            <div className="py-3 grid grid-cols-1 sm:grid-cols-[170px_1fr] gap-1">
                              <dt className="font-medium text-[#755e54] dark:text-[#bfa69b]">
                                Member Since
                              </dt>
                              <dd className="font-semibold text-[#492515] dark:text-[#f7ece6] m-0">
                                {formatMemberSince(displayUser?.createdAt)}
                              </dd>
                            </div>
                          </motion.dl>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Preferences Summary */}
                    <div className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-6 shadow-[0_6px_18px_rgba(73,37,21,0.05)]">
                      <div className="flex items-center justify-between gap-3 mb-4">
                        <h3 className="font-display text-xl font-bold text-[#492515] dark:text-[#f7ece6] m-0">
                          My Preferences
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveTab("preferences")}
                          className="text-xs sm:text-sm font-semibold text-[#8d54a5] dark:text-[#d2a3e8] hover:text-[#6f3e84]"
                        >
                          Manage Preferences
                        </button>
                      </div>

                      {selectedPrefs.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {selectedPrefs.map((pref) => (
                            <span
                              key={pref}
                              className="px-3.5 py-1.5 rounded-full bg-[#f4eaf8] dark:bg-[#3a2644] text-[#5e3872] dark:text-[#e4c6f2] text-xs sm:text-sm font-medium"
                            >
                              {pref}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-[#6e564c] dark:text-[#bfa69b] m-0">
                          No cafe preferences selected yet. Click &ldquo;Manage
                          Preferences&rdquo; to pick your favourite cafe vibes.
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}

                {activeTab === "preferences" && (
                  <motion.div
                    key="profile-preferences-tab"
                    variants={panelFade}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-6 shadow-[0_6px_18px_rgba(73,37,21,0.05)]"
                  >
                    <h3 className="font-display text-xl font-bold text-[#492515] dark:text-[#f7ece6] mb-1.5">
                      Cafe Preferences
                    </h3>
                    <p className="text-sm text-[#6e564c] dark:text-[#bfa69b] mb-5">
                      Choose the cafe styles and vibes you enjoy most.
                    </p>

                    <div className="flex flex-wrap gap-2.5 mb-6">
                      {PREFERENCE_OPTIONS.map((pref) => {
                        const active = selectedPrefs.includes(pref);
                        return (
                          <motion.button
                            layout
                            key={pref}
                            type="button"
                            whileHover={{ scale: 1.04 }}
                            whileTap={{ scale: 0.93 }}
                            onClick={() => togglePreference(pref)}
                            aria-pressed={active}
                            className={[
                              "inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-colors",
                              active
                                ? "bg-[#ead8f0] border-[#cba7da] text-[#492515] dark:bg-[#3e2948] dark:border-[#6c487c] dark:text-[#f2e4f7]"
                                : "bg-[#fffaf8] border-[#e7dad4] text-[#5a443b] hover:bg-[#f5eae4] dark:bg-[#2a1c17] dark:border-[#493229] dark:text-[#d7c2b7] dark:hover:bg-[#35231c]",
                            ].join(" ")}
                          >
                            <AnimatePresence>
                              {active && (
                                <motion.span
                                  initial={{ scale: 0, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  exit={{ scale: 0, opacity: 0 }}
                                  transition={{
                                    type: "spring",
                                    stiffness: 450,
                                    damping: 20,
                                  }}
                                  className="inline-flex"
                                >
                                  <Check size={14} />
                                </motion.span>
                              )}
                            </AnimatePresence>
                            <span>{pref}</span>
                          </motion.button>
                        );
                      })}
                    </div>

                    {prefsMessage && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-4 rounded-xl bg-[#eef8f1] dark:bg-[#1a3324] border border-[#cde7d4] dark:border-[#2e5e40] px-3.5 py-2 text-sm text-[#2c7a4b] dark:text-[#7ee0a3]"
                      >
                        {prefsMessage}
                      </motion.div>
                    )}

                    <MagneticButton
                      type="button"
                      onClick={handleSavePreferences}
                      disabled={savingPrefs}
                      className="px-5 py-2.5 rounded-full bg-[#743d23] hover:bg-[#5c2e19] dark:bg-[#9c5332] dark:hover:bg-[#824225] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                    >
                      {savingPrefs ? "Saving..." : "Save Preferences"}
                    </MagneticButton>
                  </motion.div>
                )}
              </AnimatePresence>

              {(activeTab === "recent" || activeTab === "profile") && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.34, ease: BREWLY_EASE }}
                  className="rounded-2xl bg-[#fffdfb] dark:bg-[#221612] border border-[#eadfda] dark:border-[#3b2720] p-6 shadow-[0_6px_18px_rgba(73,37,21,0.05)]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold text-[#492515] dark:text-[#f7ece6] m-0">
                        Recently Viewed Cafes
                      </h3>
                      <p className="text-xs sm:text-sm text-[#6e564c] dark:text-[#bfa69b] m-0 mt-0.5">
                        Cafes you recently explored on BREWLY.
                      </p>
                    </div>

                    {recentCafes.length > 0 && (
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleClearHistory}
                        disabled={clearingHistory}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#edd2ce] dark:border-[#6a342e] text-xs font-semibold text-[#9e3328] dark:text-[#f09589] hover:bg-[#fdf0ee] dark:hover:bg-[#3a1f1c] transition-colors disabled:opacity-60"
                      >
                        <Trash2 size={13} />
                        <span>
                          {clearingHistory ? "Clearing..." : "Clear History"}
                        </span>
                      </motion.button>
                    )}
                  </div>

                  {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[0, 1].map((idx) => (
                        <ShimmerSkeleton key={idx} className="h-56 rounded-2xl" />
                      ))}
                    </div>
                  ) : recentCafes.length > 0 ? (
                    <motion.div
                      variants={staggerContainer(0.07, 0.02)}
                      initial="hidden"
                      animate="visible"
                      className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                    >
                      <AnimatePresence mode="popLayout">
                        {recentCafes.map((cafe) => (
                          <CafeCard key={cafe.placeId || cafe.id} cafe={cafe} />
                        ))}
                      </AnimatePresence>
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="rounded-xl bg-[#fff8f5] dark:bg-[#19100c] border border-[#efe2dc] dark:border-[#34221b] p-6 text-center"
                    >
                      <p className="text-sm text-[#6e564c] dark:text-[#bfa69b] mb-3">
                        You haven&apos;t viewed any cafes yet.
                      </p>
                      <Link
                        to="/explore"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#743d23] dark:bg-[#9c5332] text-white text-xs sm:text-sm font-semibold"
                      >
                        Explore Cafes
                      </Link>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
