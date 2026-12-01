import { useMemo, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Check, Eye, EyeOff, Loader2, Lock, Mail, UserRound } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import AuthLayout from "../components/layout/AuthLayout";
import MagneticButton from "../components/common/MagneticButton";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errorHandler";
import {
  BREWLY_EASE,
  errorShake,
  fadeUpItem,
  staggerContainer,
} from "../utils/motionVariants";

function getPasswordStrength(value) {
  if (!value) return { score: 0, label: "", color: "#e7dad4", percent: "0%" };

  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  if (score <= 1) {
    return { score: 1, label: "Weak", color: "#c95b5b", percent: "28%" };
  }
  if (score === 2) {
    return { score: 2, label: "Fair", color: "#d68a27", percent: "55%" };
  }
  if (score === 3) {
    return { score: 3, label: "Good", color: "#a66bc0", percent: "80%" };
  }
  return { score: 4, label: "Strong", color: "#3d9a63", percent: "100%" };
}

export default function Signup() {
  const { register, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from
    ? `${location.state.from.pathname || "/"}${location.state.from.search || ""}`
    : "/";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;

  if (!loading && isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }

    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await register({
        name: trimmedName,
        email: trimmedEmail,
        password,
      });
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Unable to create your account right now."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join BREWLY and start exploring cafes"
    >
      <motion.form
        variants={staggerContainer(0.055, 0.04)}
        initial="hidden"
        animate="visible"
        onSubmit={handleSubmit}
        className="space-y-3.5"
        noValidate
      >
        <AnimatePresence>
          {error && (
            <motion.div
              key={error}
              role="alert"
              variants={errorShake}
              initial="initial"
              animate="animate"
              exit="exit"
              className="rounded-xl bg-[#fdf0ee] dark:bg-[#3a1d1a] border border-[#f0c7c2] dark:border-[#6a342e] px-4 py-3 text-sm text-[#8d3326] dark:text-[#f5a89f]"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div variants={fadeUpItem}>
          <label
            htmlFor="signup-name"
            className="block text-xs font-semibold uppercase tracking-wider text-[#6e564c] dark:text-[#bfa69b] mb-1.5"
          >
            Full Name
          </label>
          <div className="group flex items-center gap-2.5 rounded-full bg-white dark:bg-[#241712] border border-[#e7dad4] dark:border-[#3d2921] px-4 py-2.5 transition-all duration-200 focus-within:border-[#a66bc0] focus-within:ring-2 focus-within:ring-[#ead8f0] dark:focus-within:ring-[#4c3059] shadow-xs">
            <UserRound
              size={17}
              className="text-[#8b6f63] dark:text-[#b49b8f] group-focus-within:text-[#a66bc0] transition-colors shrink-0"
            />
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              required
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-[#3b2116] dark:text-[#f7ece6] placeholder:text-[#9c877e] dark:placeholder:text-[#8f7468]"
            />
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem}>
          <label
            htmlFor="signup-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#6e564c] dark:text-[#bfa69b] mb-1.5"
          >
            Email Address
          </label>
          <div className="group flex items-center gap-2.5 rounded-full bg-white dark:bg-[#241712] border border-[#e7dad4] dark:border-[#3d2921] px-4 py-2.5 transition-all duration-200 focus-within:border-[#a66bc0] focus-within:ring-2 focus-within:ring-[#ead8f0] dark:focus-within:ring-[#4c3059] shadow-xs">
            <Mail
              size={17}
              className="text-[#8b6f63] dark:text-[#b49b8f] group-focus-within:text-[#a66bc0] transition-colors shrink-0"
            />
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-[#3b2116] dark:text-[#f7ece6] placeholder:text-[#9c877e] dark:placeholder:text-[#8f7468]"
            />
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem}>
          <label
            htmlFor="signup-password"
            className="block text-xs font-semibold uppercase tracking-wider text-[#6e564c] dark:text-[#bfa69b] mb-1.5"
          >
            Password
          </label>
          <div className="group flex items-center gap-2.5 rounded-full bg-white dark:bg-[#241712] border border-[#e7dad4] dark:border-[#3d2921] px-4 py-2.5 transition-all duration-200 focus-within:border-[#a66bc0] focus-within:ring-2 focus-within:ring-[#ead8f0] dark:focus-within:ring-[#4c3059] shadow-xs">
            <Lock
              size={17}
              className="text-[#8b6f63] dark:text-[#b49b8f] group-focus-within:text-[#a66bc0] transition-colors shrink-0"
            />
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 8 characters)"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-[#3b2116] dark:text-[#f7ece6] placeholder:text-[#9c877e] dark:placeholder:text-[#8f7468]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-[#8b7368] dark:text-[#bfa69b] hover:text-[#492515] dark:hover:text-[#f7ece6] p-0.5 flex items-center justify-center"
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={showPassword ? "hide" : "show"}
                  initial={{ opacity: 0, rotateX: -75 }}
                  animate={{ opacity: 1, rotateX: 0 }}
                  exit={{ opacity: 0, rotateX: 75 }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>

          <AnimatePresence>
            {password.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: BREWLY_EASE }}
                className="overflow-hidden px-2 pt-2"
              >
                <div className="h-1.5 w-full rounded-full bg-[#efe2dc] dark:bg-[#34221b] overflow-hidden">
                  <motion.div
                    initial={{ width: "0%" }}
                    animate={{
                      width: strength.percent,
                      backgroundColor: strength.color,
                    }}
                    transition={{ duration: 0.3, ease: BREWLY_EASE }}
                    className="h-full rounded-full"
                  />
                </div>
                <p className="mt-1 text-[11.5px] font-medium text-[#6e564c] dark:text-[#bfa69b] m-0">
                  Password strength:{" "}
                  <span style={{ color: strength.color }}>{strength.label}</span>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div variants={fadeUpItem}>
          <label
            htmlFor="signup-confirm"
            className="block text-xs font-semibold uppercase tracking-wider text-[#6e564c] dark:text-[#bfa69b] mb-1.5"
          >
            Confirm Password
          </label>
          <div className="group flex items-center gap-2.5 rounded-full bg-white dark:bg-[#241712] border border-[#e7dad4] dark:border-[#3d2921] px-4 py-2.5 transition-all duration-200 focus-within:border-[#a66bc0] focus-within:ring-2 focus-within:ring-[#ead8f0] dark:focus-within:ring-[#4c3059] shadow-xs">
            <Lock
              size={17}
              className="text-[#8b6f63] dark:text-[#b49b8f] group-focus-within:text-[#a66bc0] transition-colors shrink-0"
            />
            <input
              id="signup-confirm"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-[#3b2116] dark:text-[#f7ece6] placeholder:text-[#9c877e] dark:placeholder:text-[#8f7468]"
            />
            <AnimatePresence>
              {passwordsMatch && (
                <motion.span
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 450, damping: 20 }}
                  className="text-[#3d9a63] shrink-0"
                  aria-label="Passwords match"
                >
                  <Check size={16} />
                </motion.span>
              )}
            </AnimatePresence>
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? "Hide password" : "Show password"}
              className="text-[#8b7368] dark:text-[#bfa69b] hover:text-[#492515] dark:hover:text-[#f7ece6] p-0.5 flex items-center justify-center"
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={showConfirm ? "hide" : "show"}
                  initial={{ opacity: 0, rotateX: -75 }}
                  animate={{ opacity: 1, rotateX: 0 }}
                  exit={{ opacity: 0, rotateX: 75 }}
                  transition={{ duration: 0.16 }}
                  className="inline-flex"
                >
                  {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem}>
          <MagneticButton
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-[#743d23] hover:bg-[#5c2e19] dark:bg-[#9c5332] dark:hover:bg-[#824225] text-white font-semibold text-[15px] shadow-[0_6px_18px_rgba(116,61,35,0.22)] transition-colors disabled:opacity-60 mt-2 inline-flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 size={17} className="animate-spin" />}
            <span>{submitting ? "Creating Account..." : "Sign Up"}</span>
          </MagneticButton>
        </motion.div>

        <motion.p
          variants={fadeUpItem}
          className="pt-3 text-center text-sm text-[#6e564c] dark:text-[#bfa69b]"
        >
          Already have an account?{" "}
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="font-semibold text-[#8d54a5] dark:text-[#d2a3e8] hover:text-[#6f3e84] underline-offset-2 hover:underline"
          >
            Login
          </Link>
        </motion.p>
      </motion.form>
    </AuthLayout>
  );
}
