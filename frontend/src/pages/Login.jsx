import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import AuthLayout from "../components/layout/AuthLayout";
import MagneticButton from "../components/common/MagneticButton";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errorHandler";
import {
  errorShake,
  fadeUpItem,
  staggerContainer,
} from "../utils/motionVariants";

export default function Login() {
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from
    ? `${location.state.from.pathname || "/"}${location.state.from.search || ""}`
    : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!loading && isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await login({ email: trimmedEmail, password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to sign in. Please check your credentials.")
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Welcome Back!" subtitle="Login to your BREWLY account">
      <motion.form
        variants={staggerContainer(0.065, 0.04)}
        initial="hidden"
        animate="visible"
        onSubmit={handleSubmit}
        className="space-y-4"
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
            htmlFor="login-email"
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
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-[#3b2116] dark:text-[#f7ece6] placeholder:text-[#9c877e] dark:placeholder:text-[#8f7468]"
            />
          </div>
        </motion.div>

        <motion.div variants={fadeUpItem}>
          <label
            htmlFor="login-password"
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
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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
        </motion.div>

        <motion.div variants={fadeUpItem}>
          <MagneticButton
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-[#743d23] hover:bg-[#5c2e19] dark:bg-[#9c5332] dark:hover:bg-[#824225] text-white font-semibold text-[15px] shadow-[0_6px_18px_rgba(116,61,35,0.22)] transition-colors disabled:opacity-60 mt-2 inline-flex items-center justify-center gap-2"
          >
            {submitting && <Loader2 size={17} className="animate-spin" />}
            <span>{submitting ? "Logging in..." : "Login"}</span>
          </MagneticButton>
        </motion.div>

        <motion.p
          variants={fadeUpItem}
          className="pt-3 text-center text-sm text-[#6e564c] dark:text-[#bfa69b]"
        >
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            state={{ from: location.state?.from }}
            className="font-semibold text-[#8d54a5] dark:text-[#d2a3e8] hover:text-[#6f3e84] underline-offset-2 hover:underline"
          >
            Sign Up
          </Link>
        </motion.p>
      </motion.form>
    </AuthLayout>
  );
}
