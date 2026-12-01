import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, UserRound } from "lucide-react";
import AuthLayout from "../components/layout/AuthLayout";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errorHandler";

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
      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        {error && (
          <div
            role="alert"
            className="rounded-xl bg-[#fdf0ee] border border-[#f0c7c2] px-4 py-3 text-sm text-[#8d3326]"
          >
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="signup-name"
            className="block text-xs font-semibold uppercase tracking-wider text-[#6e564c] mb-1.5"
          >
            Full Name
          </label>
          <div className="flex items-center gap-2.5 rounded-full bg-white border border-[#e7dad4] px-4 py-2.5 focus-within:border-[#a66bc0] focus-within:ring-2 focus-within:ring-[#ead8f0] shadow-xs">
            <UserRound size={17} className="text-[#8b6f63] shrink-0" />
            <input
              id="signup-name"
              type="text"
              autoComplete="name"
              required
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-[#3b2116] placeholder:text-[#9c877e]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#6e564c] mb-1.5"
          >
            Email Address
          </label>
          <div className="flex items-center gap-2.5 rounded-full bg-white border border-[#e7dad4] px-4 py-2.5 focus-within:border-[#a66bc0] focus-within:ring-2 focus-within:ring-[#ead8f0] shadow-xs">
            <Mail size={17} className="text-[#8b6f63] shrink-0" />
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-[#3b2116] placeholder:text-[#9c877e]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-password"
            className="block text-xs font-semibold uppercase tracking-wider text-[#6e564c] mb-1.5"
          >
            Password
          </label>
          <div className="flex items-center gap-2.5 rounded-full bg-white border border-[#e7dad4] px-4 py-2.5 focus-within:border-[#a66bc0] focus-within:ring-2 focus-within:ring-[#ead8f0] shadow-xs">
            <Lock size={17} className="text-[#8b6f63] shrink-0" />
            <input
              id="signup-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 8 characters)"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-[#3b2116] placeholder:text-[#9c877e]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="text-[#8b7368] hover:text-[#492515] p-0.5"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-confirm"
            className="block text-xs font-semibold uppercase tracking-wider text-[#6e564c] mb-1.5"
          >
            Confirm Password
          </label>
          <div className="flex items-center gap-2.5 rounded-full bg-white border border-[#e7dad4] px-4 py-2.5 focus-within:border-[#a66bc0] focus-within:ring-2 focus-within:ring-[#ead8f0] shadow-xs">
            <Lock size={17} className="text-[#8b6f63] shrink-0" />
            <input
              id="signup-confirm"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm Password"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-[#3b2116] placeholder:text-[#9c877e]"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              aria-label={showConfirm ? "Hide password" : "Show password"}
              className="text-[#8b7368] hover:text-[#492515] p-0.5"
            >
              {showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-full bg-[#743d23] hover:bg-[#5c2e19] text-white font-semibold text-[15px] shadow-[0_6px_18px_rgba(116,61,35,0.22)] transition-colors disabled:opacity-60 mt-2"
        >
          {submitting ? "Creating Account..." : "Sign Up"}
        </button>

        <p className="pt-3 text-center text-sm text-[#6e564c]">
          Already have an account?{" "}
          <Link
            to="/login"
            state={{ from: location.state?.from }}
            className="font-semibold text-[#8d54a5] hover:text-[#6f3e84] underline-offset-2 hover:underline"
          >
            Login
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
