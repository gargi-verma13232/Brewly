import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail } from "lucide-react";
import AuthLayout from "../components/layout/AuthLayout";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../utils/errorHandler";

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
      setError(getErrorMessage(err, "Unable to sign in. Please check your credentials."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Welcome Back!"
      subtitle="Login to your BREWLY account"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
            htmlFor="login-email"
            className="block text-xs font-semibold uppercase tracking-wider text-[#6e564c] mb-1.5"
          >
            Email Address
          </label>
          <div className="flex items-center gap-2.5 rounded-full bg-white border border-[#e7dad4] px-4 py-2.5 focus-within:border-[#a66bc0] focus-within:ring-2 focus-within:ring-[#ead8f0] shadow-xs">
            <Mail size={17} className="text-[#8b6f63] shrink-0" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-[#3b2116] placeholder:text-[#9c877e]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-semibold uppercase tracking-wider text-[#6e564c] mb-1.5"
          >
            Password
          </label>
          <div className="flex items-center gap-2.5 rounded-full bg-white border border-[#e7dad4] px-4 py-2.5 focus-within:border-[#a66bc0] focus-within:ring-2 focus-within:ring-[#ead8f0] shadow-xs">
            <Lock size={17} className="text-[#8b6f63] shrink-0" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 rounded-full bg-[#743d23] hover:bg-[#5c2e19] text-white font-semibold text-[15px] shadow-[0_6px_18px_rgba(116,61,35,0.22)] transition-colors disabled:opacity-60 mt-2"
        >
          {submitting ? "Logging in..." : "Login"}
        </button>

        <p className="pt-3 text-center text-sm text-[#6e564c]">
          Don&apos;t have an account?{" "}
          <Link
            to="/signup"
            state={{ from: location.state?.from }}
            className="font-semibold text-[#8d54a5] hover:text-[#6f3e84] underline-offset-2 hover:underline"
          >
            Sign Up
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
