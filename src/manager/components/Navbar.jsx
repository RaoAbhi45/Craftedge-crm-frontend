import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  ArrowLeft,
  Plus,
  User,
  LogOut,
} from "lucide-react";

import { useNavigate, useLocation } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { useAuth } from "../../hooks/UseAuth";

export default function Navbar({ setSidebarOpen, sidebarOpen }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout, user } = useAuth();
  const path = location.pathname;

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [avatarDropdownOpen, setAvatarDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);
  const avatarDropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
      if (avatarDropdownRef.current && !avatarDropdownRef.current.contains(e.target)) setAvatarDropdownOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ✅ FIX: /manager/lead/123 → split[3] = "123"
  const getId = () => path.split("/")[3];

  const leadId =
    path.startsWith("/manager/lead/") || path.startsWith("/manager/lead-review/")
      ? getId()
      : null;

  const inquiryId = path.startsWith("/manager/inquiries/") ? getId() : null;

  /* TITLE */
  const getTitle = () => {
    if (path.startsWith("/manager/add-manual")) return "Add New Lead";
    if (path.startsWith("/manager/lead-review")) return `Lead Review (${leadId})`;
    if (path.startsWith("/manager/lead/")) return `Lead Details (${leadId})`;
    if (path.startsWith("/manager/inquiries/")) return `Inquiry Detail (${inquiryId})`;
    if (path.startsWith("/manager/opportunities")) return "Opportunities";
    if (path.startsWith("/manager/all-leads")) return "All Leads";
    if (path.startsWith("/manager/my-team")) return "My Team";
    if (path.startsWith("/manager/inquiry-queue")) return "Inquiry Queue";
    if (path.startsWith("/manager/pending-approvals")) return "Pending Approvals";
    if (path.startsWith("/manager/bulk-upload")) return "Bulk Upload";
    if (path.startsWith("/manager/my-profile")) return "My Profile";
    return "Dashboard";
  };

  /* BREADCRUMB */
  const getBreadcrumb = () => {
    // parts: ["manager", "lead", "123"]
    const parts = path.split("/").filter(Boolean);
    const page = parts[1]; // after "manager"
    const id = parts[2];

    if (page === "add-manual") return ["CraftEdge", "All Leads", "Add New Lead"];
    if (page === "lead-review") return ["CraftEdge", "Pending Approvals", id];
    if (page === "lead") return ["CraftEdge", "All Leads", id];
    if (page === "inquiries") return ["CraftEdge", "Inquiry Queue", id];
    if (page === "opportunities") return id ? ["CraftEdge", "Opportunities", id] : ["CraftEdge", "Opportunities"];
    if (page === "all-leads") return ["CraftEdge", "All Leads"];
    if (page === "my-team") return ["CraftEdge", "My Team"];
    if (page === "inquiry-queue") return ["CraftEdge", "Inquiry Queue"];
    if (page === "pending-approvals") return ["CraftEdge", "Pending Approvals"];
    if (page === "bulk-upload") return ["CraftEdge", "Bulk Upload"];
    if (page === "my-profile") return ["CraftEdge", "My Profile"];
    return ["CraftEdge", "Dashboard"];
  };

  const steps = getBreadcrumb();

  const handleBreadcrumbClick = (step) => {
    const routes = {
      Dashboard: "/manager/dashboard",
      "Pending Approvals": "/manager/pending-approvals",
      "Inquiry Queue": "/manager/inquiry-queue",
      "All Leads": "/manager/all-leads",
      "My Team": "/manager/my-team",
      Opportunities: "/manager/opportunities",
      "Bulk Upload": "/manager/bulk-upload",
      "My Profile": "/manager/my-profile",
    };
    if (routes[step]) navigate(routes[step]);
  };

  const handleBack = () => {
    if (path.startsWith("/manager/add-manual")) return navigate("/manager/all-leads");
    if (path.startsWith("/manager/lead-review")) return navigate("/manager/pending-approvals");
    if (path.startsWith("/manager/lead/")) return navigate("/manager/all-leads");
    if (path.startsWith("/manager/inquiries/")) return navigate("/manager/inquiry-queue");
    if (path.startsWith("/manager/bulk-upload")) return navigate("/manager/all-leads");
  };

  const handleLogout = () => {
    setAvatarDropdownOpen(false);
    logout();
    navigate("/");
  };

  const handleViewProfile = () => {
    setAvatarDropdownOpen(false);
    navigate("/manager/my-profile");
  };

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").toUpperCase()
    : "MJ";

  return (
    <header className="bg-[#EEE8E3] border-b border-gray-200 px-4 md:px-6 h-14 flex items-center gap-4">

      {/* MENU */}
      <button
        className="md:hidden p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <Menu size={20} />
      </button>

      {/* BACK */}
      {(leadId || inquiryId || path.startsWith("/manager/bulk-upload") || path.startsWith("/manager/add-manual")) && (
        <button onClick={handleBack} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600">
          <ArrowLeft size={18} />
        </button>
      )}

      {/* BREADCRUMB */}
      <div className="hidden md:flex items-center gap-2 text-sm text-gray-500">
        {steps.map((step, i) => (
          <span
            key={i}
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => handleBreadcrumbClick(step)}
          >
            {i > 0 && <ChevronDown size={14} className="-rotate-90 text-gray-300" />}
            <span className={i === steps.length - 1 ? "text-gray-800 font-semibold" : ""}>
              {step}
            </span>
          </span>
        ))}
      </div>

      <span className="md:hidden font-semibold text-gray-800">{getTitle()}</span>

      <div className="flex-1" />

      {/* SEARCH */}
      <div className="hidden sm:flex items-center gap-2 bg-white border rounded-lg px-3 py-1.5 text-sm text-gray-400 w-56">
        <Search size={14} />
        <span>Search leads...</span>
      </div>

      {/* NOTIFICATION */}
      <button className="relative p-2 rounded-lg hover:bg-gray-100">
        <Bell size={18} />
        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white" />
      </button>

      {/* NEW LEAD */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 bg-[#755949] text-white px-3 py-1.5 rounded-lg"
        >
          <Plus size={16} />
          <span className="text-sm">New Lead</span>
          <ChevronDown size={14} />
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg z-50">
            <button
              onClick={() => { navigate("/manager/add-manual"); setDropdownOpen(false); }}
              className="w-full px-4 py-2 text-left hover:bg-gray-100 text-sm"
            >
              Add Manual Lead
            </button>
          </div>
        )}
      </div>

      {/* AVATAR */}
      <div className="relative" ref={avatarDropdownRef}>
        <button
          onClick={() => setAvatarDropdownOpen(!avatarDropdownOpen)}
          className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-xs font-bold text-white hover:ring-2 hover:ring-amber-300 transition-all"
        >
          {initials}
        </button>

        {avatarDropdownOpen && (
          <div className="absolute right-0 mt-2 w-52 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-gray-50">
              <div className="w-9 h-9 rounded-full bg-amber-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                {initials}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-gray-800 truncate">{user?.name || "Manager"}</p>
                <p className="text-xs text-gray-400 truncate">{user?.email || ""}</p>
              </div>
            </div>

            <button
              onClick={handleViewProfile}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <User size={15} className="text-gray-400" />
              View Profile
            </button>

            <div className="h-px bg-gray-100 mx-3" />

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}