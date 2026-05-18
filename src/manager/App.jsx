import { useState, useEffect } from "react";
import { useLocation, Routes, Route } from "react-router-dom";

import AddNewLead from "./pages/AddNewLead";
import InquiryDetail from "./pages/InqueryDetailed";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import PendingApprovals from "./pages/PendingApprovals";
import InquiryQueue from "./pages/InquiryQueue";
import AllLeads from "./pages/AllLeads";
import MyTeam from "./pages/MyTeam";
import Opportunities from "./pages/Opportunities";
import OpportunityDetails from "./pages/OpportunityDetail";
import LeadReviewModal from "./pages/LeadReviewModal";
import LeadDetailed from "./pages/LeadDetailed";
import BulkLeadUpload from "./pages/BulkLeadUpload";
import MyProfile from "./pages/Profile";

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const path = location.pathname;

    if (path.includes("/opportunities")) setActivePage("opportunities");
    else if (path.includes("/lead/")) setActivePage("allLeads");
    else if (path.includes("/lead-review")) setActivePage("pendingApprovals");
    else if (path.includes("/inquiries") || path.includes("/inquiry-queue")) setActivePage("inquiryQueue");
    else if (path.includes("/all-leads")) setActivePage("allLeads");
    else if (path.includes("/my-team")) setActivePage("myTeam");
    else if (path.includes("/pending-approvals")) setActivePage("pendingApprovals");
    else setActivePage("dashboard");

  }, [location]);

  return (
    <div className="flex h-screen bg-gray-100">

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      <div className="flex flex-col flex-1 h-screen overflow-hidden">
        <Navbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 overflow-auto p-3 md:p-4">
          <Routes>
            {/* ✅ Relative paths - no /manager/ prefix needed */}
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />

            <Route path="inquiry-queue" element={<InquiryQueue />} />
            <Route path="inquiries/:id" element={<InquiryDetail />} />

            <Route path="all-leads" element={<AllLeads />} />
            <Route path="add-manual" element={<AddNewLead />} />
            <Route path="lead/:id" element={<LeadDetailed />} />

            <Route path="pending-approvals" element={<PendingApprovals />} />
            <Route path="lead-review/:id" element={<LeadReviewModal />} />

            <Route path="my-team" element={<MyTeam />} />

            <Route path="opportunities" element={<Opportunities />} />
            <Route path="opportunities/:id" element={<OpportunityDetails />} />

            <Route path="my-profile" element={<MyProfile />} />
            <Route path="bulk-upload" element={<BulkLeadUpload />} />

            <Route path="*" element={<div>Page Not Found</div>} />
          </Routes>
        </main>
      </div>
    </div>
  );
}