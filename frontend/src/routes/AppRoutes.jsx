import { Suspense, lazy } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "motion/react";
import ProtectedRoute from "../components/common/ProtectedRoute";
import PageTransition from "../components/common/PageTransition";

const Home = lazy(() => import("../pages/Home"));
const Explore = lazy(() => import("../pages/Explore"));
const CafeDetails = lazy(() => import("../pages/CafeDetails"));
const About = lazy(() => import("../pages/About"));
const Login = lazy(() => import("../pages/Login"));
const Signup = lazy(() => import("../pages/Signup"));
const Favourites = lazy(() => import("../pages/Favourites"));
const Profile = lazy(() => import("../pages/Profile"));

function PageLoadingFallback() {
  return (
    <div className="min-h-screen bg-[#fff8f5] dark:bg-[#160e0b] flex items-center justify-center px-4">
      <div className="flex flex-col items-center gap-3 text-[#743d23] dark:text-[#e6c3af]">
        <div className="w-9 h-9 rounded-full border-2 border-[#ead8f0] dark:border-[#3d2948] border-t-[#743d23] dark:border-t-[#d6a9ea] animate-spin" />
        <p className="text-sm font-medium tracking-wide">Brewing your view...</p>
      </div>
    </div>
  );
}

export default function AppRoutes() {
  const location = useLocation();

  return (
    <Suspense fallback={<PageLoadingFallback />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageTransition>
                <Home />
              </PageTransition>
            }
          />
          <Route
            path="/explore"
            element={
              <PageTransition>
                <Explore />
              </PageTransition>
            }
          />
          <Route
            path="/cafe/:placeId"
            element={
              <PageTransition>
                <CafeDetails />
              </PageTransition>
            }
          />
          <Route
            path="/about"
            element={
              <PageTransition>
                <About />
              </PageTransition>
            }
          />
          <Route
            path="/login"
            element={
              <PageTransition>
                <Login />
              </PageTransition>
            }
          />
          <Route
            path="/signup"
            element={
              <PageTransition>
                <Signup />
              </PageTransition>
            }
          />
          <Route
            path="/favourites"
            element={
              <PageTransition>
                <ProtectedRoute>
                  <Favourites />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route
            path="/profile"
            element={
              <PageTransition>
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              </PageTransition>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}
