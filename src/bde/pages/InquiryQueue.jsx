import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from '../components/ui/layout/Sidebar';
import TopBar from '../components/ui/layout/TopBar';
import { getDashboardInquiries, getInquiryById } from '../services/inquiryApi';
import { formatDate, initialsForName, normalizeStatus, splitCustomerName, toArray, uniqueByContact } from '../services/apiNormalize';

const initialInquiries = [
  { id: "INQ-2024-1847", initials: "AK", avatarBg: "bg-blue-100", avatarColor: "text-blue-700", name: "Amit Kumar", phone: "+91 98765 43210", email: "amit.k@example.com", source: "Website", area: "Partnership Program", status: "New", ownedBy: null, created: "Dec 18, 2024", lastActivity: "2 hours ago" },
  { id: "INQ-2024-1846", initials: "PM", avatarBg: "bg-pink-100", avatarColor: "text-pink-800", name: "Priya Mehta", phone: "+91 98123 45678", email: "priya.m@techcorp.in", source: "WhatsApp", area: "Training", status: "New", ownedBy: null, created: "Dec 18, 2024", lastActivity: "3 hours ago" },
  { id: "INQ-2024-1845", initials: "RS", avatarBg: "bg-sky-100", avatarColor: "text-sky-700", name: "Rajesh Singh", phone: "+91 99887 76655", email: "rajesh.s@innovate.com", source: "LinkedIn", area: "Services", status: "Open", ownedBy: { name: "Rajesh Kumar", initials: "RK", avatarBg: "bg-blue-100", avatarColor: "text-blue-700" }, created: "Dec 17, 2024", lastActivity: "1 day ago" },
  { id: "INQ-2024-1844", initials: "SR", avatarBg: "bg-pink-100", avatarColor: "text-pink-800", name: "Sneha Reddy", phone: "+91 97654 32109", email: "sneha.r@startup.io", source: "Referral", area: "Consulting", status: "Open", ownedBy: { name: "Priya Sharma", initials: "PS", avatarBg: "bg-pink-100", avatarColor: "text-pink-800" }, created: "Dec 17, 2024", lastActivity: "1 day ago" },
  { id: "INQ-2024-1843", initials: "VK", avatarBg: "bg-sky-100", avatarColor: "text-sky-700", name: "Vikram Kapoor", phone: "+91 96543 21098", email: "vikram.k@enterprise.com", source: "Offline Event", area: "Consulting", status: "New", ownedBy: null, created: "Dec 16, 2024", lastActivity: "2 days ago" },
  { id: "INQ-2024-1842", initials: "AG", avatarBg: "bg-green-100", avatarColor: "text-green-700", name: "Ananya Gupta", phone: "+91 95432 10987", email: "ananya.g@solutions.net", source: "Manual Entry", area: "Services", status: "Open", ownedBy: { name: "Amit Patel", initials: "AP", avatarBg: "bg-blue-100", avatarColor: "text-blue-700" }, created: "Dec 16, 2024", lastActivity: "2 days ago" },
  { id: "INQ-2024-1841", initials: "MS", avatarBg: "bg-yellow-100", avatarColor: "text-yellow-700", name: "Manish Sharma", phone: "+91 94321 09876", email: "m.sharma@bizcon.co", source: "Website", area: "Training", status: "Open", ownedBy: { name: "Rajesh Kumar", initials: "RK", avatarBg: "bg-blue-100", avatarColor: "text-blue-700" }, created: "Dec 15, 2024", lastActivity: "3 days ago" },
  { id: "INQ-2024-1840", initials: "NK", avatarBg: "bg-purple-100", avatarColor: "text-purple-700", name: "Neha Kapoor", phone: "+91 93210 98765", email: "neha.k@creative.io", source: "Referral", area: "Partnership Program", status: "Closed", ownedBy: { name: "Neha Singh", initials: "NS", avatarBg: "bg-purple-100", avatarColor: "text-purple-700" }, created: "Dec 14, 2024", lastActivity: "4 days ago" },
];

const EXECUTIVES = [
  { name: "Rajesh Kumar", initials: "RK", avatarBg: "bg-blue-100", avatarColor: "text-blue-700" },
  { name: "Priya Sharma", initials: "PS", avatarBg: "bg-pink-100", avatarColor: "text-pink-800" },
  { name: "Amit Patel", initials: "AP", avatarBg: "bg-blue-100", avatarColor: "text-blue-700" },
  { name: "Neha Singh", initials: "NS", avatarBg: "bg-purple-100", avatarColor: "text-purple-700" },
];

const sourceStyles = {
  Website: "bg-blue-50 text-blue-700",
  WhatsApp: "bg-green-50 text-green-700",
  LinkedIn: "bg-sky-50 text-sky-700",
  Referral: "bg-purple-50 text-purple-700",
  "Offline Event": "bg-orange-50 text-orange-700",
  "Manual Entry": "bg-gray-100 text-gray-600",
};

const statusStyles = {
  New: "bg-yellow-50 text-yellow-700",
  Open: "bg-blue-50 text-blue-700",
  "In Progress": "bg-amber-50 text-amber-700",
  Closed: "bg-green-50 text-green-700",
};

function StatusPill({ label, count, dotColor, pillBg, pillBorder, pillText, active, onClick }) {
  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer select-none transition-all
        ${pillBg} ${pillBorder} ${pillText}
        ${active ? "ring-2 ring-offset-1 ring-current shadow-sm" : "opacity-80 hover:opacity-100"}`}
    >
      <span className={`w-2 h-2 rounded-full ${dotColor} shrink-0`} />
      {label} ({count})
    </div>
  );
}

export default function InquiryQueue() {
  const navigate = useNavigate();
  const [inquiries, setInquiries] = useState(initialInquiries);
  const [sortConfig, setSortConfig] = useState({ key: null, asc: true });
  const [showFilters, setShowFilters] = useState(true);
  const [activeStatusFilter, setActiveStatusFilter] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    status: "All Status",
    source: "All Sources",
    area: "All Areas",
    ownedBy: "All Executives",
    dateFrom: "",
    dateTo: "",
  });
  const [appliedFilters, setAppliedFilters] = useState({ ...filters });
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('inquiry');
  const [searchValue, setSearchValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch inquiries from API on mount
  useEffect(() => {
    const fetchInquiries = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getDashboardInquiries(1, 100); // Fetch first 100
        if (response.status === 'SUCCESS' && response.data) {
          const inquiriesList = toArray(response.data, ['inquiries']);
          // Transform API response to match component structure
          const enrichedInquiries = await Promise.all(inquiriesList.map(async (inquiry) => {
            if (inquiry.phone && inquiry.source) return inquiry;
            try {
              const detailResponse = await getInquiryById(inquiry.id);
              return detailResponse.status === 'SUCCESS' && detailResponse.data
                ? { ...inquiry, ...detailResponse.data }
                : inquiry;
            } catch {
              return inquiry;
            }
          }));

          const uniqueInquiries = uniqueByContact(enrichedInquiries);
          const transformedData = uniqueInquiries.map((inquiry) => {
            const { fullName } = splitCustomerName(inquiry);
            return {
              id: inquiry.id || `INQ-${inquiry._id}`,
              reqNo: inquiry.inquiryNo || inquiry.reqNo || inquiry.id || `INQ-${inquiry._id}`,
              initials: initialsForName(fullName),
              avatarBg: `bg-${['blue', 'pink', 'sky', 'green', 'yellow', 'purple'][Math.floor(Math.random() * 6)]}-100`,
              avatarColor: `text-${['blue', 'pink', 'sky', 'green', 'yellow', 'purple'][Math.floor(Math.random() * 6)]}-700`,
              name: fullName || 'Unknown Customer',
              phone: inquiry.phone || '-',
              email: inquiry.email || '',
              source: inquiry.source || 'Manual Entry',
              area: inquiry.areaOfInterest || 'Unknown',
              status: normalizeStatus(inquiry.status, 'Open'),
              ownedBy: inquiry.ownedBy ? {
                name: inquiry.ownedBy.name || inquiry.ownedBy.customerName || 'Assigned',
                initials: inquiry.ownedBy.initials || initialsForName(inquiry.ownedBy.name),
                avatarBg: inquiry.ownedBy.avatarBg || 'bg-blue-100',
                avatarColor: inquiry.ownedBy.avatarColor || 'text-blue-700',
              } : null,
              created: formatDate(inquiry.createdAt),
              lastActivity: formatDate(inquiry.updatedAt || inquiry.createdAt),
            };
          });
          setInquiries(transformedData);
        } else {
          setInquiries([]);
        }
      } catch (err) {
        console.error('Failed to fetch inquiries:', err);
        setError(err.message || 'Failed to load inquiries');
      } finally {
        setLoading(false);
      }
    };

    fetchInquiries();
  }, []);

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
    // Add any search filtering logic here
  };

  const parseDate = (str) => {
    try { return new Date(str); } catch { return null; }
  };

  const filtered = useMemo(() => {
    let list = inquiries.filter((item) => {
      if (activeStatusFilter) {
        if (activeStatusFilter === "Unassigned") {
          if (item.ownedBy) return false;
        } else {
          if (item.status !== activeStatusFilter) return false;
        }
      }
      const q = appliedFilters.search.toLowerCase();
      if (q && !item.name.toLowerCase().includes(q) &&
          !item.email.toLowerCase().includes(q) &&
          !String(item.reqNo || item.id).toLowerCase().includes(q) &&
          !item.phone.includes(q)) return false;
      if (appliedFilters.status !== "All Status" && item.status !== appliedFilters.status) return false;
      if (appliedFilters.source !== "All Sources" && item.source !== appliedFilters.source) return false;
      if (appliedFilters.area !== "All Areas" && item.area !== appliedFilters.area) return false;
      if (appliedFilters.ownedBy !== "All Executives" && item.ownedBy?.name !== appliedFilters.ownedBy) return false;
      if (appliedFilters.dateFrom) {
        const itemDate = parseDate(item.created);
        const from = new Date(appliedFilters.dateFrom);
        if (itemDate && itemDate < from) return false;
      }
      if (appliedFilters.dateTo) {
        const itemDate = parseDate(item.created);
        const to = new Date(appliedFilters.dateTo);
        if (itemDate && itemDate > to) return false;
      }
      return true;
    });

    if (sortConfig.key) {
      list = [...list].sort((a, b) => {
        const va = a[sortConfig.key] ?? "";
        const vb = b[sortConfig.key] ?? "";
        return sortConfig.asc
          ? String(va).localeCompare(String(vb))
          : String(vb).localeCompare(String(va));
      });
    }
    return list;
  }, [inquiries, appliedFilters, sortConfig, activeStatusFilter]);

  const setFilter = (key, val) => setFilters((f) => ({ ...f, [key]: val }));

  const applyFilters = () => {
    setAppliedFilters({ ...filters });
    setActiveStatusFilter(null);
  };

  const clearFilters = () => {
    const reset = {
      search: "",
      status: "All Status",
      source: "All Sources",
      area: "All Areas",
      ownedBy: "All Executives",
      dateFrom: "",
      dateTo: "",
    };
    setFilters(reset);
    setAppliedFilters(reset);
    setActiveStatusFilter(null);
  };

  const handleSort = (key) => {
    setSortConfig((prev) =>
      prev.key === key ? { key, asc: !prev.asc } : { key, asc: true }
    );
  };

  const exportCSV = () => {
    const headers = ["ID", "Name", "Phone", "Email", "Source", "Area of Interest", "Status", "Owned By", "Created", "Last Activity"];
    const rows = filtered.map((d) => [
      d.reqNo || d.id, d.name, d.phone, d.email, d.source, d.area, d.status,
      d.ownedBy?.name || "Unassigned", d.created, d.lastActivity,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = `inquiries_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleViewInquiry = (item) => {
    navigate(`/bde/inquiry-detail/${item.id}`, { state: { inquiry: item } });
  };

  const SortIcon = ({ col }) => (
    <span
      className="ml-1 cursor-pointer text-gray-400 hover:text-gray-600 select-none inline-block"
      onClick={(e) => { e.stopPropagation(); handleSort(col); }}
    >
      {sortConfig.key === col ? (sortConfig.asc ? "↑" : "↓") : "↕"}
    </span>
  );

  const newCount        = inquiries.filter((d) => d.status === "New").length;
  const openCount       = inquiries.filter((d) => d.status === "Open").length;
  const closedCount     = inquiries.filter((d) => d.status === "Closed").length;
  const unassignedCount = inquiries.filter((d) => !d.ownedBy).length;

  const hasActiveFilters =
    appliedFilters.search ||
    appliedFilters.status !== "All Status" ||
    appliedFilters.source !== "All Sources" ||
    appliedFilters.area !== "All Areas" ||
    appliedFilters.ownedBy !== "All Executives" ||
    appliedFilters.dateFrom ||
    appliedFilters.dateTo ||
    activeStatusFilter;

  const TABLE_HEADERS = [
    { label: "Req No.", col: "id" },
    { label: "Name", col: "name" },
    { label: "Phone", col: "phone" },
    { label: "Email", col: "email" },
    { label: "Source", col: "source" },
    { label: "Area of Interest", col: "area" },
    { label: "Status", col: "status" },
    { label: "Owned By", col: null },
    { label: "Created", col: "created" },
    { label: "Last Activity", col: "lastActivity" },
  ];

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#f7f4f2' }}>

      {/* Sticky Sidebar */}
      <div className="sticky top-0 hidden h-screen lg:block">
        <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
        />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top Bar */}
        <TopBar
          title="Inquiry Queue"
          showBreadcrumb={true}
          breadcrumbItems={[
            { label: 'CRM' },
            { label: 'Inquiry Queue', active: true },
          ]}
          showSearch={true}
          searchPosition="center"
          searchPlaceholder="Search Leads"
          searchWidth="w-full sm:w-[300px]"
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          showNotification={true}
          showProfile={true}
          showProfileArrow={true}
          showLeadActions={true}
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Loading State */}
        {loading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="inline-block mb-3">
                <div className="w-10 h-10 border-4 border-gray-200 border-t-[#755949] rounded-full animate-spin" />
              </div>
              <p className="text-gray-600 text-sm">Loading inquiries...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
              <p className="text-red-700 font-medium mb-2">Failed to load inquiries</p>
              <p className="text-red-600 text-sm mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Content */}
        {!loading && !error && (<>

        {/* Header */}
        <div className="px-4 py-4 sm:px-6 lg:px-8 flex flex-wrap items-start justify-between gap-3 mb-4">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Inquiry Queue</h1>
            <p className="text-xs text-gray-500 mt-0.5">Manage and assign incoming sales inquiries</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs border rounded-lg transition-colors
                ${showFilters ? "bg-[#755949] text-white border-[#755949]" : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"}`}
            >
              ☰ Filters {hasActiveFilters && <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block" />}
            </button>
            <button
              onClick={exportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-gray-200 rounded-lg bg-white text-gray-600 hover:bg-gray-50 transition-colors"
            >
              ↓ Export CSV
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="px-4 py-3 sm:px-6 lg:px-8 mb-3">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
            <input
              type="text"
              placeholder="Search by name, email, phone, or ID…"
              className="w-full pl-9 pr-4 py-2 text-xs border border-gray-200 rounded-xl bg-white text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#755949]/30 focus:border-[#755949]"
              value={filters.search}
              onChange={(e) => {
                setFilter("search", e.target.value);
                setAppliedFilters((prev) => ({ ...prev, search: e.target.value }));
              }}
            />
            {filters.search && (
              <button
                onClick={() => { setFilter("search", ""); setAppliedFilters((p) => ({ ...p, search: "" })); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-sm"
              >✕</button>
            )}
          </div>
        </div>

        {/* Status Pills */}
        <div className="px-4 py-3 sm:px-6 lg:px-8 flex flex-wrap gap-2 mb-4">
          <StatusPill
            label="New" count={newCount}
            dotColor="bg-yellow-400" pillBg="bg-yellow-50" pillBorder="border-yellow-200" pillText="text-yellow-800"
            active={activeStatusFilter === "New"}
            onClick={() => setActiveStatusFilter((v) => v === "New" ? null : "New")}
          />
          <StatusPill
            label="Open" count={openCount}
            dotColor="bg-blue-400" pillBg="bg-blue-50" pillBorder="border-blue-200" pillText="text-blue-800"
            active={activeStatusFilter === "Open"}
            onClick={() => setActiveStatusFilter((v) => v === "Open" ? null : "Open")}
          />
          <StatusPill
            label="Closed" count={closedCount}
            dotColor="bg-gray-400" pillBg="bg-gray-100" pillBorder="border-gray-200" pillText="text-gray-600"
            active={activeStatusFilter === "Closed"}
            onClick={() => setActiveStatusFilter((v) => v === "Closed" ? null : "Closed")}
          />
          <StatusPill
            label="Unassigned" count={unassignedCount}
            dotColor="bg-red-400" pillBg="bg-red-50" pillBorder="border-red-200" pillText="text-red-700"
            active={activeStatusFilter === "Unassigned"}
            onClick={() => setActiveStatusFilter((v) => v === "Unassigned" ? null : "Unassigned")}
          />
          {activeStatusFilter && (
            <button
              onClick={() => setActiveStatusFilter(null)}
              className="text-xs text-gray-400 underline hover:text-gray-600 self-center ml-1"
            >Clear pill filter</button>
          )}
        </div>

        {/* Filter Card */}
        {showFilters && (
          <div className="px-4 py-3 sm:px-6 lg:px-8">
            <div className="bg-white border border-gray-200 rounded-xl p-4 mb-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {[
                  { label: "Status", key: "status", options: ["All Status", "New", "Open", "Closed"] },
                  { label: "Source", key: "source", options: ["All Sources", "Website", "WhatsApp", "LinkedIn", "Referral", "Offline Event", "Manual Entry"] },
                  { label: "Area of Interest", key: "area", options: ["All Areas", "Training", "Partnership Program", "Services", "Consulting"] },
                  { label: "Owned By", key: "ownedBy", options: ["All Executives", ...EXECUTIVES.map((e) => e.name)] },
                ].map(({ label, key, options }) => (
                  <div key={key}>
                    <label className="block text-xs text-gray-500 mb-1">{label}</label>
                    <select
                      className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#755949]/40 focus:border-[#755949]"
                      value={filters[key]}
                      onChange={(e) => setFilter(key, e.target.value)}
                    >
                      {options.map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                ))}
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Date From</label>
                  <input
                    type="date"
                    className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#755949]/40"
                    value={filters.dateFrom}
                    onChange={(e) => setFilter("dateFrom", e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-1">Date To</label>
                  <input
                    type="date"
                    className="w-full text-xs border border-gray-200 rounded-lg px-2.5 py-1.5 bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#755949]/40"
                    value={filters.dateTo}
                    onChange={(e) => setFilter("dateTo", e.target.value)}
                  />
                </div>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                <button
                  onClick={clearFilters}
                  className="text-xs text-gray-500 underline hover:text-gray-700 bg-transparent border-none cursor-pointer"
                >
                  Clear All Filters
                </button>
                <button
                  onClick={applyFilters}
                  className="px-4 py-1.5 bg-[#755949] hover:bg-[#654840] text-white text-xs rounded-lg transition-colors font-medium"
                >
                  Apply Filters
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Active filter chips */}
        {hasActiveFilters && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {appliedFilters.status !== "All Status" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#755949]/10 text-[#755949] text-xs rounded-full font-medium">
                Status: {appliedFilters.status}
                <button onClick={() => { setFilter("status", "All Status"); setAppliedFilters((p) => ({ ...p, status: "All Status" })); }} className="ml-0.5 hover:text-red-500">✕</button>
              </span>
            )}
            {appliedFilters.source !== "All Sources" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#755949]/10 text-[#755949] text-xs rounded-full font-medium">
                Source: {appliedFilters.source}
                <button onClick={() => { setFilter("source", "All Sources"); setAppliedFilters((p) => ({ ...p, source: "All Sources" })); }} className="ml-0.5 hover:text-red-500">✕</button>
              </span>
            )}
            {appliedFilters.area !== "All Areas" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#755949]/10 text-[#755949] text-xs rounded-full font-medium">
                Area: {appliedFilters.area}
                <button onClick={() => { setFilter("area", "All Areas"); setAppliedFilters((p) => ({ ...p, area: "All Areas" })); }} className="ml-0.5 hover:text-red-500">✕</button>
              </span>
            )}
            {appliedFilters.ownedBy !== "All Executives" && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#755949]/10 text-[#755949] text-xs rounded-full font-medium">
                Owned By: {appliedFilters.ownedBy}
                <button onClick={() => { setFilter("ownedBy", "All Executives"); setAppliedFilters((p) => ({ ...p, ownedBy: "All Executives" })); }} className="ml-0.5 hover:text-red-500">✕</button>
              </span>
            )}
          </div>
        )}

        {/* Table */}
        <div className="px-4 py-3 sm:px-6 lg:px-8">
          <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-gray-700 border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    {TABLE_HEADERS.map(({ label, col }) => (
                      <th
                        key={label}
                        className="px-3 py-2.5 text-left font-semibold text-gray-500 uppercase tracking-wide text-[10px] whitespace-nowrap"
                      >
                        {label}
                        {col && <SortIcon col={col} />}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={TABLE_HEADERS.length} className="px-4 py-10 text-center text-gray-400 text-sm">
                        No inquiries match the current filters.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => {
                      const srcStyle = sourceStyles[item.source] || "bg-gray-100 text-gray-600";
                      const stStyle = statusStyles[item.status] || "bg-gray-100 text-gray-600";

                      return (
                        <tr
                          key={item.id}
                          onClick={() => handleViewInquiry(item)}
                          className={`cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors
                            ${!item.ownedBy ? "bg-red-50 hover:bg-red-100" : "hover:bg-gray-50"}`}
                        >

                          {/* Req No */}
                          <td className="px-3 py-2.5 whitespace-nowrap font-mono">
                            <div
                              className="text-blue-600 hover:underline font-semibold"
                            >
                              {item.reqNo || item.id}
                            </div>
                          </td>

                          {/* Name */}
                          <td className="px-3 py-2.5">
                            <div className="flex items-center gap-2">
                              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${item.avatarBg} ${item.avatarColor}`}>
                                {item.initials}
                              </div>
                              <span className="font-medium text-gray-800 whitespace-nowrap">{item.name}</span>
                            </div>
                          </td>

                          {/* Phone */}
                          <td className="px-3 py-2.5 whitespace-nowrap">
                            <a href={`tel:${item.phone}`} onClick={(e) => e.stopPropagation()} className="text-blue-600 hover:underline">
                              {item.phone}
                            </a>
                          </td>

                          {/* Email */}
                          <td className="px-3 py-2.5 max-w-[160px] truncate" title={item.email}>
                            <a href={`mailto:${item.email}`} onClick={(e) => e.stopPropagation()} className="text-blue-600 hover:underline">
                              {item.email}
                            </a>
                          </td>

                          {/* Source */}
                          <td className="px-3 py-2.5">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${srcStyle}`}>
                              {item.source}
                            </span>
                          </td>

                          {/* Area */}
                          <td className="px-3 py-2.5 text-gray-700 max-w-[150px] truncate" title={item.area}>
                            {item.area}
                          </td>

                          {/* Status */}
                          <td className="px-3 py-2.5">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${stStyle}`}>
                              {item.status}
                            </span>
                          </td>

                          {/* Owned By (was Assigned To) */}
                          <td className="px-3 py-2.5">
                            {item.ownedBy ? (
                              <div className="flex items-center gap-1.5">
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-semibold shrink-0 ${item.ownedBy.avatarBg} ${item.ownedBy.avatarColor}`}>
                                  {item.ownedBy.initials}
                                </div>
                                <span className="text-gray-700 whitespace-nowrap">{item.ownedBy.name}</span>
                              </div>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-red-600 font-semibold">
                                <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
                                Unassigned
                              </span>
                            )}
                          </td>

                          <td className="px-3 py-2.5 text-gray-400 whitespace-nowrap">{item.created}</td>
                          <td className="px-3 py-2.5 text-gray-400 whitespace-nowrap">{item.lastActivity}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        </>)}
      </div>

    </div>
  );
}
