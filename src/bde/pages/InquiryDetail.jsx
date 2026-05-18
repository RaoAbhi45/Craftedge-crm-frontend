import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  getInquiryById,
  getInquiryActivities,
  updateInquiry,
  closeInquiry
} from '../services/inquiryApi';
import { createLeadFromInquiry } from '../services/leadApi';
import { Copy } from "lucide-react";
import Sidebar from '../components/ui/layout/Sidebar';
import TopBar from '../components/ui/layout/TopBar';
import { normalizeStatus, splitCustomerName } from '../services/apiNormalize';

const EXECUTIVES = [
  { name: "Rahul Sharma",  initials: "RS", avatarBg: "bg-orange-100", avatarColor: "text-orange-700", role: "Senior Sales Executive", email: "rahul.s@company.com",  phone: "+91 98100 11001" },
  { name: "Anita Verma",   initials: "AV", avatarBg: "bg-pink-100",   avatarColor: "text-pink-700",   role: "Sales Executive",        email: "anita.v@company.com",  phone: "+91 98100 22002" },
  { name: "Rohit Mehta",   initials: "RM", avatarBg: "bg-sky-100",    avatarColor: "text-sky-700",    role: "Sales Executive",        email: "rohit.m@company.com",  phone: "+91 98100 33003" },
  { name: "Neha Kapoor",   initials: "NK", avatarBg: "bg-purple-100", avatarColor: "text-purple-700", role: "Junior Sales Executive", email: "neha.k@company.com",   phone: "+91 98100 44004" },
];

const categoryMap = {
  Training:            ["Walk-In / Direct", "College", "University", "Institution", "Organization"],
  "Partnership Program": ["Franchise", "Partnership"],
  Services:            ["Product Sales", "IT", "Digital Marketing", "Turnkey Project"],
  Consulting:          ["Internship", "Placement"],
};

const categoryToVerticalMap = {
  Training: "CEA",
  "Partnership Program": "CEPP",
  Services: "CES",
  Consulting: "CEC",
};

const resolveOwner = (ob) => {
  if (!ob) return null;
  const match = EXECUTIVES.find((e) => e.name === ob.name);
  return match || ob;
};

/* ─────────────────────────────────────────────
   MAIN INQUIRY DETAIL
───────────────────────────────────────────── */
export default function InquiryDetail() {
  const { reqNo, id } = useParams();
  const inquiryId = reqNo || id;
  const navigate = useNavigate();


  // State for API data
  const [inquiry, setInquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activity, setActivity] = useState([]);

  /* resolve ownedBy → full exec object if possible */
  /* ── State ── */

  const [status, setStatus]           = useState('');
  const [owner, setOwner]             = useState(null);
  const [, setShowReassign]           = useState(false);
  const [category, setCategory]       = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [callOutcome, setCallOutcome] = useState("");
  const [remarks, setRemarks]         = useState("");
  const [copied, setCopied]           = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('inquiry');
  const [searchValue, setSearchValue] = useState('');
  const [businessVertical, setBusinessVertical] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const inquiryRes = await getInquiryById(inquiryId);
        if (inquiryRes.status === 'SUCCESS' && inquiryRes.data) {
          const { fullName, firstName, lastName } = splitCustomerName(inquiryRes.data);
          setInquiry({
            ...inquiryRes.data,
            customerName: fullName,
            firstName,
            lastName,
            status: normalizeStatus(inquiryRes.data.status, 'New'),
          });
          setStatus(normalizeStatus(inquiryRes.data.status, 'New'));
          setOwner(resolveOwner(inquiryRes.data.ownedBy));
          setCategory(inquiryRes.data.category || inquiryRes.data.areaOfInterest || '');
          setSubCategory(inquiryRes.data.subCategory || '');
          setBusinessVertical(inquiryRes.data.businessVertical || categoryToVerticalMap[inquiryRes.data.category || inquiryRes.data.areaOfInterest] || '');
          setCallOutcome(inquiryRes.data.callOutcome || '');
          setRemarks(inquiryRes.data.executiveRemarks || '');
        }
        const actRes = await getInquiryActivities(inquiryId);
        if (actRes.status === 'SUCCESS' && actRes.data) {
          setActivity(actRes.data);
        }
      } catch (err) {
        setError(err.message || 'Failed to load inquiry');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [inquiryId]);

  const isClosed = status === "Closed";
  const isConverted = status === "Converted to Lead";

  /* ── Derived ── */
  const data = {
    id: inquiryId,
    prospect: {
      firstName: inquiry?.firstName || "Sarah",
      lastName:  inquiry?.lastName || "Jenkins",
      email:     inquiry?.email || "demo@email.com",
      phone:     inquiry?.phone || "+91 9999999999",
      message:   inquiry?.executiveRemarks || "We are looking for services related to digital transformation.",
    },
  };

  /* ── Handlers ── */
  const copyToClipboard = async (text, type) => {
    await navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(""), 1200);
  };


  // API-backed handlers
  const markClosed = async () => {
    if (status === "Closed") return;
    try {
      setLoading(true);
      await closeInquiry(inquiryId);
      setStatus("Closed");
      // Optionally refetch activity
      const actRes = await getInquiryActivities(inquiryId);
      if (actRes.status === 'SUCCESS' && actRes.data) setActivity(actRes.data);
    } catch (err) {
      setError(err.message || 'Failed to close inquiry');
    } finally {
      setLoading(false);
    }
  };

  const saveInternalUpdate = async () => {
    try {
      setLoading(true);
      setSavedMessage("");
      const updateRes = await updateInquiry(inquiryId, {
        category,
        subCategory,
        businessVertical,
        callOutcome,
        executiveRemarks: remarks,
      });
      if (updateRes.status === 'SUCCESS' && updateRes.data) {
        setInquiry((prev) => ({ ...prev, ...updateRes.data }));
        setCategory(updateRes.data.category || updateRes.data.areaOfInterest || '');
        setSubCategory(updateRes.data.subCategory || '');
        setBusinessVertical(updateRes.data.businessVertical || categoryToVerticalMap[updateRes.data.category || updateRes.data.areaOfInterest] || '');
        setCallOutcome(updateRes.data.callOutcome || '');
        setRemarks(updateRes.data.executiveRemarks || '');
        setSavedMessage("Changes saved successfully.");
      }
      // Optionally refetch activity
      const actRes = await getInquiryActivities(inquiryId);
      if (actRes.status === 'SUCCESS' && actRes.data) setActivity(actRes.data);
    } catch (err) {
      setError(err.message || 'Failed to update inquiry');
    } finally {
      setLoading(false);
    }
  };

  const convertToLead = async () => {
    if (status === "Converted to Lead") return;
    try {
      setLoading(true);
      const leadRes = await createLeadFromInquiry({
        inquiryId: Number(inquiry?.id || inquiryId),
        organizationId: Number(inquiry?.organizationId || inquiry?.orgId || 1),
        jobTitle: inquiry?.jobTitle || "Manager",
        department: inquiry?.department || "Sales",
        decisionAuthority: Boolean(inquiry?.decisionAuthority),
        budgetAuthority: Boolean(inquiry?.budgetAuthority),
      }, 1);
      if (leadRes.status !== "SUCCESS") throw new Error(leadRes.message || "Failed to convert inquiry");
      setStatus("Converted to Lead");
      // Optionally refetch activity
      const actRes = await getInquiryActivities(inquiryId);
      if (actRes.status === 'SUCCESS' && actRes.data) setActivity(actRes.data);
    } catch (err) {
      setError(err.message || 'Failed to convert inquiry');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReassign = (exec) => {
    const prev = owner;
    setOwner(exec);
    setShowReassign(false);
    setActivity((a) => [
      {
        title: `Reassigned to ${exec.name}`,
        sub: `${prev ? `Previously: ${prev.name} • ` : ""}System • ${new Date().toLocaleString()}`,
      },
      ...a,
    ]);
  };
  void handleConfirmReassign;

  /* status badge colour */
  const statusBadge = {
    New:                 "bg-yellow-100 text-yellow-800",
    Open:                "bg-blue-100 text-blue-800",
    Closed:              "bg-gray-200 text-gray-600",
    "Converted to Lead": "bg-green-100 text-green-800",
  }[status] || "bg-gray-100 text-gray-600";

  /* ── UI ── */
  // UI
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f4f2]">
        <div className="text-center">
          <div className="inline-block mb-3">
            <div className="w-10 h-10 border-4 border-gray-200 border-t-[#755949] rounded-full animate-spin" />
          </div>
          <p className="text-gray-600 text-sm">Loading inquiry details...</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f4f2]">
        <div className="text-center bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <p className="text-red-700 font-medium mb-2">Failed to load inquiry</p>
          <p className="text-red-600 text-sm mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }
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
            { label: 'Inquiry Queue', onClick: () => navigate('/bde/inquiry') },
            { label: 'Inquiry Detail', active: true },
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
        {/* Header */}
          <div className="px-4 py-4 sm:px-6 lg:px-8 border-b border-gray-100">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${statusBadge}`}>
                    {status}
                  </span>
                  <span className="text-xs text-gray-400">Inquiry Stage</span>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap">
                <button
                  onClick={convertToLead}
                  disabled={isConverted}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors
                    ${isConverted
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white"
                    }`
                  }
                >
                  ✦ Convert To Lead
                </button>
                <button
                  onClick={markClosed}
                  disabled={isClosed}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors
                    ${isClosed
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-red-500 hover:bg-red-600 text-white"
                    }`
                  }
                >
                  ✕ Mark Closed
                </button>
              </div>
            </div>
          </div>

          {/* Main Grid */}
          <div className="px-4 py-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* ── LEFT (col-span-2) ── */}
            <div className="lg:col-span-2 space-y-5">

              {/* Prospect Submission */}
              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="font-semibold text-sm text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-1 h-4 bg-[#755949] rounded-full inline-block" />
                  Prospect Submission
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-1">First Name</p>
                    <p className="text-sm font-medium text-gray-800">{data.prospect.firstName}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-1">Last Name</p>
                    <p className="text-sm font-medium text-gray-800">{data.prospect.lastName}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-1">Email</p>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-800">{data.prospect.email}</span>
                      <button onClick={() => copyToClipboard(data.prospect.email, "email")}>
                        <Copy size={13} className="text-gray-400 hover:text-[#755949] transition-colors" />
                      </button>
                      {copied === "email" && <span className="text-[10px] text-green-600 font-medium">Copied!</span>}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-1">Phone</p>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-800">{data.prospect.phone}</span>
                      <button onClick={() => copyToClipboard(data.prospect.phone, "phone")}>
                        <Copy size={13} className="text-gray-400 hover:text-[#755949] transition-colors" />
                      </button>
                      {copied === "phone" && <span className="text-[10px] text-green-600 font-medium">Copied!</span>}
                    </div>
                  </div>
                </div>

                {data.prospect.message && (
                  <div className="mt-4">
                    <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-1">Message</p>
                    <p className="text-sm text-gray-600 bg-gray-50 rounded-lg px-3 py-2 leading-relaxed">
                      {data.prospect.message}
                    </p>
                  </div>
                )}
              </div>

              {/* Inquiry Classification */}
              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="font-semibold text-sm text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-1 h-4 bg-[#755949] rounded-full inline-block" />
                  Inquiry Classification
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] uppercase tracking-wide text-gray-400 mb-1 block">Category</label>
                    <select
                      value={category}
                      onChange={(e) => {
                        const selectedCategory = e.target.value;
                        setCategory(selectedCategory);
                        setSubCategory("");

                        // 🔥 Auto set business vertical
                        setBusinessVertical(categoryToVerticalMap[selectedCategory] || "");
                      }}
                      className="w-full border border-gray-200 px-3 py-2 rounded-lg text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#755949]/40"
                    >
                      <option value="">Select Category</option>
                      {Object.keys(categoryMap).map((cat) => <option key={cat}>{cat}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-wide text-gray-400 mb-1 block">Sub Category</label>
                    <select
                      value={subCategory}
                      onChange={(e) => setSubCategory(e.target.value)}
                      disabled={!category}
                      className="w-full border border-gray-200 px-3 py-2 rounded-lg text-xs text-gray-700 disabled:opacity-50 focus:outline-none focus:ring-1 focus:ring-[#755949]/40"
                    >
                      <option value="">Select Sub Category</option>
                      {category && categoryMap[category].map((sub) => <option key={sub}>{sub}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] uppercase tracking-wide text-gray-400 mb-1 block">
                      Business Vertical
                    </label>
                    <select
                      value={businessVertical}
                      onChange={(e) => setBusinessVertical(e.target.value)}
                      className="w-full border border-gray-200 px-3 py-2 rounded-lg text-xs text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#755949]/40"
                    >
                      <option value="">Select Business Vertical</option>
                      <option value="CEA">CEA</option>
                      <option value="CEC">CEC</option>
                      <option value="CES">CES</option>
                      <option value="CEPP">CEPP</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Internal Working */}
              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="font-semibold text-sm text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-1 h-4 bg-[#755949] rounded-full inline-block" />
                  Internal Working
                </h3>

                <select
                  value={callOutcome}
                  onChange={(e) => setCallOutcome(e.target.value)}
                  className="w-full border border-gray-200 px-3 py-2 rounded-lg text-xs text-gray-700 mb-3 focus:outline-none focus:ring-1 focus:ring-[#755949]/40"
                >
                  <option value="">Call Outcome</option>
                  <option>Interested</option>
                  <option>Not Interested</option>
                  <option>Call Back Later</option>
                  <option>No Response</option>
                </select>

                <textarea
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Executive Remarks…"
                  rows={3}
                  className="w-full border border-gray-200 px-3 py-2 rounded-lg text-xs text-gray-700 mb-3 resize-none focus:outline-none focus:ring-1 focus:ring-[#755949]/40"
                />

                <button
                  onClick={saveInternalUpdate}
                  className="bg-[#755949] hover:bg-[#5F473B] text-white px-5 py-2 rounded-lg text-xs font-semibold transition-colors"
                >
                  Save Changes
                </button>
                {savedMessage && (
                  <span className="ml-3 text-xs font-medium text-green-700">{savedMessage}</span>
                )}
              </div>
            </div>

            {/* ── RIGHT ── */}
            <div className="space-y-5">

              {/* Activity History */}
              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="font-semibold text-sm text-gray-800 mb-4 flex items-center gap-2">
                  <span className="w-1 h-4 bg-[#755949] rounded-full inline-block" />
                  Activity History
                </h3>

                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {activity.map((a, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="w-2 h-2 rounded-full bg-[#755949] shrink-0 mt-1" />
                        {i < activity.length - 1 && (
                          <div className="w-px flex-1 bg-gray-200 mt-1" />
                        )}
                      </div>
                      <div className="pb-3 flex-1">
                        <p className="text-xs font-semibold text-gray-800">{a.title}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5">{a.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
      </div>
    </div>
  );
}
