import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { RequireRole } from "./auth/RequireRole";
import { useT } from "./i18n";
import { PlayerLayout } from "./layouts/PlayerLayout";
import { ScreenLayout } from "./layouts/ScreenLayout";
import JoinName from "./pages/JoinName";
import JoinPin from "./pages/JoinPin";
import About from "./pages/About";
import ForFans from "./pages/ForFans";
import ForClubs from "./pages/ForClubs";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import VerifyEmail from "./pages/VerifyEmail";
import Play from "./pages/Play";
import Screen from "./pages/Screen";

const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const AdminAnalytics = lazy(() => import("./pages/admin/AdminAnalytics"));
const AdminGames = lazy(() => import("./pages/admin/AdminGames"));
const GameWizard = lazy(() => import("./pages/admin/GameWizard"));
const GameDetail = lazy(() => import("./pages/admin/GameDetail"));
const AdminFans = lazy(() => import("./pages/admin/AdminFans"));
const FanDetail = lazy(() => import("./pages/admin/FanDetail"));
const AdminBank = lazy(() => import("./pages/admin/AdminBank"));
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminPasswordReset = lazy(() => import("./pages/admin/AdminPasswordReset"));
const Me = lazy(() => import("./pages/Me"));
const MyGames = lazy(() => import("./pages/MyGames"));
const Settings = lazy(() => import("./pages/Settings"));

/** React Router keeps the scroll position on navigation; a new page starts at the top. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  const t = useT();
  return (
    <Suspense fallback={<div className="page center">{t.loading}</div>}>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/fans" element={<ForFans />} />
        <Route path="/clubs" element={<ForClubs />} />
        <Route path="/about" element={<About />} />
        <Route path="/join" element={<JoinPin />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route element={<PlayerLayout />}>
          <Route path="/join/name" element={<JoinName />} />
          <Route path="/play" element={<Play />} />
          <Route
            path="/me"
            element={
              <RequireRole roles={["fan"]}>
                <Me />
              </RequireRole>
            }
          />
          <Route
            path="/me/games"
            element={
              <RequireRole roles={["fan"]}>
                <MyGames />
              </RequireRole>
            }
          />
          <Route
            path="/me/settings"
            element={
              <RequireRole roles={["fan"]}>
                <Settings />
              </RequireRole>
            }
          />
        </Route>

        <Route element={<ScreenLayout />}>
          <Route path="/screen/:token" element={<Screen />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/reset-password" element={<AdminPasswordReset />} />
        <Route
          path="/admin"
          element={
            <RequireRole roles={["manager"]} redirectTo="/admin/login">
              <AdminLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="games" replace />} />
          <Route path="games" element={<AdminGames />} />
          <Route path="games/new" element={<GameWizard />} />
          <Route path="games/:id/edit" element={<GameWizard />} />
          <Route path="games/:id" element={<GameDetail />} />
          <Route path="bank" element={<AdminBank />} />
          <Route path="fans" element={<AdminFans />} />
          <Route path="fans/:id" element={<FanDetail />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
