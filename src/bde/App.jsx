// src/bde/App.jsx
import './App.css'
import { Routes, Route } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import InquiryQueue from './pages/InquiryQueue'
import InquiryDetail from './pages/InquiryDetail'
import CreateLead from './pages/CreateLead'
import MyOpportunities from './pages/MyOpportunities'
import OpportunityDetail from './pages/OpportunityDetail'
import AddNewLead from './pages/AddNewLead'
import Profile from './pages/Profile'
import MyInquiry from './pages/MyInquiry'
import LeadDetail from './pages/LeadDetail'
import MyLeads from './pages/MyLeads'
import InquiryView from './pages/InquiryView'

function BdeDashboard() {
  return (
    <Routes>
      <Route index element={<Dashboard />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="my-inquiry" element={<MyInquiry />} />
      <Route path="inquiry" element={<InquiryQueue />} />
      <Route path="inquiry-view/:reqNo" element={<InquiryView />} />
      <Route path="inquiry-detail/:reqNo" element={<InquiryDetail />} />
      <Route path="inquiry-detail/:reqNo/create-lead" element={<CreateLead />} />
      <Route path="my-leads" element={<MyLeads />} />
      <Route path="my-leads/add-new-lead" element={<AddNewLead />} />
      <Route path="my-lead/:leadId" element={<LeadDetail />} />
      <Route path="my-opportunities" element={<MyOpportunities />} />
      <Route path="opportunities/:oppId" element={<OpportunityDetail />} />
      <Route path="profile" element={<Profile />} />
    </Routes>
  )
}

export default BdeDashboard