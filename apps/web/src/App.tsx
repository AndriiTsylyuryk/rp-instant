import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { RequireRole } from "./auth/RequireRole";
import { PlayerLayout } from "./layouts/PlayerLayout";
import { ScreenLayout } from "./layouts/ScreenLayout";
import JoinName from "./pages/JoinName";
import JoinPin from "./pages/JoinPin";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import VerifyEmail from "./pages/VerifyEmail";
import Play from "./pages/Play";
import Screen from "./pages/Screen";

const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const AdminPlaceholder = lazy(() => import("./pages/admin/AdminPlaceholder"));
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const Me = lazy(() => import("./pages/Me"));

export default function App() {
  return (
    <Suspense fallback={<div className="page center">Loading…</div>}>
      <Routes>
        <Route element={<PlayerLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/join" element={<JoinPin />} />
          <Route path="/join/name" element={<JoinName />} />
          <Route path="/login" element={<Login />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/play" element={<Play />} />
          <Route
            path="/me"
            element={
              <RequireRole roles={["fan"]}>
                <Me />
              </RequireRole>
            }
          />
        </Route>

        <Route element={<ScreenLayout />}>
          <Route path="/screen/:token" element={<Screen />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin"
          element={
            <RequireRole roles={["manager"]} redirectTo="/admin/login">
              <AdminLayout />
            </RequireRole>
          }
        >
          <Route index element={<Navigate to="games" replace />} />
          <Route path="games" element={<AdminPlaceholder title="Games" />} />
          <Route
            path="bank"
            element={<AdminPlaceholder title="Question bank" />}
          />
          <Route path="fans" element={<AdminPlaceholder title="Fans" />} />
          <Route
            path="analytics"
            element={<AdminPlaceholder title="Analytics" />}
          />
          <Route
            path="settings"
            element={<AdminPlaceholder title="Settings" />}
          />
        </Route>
      </Routes>
    </Suspense>
  );
}
