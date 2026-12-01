import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

/** Tabs of the manager cabinet. */
const TABS = [
  { to: "/admin/games", label: "Games" },
  { to: "/admin/bank", label: "Question bank" },
  { to: "/admin/fans", label: "Fans" },
  { to: "/admin/analytics", label: "Analytics" },
  { to: "/admin/settings", label: "Settings" },
];

export default function AdminLayout() {
  const { viewer, signOut } = useAuth();
  const name = viewer?.kind === "manager" ? viewer.manager.name : "";

  return (
    <div className="admin">
      <aside className="sidebar">
        <strong>RoundPicks Admin</strong>
        <nav>
          {TABS.map((tab) => (
            <NavLink key={tab.to} to={tab.to}>
              {tab.label}
            </NavLink>
          ))}
        </nav>
        <div>
          <p>{name}</p>
          <button className="btn" onClick={() => void signOut()}>
            Log out
          </button>
        </div>
      </aside>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
