import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ClipboardCheck,
  Inbox,
  Users2,
  UserRound,
  TrendingUp,
  Briefcase,
} from "lucide-react";

import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../hooks/UseAuth";
import { getPendingApprovals } from "../../bde/services/leadApi";

const NAV_ITEMS = [
  { path: "/manager/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/manager/pending-approvals", label: "Pending Approvals", icon: ClipboardCheck, badgeKey: "pending" },
  { path: "/manager/inquiry-queue", label: "Inquiry Queue", icon: Inbox },
  { path: "/manager/all-leads", label: "All Leads", icon: Users2 },
  { path: "/manager/my-team", label: "My Team", icon: UserRound },
  { path: "/manager/opportunities", label: "Opportunities", icon: TrendingUp },
];

export default function Sidebar({ sidebarOpen, setSidebarOpen }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const initials = user?.name
    ? user.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : 'MG';

  const [pendingCount, setPendingCount] = useState(null);

  useEffect(() => {
    getPendingApprovals().then(res => {
      const arr = Array.isArray(res) ? res : (Array.isArray(res?.approvals) ? res.approvals : Array.isArray(res?.data) ? res.data : null);
      if (arr !== null) setPendingCount(arr.length);
    }).catch(() => {});
  }, []);

  const handleNavClick = (path) => {
    navigate(path);
    setSidebarOpen(false);
  };

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className="hidden md:flex flex-col w-64 bg-[#5F473B] text-white shrink-0 shadow-xl">

        {/* LOGO */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
          <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center">
            <Briefcase size={18} />
          </div>
          <div>
            <p className="text-sm font-bold tracking-wide">CraftEdge World</p>
            <p className="text-[10px] text-white/60">Internal CRM</p>
          </div>
        </div>

        {/* NAV */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map(({ path, label, icon: Icon, badgeKey }) => {
            const active = location.pathname === path || location.pathname.startsWith(path + "/");
            const badgeValue = badgeKey === "pending" ? pendingCount : null;

            return (
              <button
                key={path}
                onClick={() => handleNavClick(path)}
                className={`relative w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition
                  ${active
                    ? "bg-white/20 text-white font-semibold"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                  }`}
              >
                {active && (
                  <div className="absolute left-0 top-1 bottom-1 w-1 bg-white rounded-r-md" />
                )}
                <Icon size={18} className={active ? "text-white" : "text-white/60"} />
                <span className="flex-1 text-left">{label}</span>
                {badgeValue !== null && (
                  <span className="bg-white text-[#5F473B] text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {badgeValue}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* USER */}
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">
              {initials}
            </div>
            <div>
              <p className="text-sm font-semibold">{user?.name || 'Manager'}</p>
              <p className="text-[11px] text-white/60">Sales Manager</p>
            </div>
          </div>
        </div>

      </aside>
    </>
  );
}
