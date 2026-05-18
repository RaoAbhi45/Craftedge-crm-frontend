import { useState, useEffect } from "react";
import Sidebar from "../components/ui/layout/Sidebar";
import { getInquiryById } from "../services/inquiryApi";
import TopBar from "../components/ui/layout/TopBar";
import { useNavigate, useParams } from "react-router-dom";
import { normalizeStatus, splitCustomerName } from "../services/apiNormalize";



const categoryToVerticalMap = {
  Training: "CEA",
  Services: "CES",
};

export default function InquiryView() {
  const { reqNo } = useParams();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState("my-inquiry");
  const [searchValue, setSearchValue] = useState('');
  const [inquiry, setInquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchInquiry = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getInquiryById(reqNo);
        if (response.status === 'SUCCESS' && response.data) {
          const { fullName, firstName, lastName } = splitCustomerName(response.data);
          setInquiry({
            ...response.data,
            name: fullName || 'Unknown Customer',
            firstName,
            lastName,
            area: response.data.areaOfInterest || response.data.area || '-',
            message: response.data.executiveRemarks || response.data.message || '-',
            status: normalizeStatus(response.data.status, 'Open'),
          });
        }
      } catch (err) {
        setError(err.message || 'Failed to load inquiry');
      } finally {
        setLoading(false);
      }
    };
    fetchInquiry();
  }, [reqNo]);

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
    // Add any search filtering logic here
  };

  const category = inquiry?.area || "-";
  const subCategory = inquiry?.subCategory || "-";
  const businessVertical = categoryToVerticalMap[inquiry?.area] || "-";
  const callOutcome = inquiry?.callOutcome || "-";
  const remarks = inquiry?.remarks || inquiry?.message || "No remarks added";

  return (
    <div className="flex min-h-screen bg-[#f7f4f2]">
      {/* ✅ SIDEBAR FIXED */}
      <div className="sticky top-0 hidden h-screen z-10 lg:block">
        <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
        />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* ✅ TOPBAR */}
        <TopBar
          title="Inquiry Detail"
          showBreadcrumb={true}
          breadcrumbItems={[
            { label: "CRM" },
            { label: "My Inquiry", onClick: () => navigate('/bde/my-inquiry') },
            { label: reqNo, active: true },
          ]}
          showSearch={true}
          searchPosition="center"
          searchPlaceholder="Search..."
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
              <p className="text-gray-600 text-sm">Loading inquiry...</p>
            </div>
          </div>
        )}
        {/* Error State */}
        {error && !loading && (
          <div className="flex-1 flex items-center justify-center">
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
        )}
        {/* Main Content */}
        {!loading && !error && inquiry && (
          <div className="px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8 lg:pb-6 overflow-y-auto">
            {/* Prospect */}
            <div className="bg-white p-5 my-6 rounded-xl border border-[#e8e1dc] shadow-sm">
              <h3 className="font-semibold text-sm mb-4">
                Prospect Submission
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <p><b>First Name:</b> {inquiry?.firstName || "-"}</p>
                <p><b>Last Name:</b> {inquiry?.lastName || "-"}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-3">
                <p><b>Email:</b> {inquiry?.email}</p>
                <p><b>Phone:</b> {inquiry?.phone}</p>
              </div>
              <p className="mt-4 text-gray-600 bg-gray-50 p-3 rounded">
                {inquiry?.message}
              </p>
            </div>
            {/* Inquiry Classification */}
            <div className="bg-white p-5 my-6 rounded-xl border border-[#e8e1dc] shadow-sm">
              <h3 className="font-semibold text-sm mb-4">
                Inquiry Classification
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <p className="text-[11px] text-gray-400 mb-1">Category</p>
                  <p className="text-sm font-medium text-gray-800">{category || "-"}</p>
                </div>
                <div>
                  <p className="text-[11px] text-gray-400 mb-1">Sub Category</p>
                  <p className="text-sm font-medium text-gray-800">{subCategory || "-"}</p>
                </div>
                <div>
                  <p className="text-[11px] text-gray-400 mb-1">Business Vertical</p>
                  <p className="text-sm font-medium text-gray-800">{businessVertical || "-"}</p>
                </div>
              </div>
            </div>
            {/* Internal Working */}
            <div className="bg-white p-5 my-6 rounded-xl border border-[#e8e1dc] shadow-sm">
              <h3 className="font-semibold text-sm mb-4">
                Internal Working
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-[11px] text-gray-400 mb-1">Call Outcome</p>
                  <p className="text-sm font-medium text-gray-800">{callOutcome || "-"}</p>
                </div>
                <div>
                  <p className="text-[11px] text-gray-400 mb-1">Executive Remarks</p>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded-lg">
                    {remarks || "No remarks added"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
