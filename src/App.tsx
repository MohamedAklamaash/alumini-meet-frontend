import { lazy, Suspense } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Toaster } from "sonner";
import { Home } from "@/pages/Home";
import ProtectedRoute from "@/components/ProtectedRoute";

const Signup = lazy(() => import("@/pages/Signup"));
const VerifyOtp = lazy(() => import("@/pages/VerifyOtp"));
const SignIn = lazy(() => import("@/pages/SignIn"));
const AuthCallback = lazy(() => import("@/pages/AuthCallback"));
const ForgotPassword = lazy(() => import("@/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("@/pages/ResetPassword"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const ProfileForm = lazy(() => import("@/pages/ProfileForm"));
const EventDetails = lazy(() => import("@/pages/EventDetails"));
const Profile = lazy(() => import("@/pages/Profile"));
const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard"));

const Fallback = () => <div className="min-h-screen bg-paper" aria-busy="true" />;

const titles: Record<string, string> = {
  "/signup": "Create your account",
  "/signin": "Sign in",
  "/verify-otp": "Verify your email",
  "/forgot-password": "Forgot password",
  "/reset-password": "Reset password",
  "/dashboard": "Your dashboard",
  "/profile": "Your profile",
  "/profile-update": "Complete your profile",
  "/admin": "Organiser dashboard",
};

function PageMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const own = titles[pathname];
    document.title = own ? `${own} | Alumni Meet` : document.title;
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement("meta");
      robots.name = "robots";
      document.head.appendChild(robots);
    }
    robots.content = pathname === "/" ? "index,follow" : "noindex,nofollow";
  }, [pathname]);
  return null;
}

function App() {
  return (
    <>
      <PageMeta />
      <Toaster />
      <Suspense fallback={<Fallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile-update" element={<ProfileForm />} />
            <Route path="/events/:eventId" element={<EventDetails />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
