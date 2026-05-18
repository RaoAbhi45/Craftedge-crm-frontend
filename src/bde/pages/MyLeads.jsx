import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/ui/layout/Sidebar';
import {
  HiOutlineChevronDown,
  HiOutlineArrowDownTray,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineCalendarDays,
} from 'react-icons/hi2';
import TopBar from '../components/ui/layout/TopBar';
import { getDashboardMyAssignedLeads } from '../services/leadApi';
import { useAuth } from '../../hooks/UseAuth';

const MyLeads = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('my-leads');
  const [searchValue, setSearchValue] = useState('');
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({
    stage: 'All Stages',
    status: 'All Status',
    category: 'All Categories',
    subCategory: 'All Sub-Categories',
    fromDate: '',
    toDate: '',
  });

  const [appliedFilters, setAppliedFilters] = useState({
    stage: 'All Stages',
    status: 'All Status',
    category: 'All Categories',
    subCategory: 'All Sub-Categories',
    fromDate: '',
    toDate: '',
  });

  const [activeTab, setActiveTab] = useState('All My Leads');

  const LEAD_STATUS_MAP = {
    LEAD_CREATED:'Lead Created', PENDING_APPROVAL:'Pending Approval',
    LEAD_ASSIGNED:'Lead Assigned', LEAD_QUALIFIED:'Lead Qualified',
    AT_RISK:'At Risk', COMMIT:'Commit', WON:'Won', LOST:'Lost',
    DROPPED:'Dropped', CLOSED:'Closed',
  };
  const BV_MAP = { Training:'CEA', Services:'CES', Consulting:'CEC', 'Partnership Program':'CEPP' };
  const STAGE_STATUS = {
    'Lead Created':'New','Pending Approval':'New','Lead Assigned':'Open',
    'Lead Qualified':'Open','At Risk':'Open','Commit':'Open',
    'Won':'Closed','Lost':'Closed','Dropped':'Closed','Closed':'Closed',
  };

  const normalizeApiLead = (d) => {
    const nameParts = (d.customerName || '').trim().split(/\s+/);
    const stage = LEAD_STATUS_MAP[d.leadStatus] || d.leadStatus || '';
    const fmt = (iso) => {
      if (!iso) return '';
      const dt = new Date(iso);
      return dt.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
    };
    return {
      ...d,
      reqNo:           d.leadNo || String(d.id),
      firstName:       d.firstName || nameParts[0] || '',
      lastName:        d.lastName  || nameParts.slice(1).join(' ') || '',
      phone:           d.phone || '',
      stage,
      status:          STAGE_STATUS[stage] || 'New',
      businessVertical: BV_MAP[d.areaOfInterest] || '',
      category:        d.areaOfInterest || '',
      subCategory:     d.subCategory || '',
      lastActivity:    fmt(d.createdAt),
    };
  };

  // Fetch leads from API
  useEffect(() => {
    const fetchLeads = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getDashboardMyAssignedLeads(user?.id ?? 1);
        if (response.status === 'SUCCESS' && response.data) {
          setLeads(response.data.map(normalizeApiLead));
        } else {
          setError(response.message || 'Failed to fetch leads');
        }
      } catch (err) {
        console.error('Error fetching leads:', err);
        setError('Failed to load leads. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    fetchLeads();
  }, [user?.id]);

  const displayLeads = leads;

  // Dynamically calculate tabs based on leads
  const tabs = useMemo(() => {
    const stageLabels = [
      'All My Leads',
      'Lead Created',
      'Lead Qualified',
      'At Risk',
      'Commit',
      'Won',
      'Lost',
      'Dropped',
    ];
    
    return stageLabels.map((label) => {
      if (label === 'All My Leads') {
        return { label, count: displayLeads.length };
      }
      return {
        label,
        count: displayLeads.filter((lead) => lead.stage === label).length,
      };
    });
  }, [displayLeads]);

  const stageOptions = [
    'All Stages',
    'Lead Created',
    'Lead Qualified',
    'At Risk',
    'Commit',
    'Won',
    'Lost',
    'Dropped',
  ];

  const statusOptions = [
  'All Status',
  'New',
  'Open',
  'In-Transit',
  'Closed',
  ];

  const categoryOptions = [
  'All Categories',
  'Training',
  'Partnership Program',
  'Services',
  'Consulting',
  ];

  const subCategoryMap = {
  Training: [
      'Walk-in/ Direct',
      'College',
      'University',
      'Institution',
      'Organization',
  ],
  'Partnership Program': [
      'Franchise',
      'Partnership',
  ],
  Services: [
      'Product Sales',
      'IT',
      'Digital Marketing',
      'Trunley Project'
  ],
  Consulting: [
      'Internship',
      'Placement',
  ],
  };

  const getSubCategoryOptions = () => {
  if (filters.category === 'All Categories') {
      return ['All Sub-Categories'];
  }

  return ['All Sub-Categories', ...(subCategoryMap[filters.category] || [])];
  };

  const handleFilterChange = (e) => {
  const { name, value } = e.target;

  setFilters((prev) => {
    const updated = {
      ...prev,
      [name]: value,
    };

    if (name === 'category') {
      updated.subCategory = 'All Sub-Categories';
    }

    return updated;
  });
};

const handleApplyFilters = () => {
  setAppliedFilters(filters);
};

  const handleClear = () => {
  const resetFilters = {
    stage: 'All Stages',
    status: 'All Status',
    category: 'All Categories',
    subCategory: 'All Sub-Categories',
    fromDate: '',
    toDate: '',
  };

  setFilters(resetFilters);
  setAppliedFilters(resetFilters);
};

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
    // Add your search logic here
  };

  const filteredLeads = useMemo(() => {
  let data = [...displayLeads];

  if (activeTab !== 'All My Leads') {
    data = data.filter((item) => item.stage === activeTab);
  }

  if (appliedFilters.stage !== 'All Stages') {
    data = data.filter((item) => item.stage === appliedFilters.stage);
  }

  if (appliedFilters.status !== 'All Status') {
    data = data.filter((item) => item.status === appliedFilters.status);
  }

  if (appliedFilters.category !== 'All Categories') {
    data = data.filter(
      (item) => item.category === appliedFilters.category
    );
  }

  if (appliedFilters.subCategory !== 'All Sub-Categories') {
    data = data.filter(
      (item) => item.subCategory === appliedFilters.subCategory
    );
  }

  // Search filter
  if (searchValue.trim()) {
    data = data.filter((item) =>
      item.firstName.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.lastName.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.email.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.phone.includes(searchValue)
    );
  }

  return data;
}, [displayLeads, appliedFilters, activeTab, searchValue]);

  const getStageBadge = (stage) => {
    const base =
      'inline-flex items-center justify-center rounded-full px-3 py-1 text-[11px] font-semibold leading-none';

    switch (stage) {
      case 'Lead Created':
        return `${base} bg-[#e8f0ff] text-[#2563eb] border border-[#bfd3ff]`;
      case 'Lead Qualified':
        return `${base} bg-[#e8f8ee] text-[#16a34a] border border-[#bce7c7]`;
      case 'At Risk':
        return `${base} bg-[#fff1e8] text-[#ea580c] border border-[#ffd1b5]`;
      case 'Commit':
        return `${base} bg-[#eef2ff] text-[#2563eb] border border-[#c7d2fe]`;
      case 'Won':
        return `${base} bg-[#e8f8ee] text-[#16a34a] border border-[#c5ebd1]`;
      case 'Lost':
        return `${base} bg-[#fff1f2] text-[#ef4444] border border-[#fecdd3]`;
      default:
        return `${base} bg-[#f3f4f6] text-[#6b7280] border border-[#e5e7eb]`;
    }
  };

  const getStatusBadge = (status) => {
    const base =
      'inline-flex items-center justify-center rounded-full px-3 py-1 text-[11px] font-medium leading-none';

    switch (status) {
      case 'New':
        return `${base} bg-[#fff8e6] text-[#b8860b] border border-[#f1d78d]`;
      case 'Open':
        return `${base} bg-[#eef4ff] text-[#2563eb] border border-[#c7d7fe]`;
      case 'In-Transit':
        return `${base} bg-[#fff7e8] text-[#b45309] border border-[#f7d9a8]`;
      case 'Closed':
        return `${base} bg-[#f3f4f6] text-[#6b7280] border border-[#e5e7eb]`;
      default:
        return `${base} bg-[#f3f4f6] text-[#6b7280] border border-[#e5e7eb]`;
    }
  };

  const getTabBadgeColor = (label) => {
    switch (label) {
      case 'All My Leads':
        return 'bg-[#8b6b58] text-white';
      case 'Lead Qualified':
      case 'Won':
        return 'bg-[#e8f8ee] text-[#16a34a]';
      case 'At Risk':
      case 'Lost':
        return 'bg-[#fff1e8] text-[#ea580c]';
      case 'Commit':
        return 'bg-[#eef2ff] text-[#2563eb]';
      case 'Dropped':
        return 'bg-[#f3f4f6] text-[#6b7280]';
      default:
        return 'bg-[#f3f4f6] text-[#6b7280]';
    }
  };

  const topRows = filteredLeads.slice(0, 10);

  return (
    <div className="flex min-h-screen bg-[var(--color-light-brown)] text-[var(--text-primary)]">
      {/* Sidebar */}
      <div className="sticky top-0 hidden h-screen lg:block">
        <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <TopBar
          showBreadcrumb={true}
          breadcrumbItems={[
            { label: 'CRM' },
            { label: 'My Leads', active: true },
          ]}
          showSearch={true}
          searchPosition="right"
          searchPlaceholder="Search leads by name, email, phone..."
          searchWidth="w-full sm:w-[300px]"
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          showNotification={true}
          showProfile={true}
          showProfileArrow={true}
          showLeadActions={true}
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Page Content */}
        <div className="flex-1 px-4 py-5 sm:px-6 lg:px-8">
          {/* Error State */}
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-800">
                <strong>Error:</strong> {error}
              </p>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="mb-5 rounded-lg border border-blue-200 bg-blue-50 p-4">
              <p className="text-sm text-blue-800">Loading your leads...</p>
            </div>
          )}

          {/* Header */}
          <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <h1 className="text-[32px] font-semibold leading-tight text-[var(--text-primary)]">
                My Leads
              </h1>
              <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
                {filteredLeads.length} leads
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button className="inline-flex h-[40px] items-center gap-2 rounded-lg border border-[#dfd6d0] bg-white px-4 text-[13px] font-medium text-[var(--text-primary)] hover:bg-[#faf7f5]">
                <HiOutlineArrowDownTray className="text-[16px]" />
                Export
              </button>
            </div>
          </div>

          {/* Main Card */}
          <div className="overflow-hidden rounded-2xl border border-[#e8e1dc] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
            {/* Tabs */}
            <div className="overflow-x-auto border-b border-[#efe8e3]">
              <div className="flex min-w-max items-center">
                {tabs.map((tab) => (
                  <button
                    key={tab.label}
                    onClick={() => setActiveTab(tab.label)}
                    className={`relative flex items-center gap-2 px-5 py-4 text-[13px] transition ${
                      activeTab === tab.label
                        ? 'font-semibold text-[var(--color-secondary)]'
                        : 'font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                    <span
                      className={`inline-flex min-w-[22px] items-center justify-center rounded-full px-1.5 py-[2px] text-[10px] font-semibold ${getTabBadgeColor(
                        tab.label
                      )}`}
                    >
                      {tab.count}
                    </span>
                    {activeTab === tab.label && (
                      <span className="absolute bottom-0 left-0 h-[2px] w-full bg-[var(--color-secondary)]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div className="border-b border-[#efe8e3] px-4 py-5 sm:px-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-7">

                {/* Stage */}
                <div>
                    <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-secondary)]">
                    Stage
                    </label>
                    <div className="relative">
                    <select
                        name="stage"
                        value={filters.stage}
                        onChange={handleFilterChange}
                        className="h-[40px] w-full appearance-none rounded-md border border-[#dfd6d0] bg-white px-3 pr-10 text-[13px] outline-none focus:border-[var(--color-secondary)]"
                    >
                        {stageOptions.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                        ))}
                    </select>
                    <HiOutlineChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[15px] text-[#8f8179]" />
                    </div>
                </div>

                 {/* Status */}
                <div>
                    <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-secondary)]">
                    Status
                    </label>
                    <div className="relative">
                    <select
                        name="status"
                        value={filters.status}
                        onChange={handleFilterChange}
                        className="h-[40px] w-full appearance-none rounded-md border border-[#dfd6d0] bg-white px-3 pr-10 text-[13px] outline-none focus:border-[var(--color-secondary)]"
                    >
                        {statusOptions.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                        ))}
                    </select>
                    <HiOutlineChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[15px] text-[#8f8179]" />
                    </div>
                </div>

                {/* Category */}
                <div>
                    <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-secondary)]">
                    Category
                    </label>
                    <div className="relative">
                    <select
                        name="category"
                        value={filters.category}
                        onChange={handleFilterChange}
                        className="h-[40px] w-full appearance-none rounded-md border border-[#dfd6d0] bg-white px-3 pr-10 text-[13px] outline-none focus:border-[var(--color-secondary)]"
                    >
                        {categoryOptions.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                        ))}
                    </select>
                    <HiOutlineChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[15px] text-[#8f8179]" />
                    </div>
                </div>

                {/* Sub-Category */}
                <div>
                    <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-secondary)]">
                    Select Category
                    </label>
                    <div className="relative">
                    <select
                        name="subCategory"
                        value={filters.subCategory}
                        onChange={handleFilterChange}
                        className="h-[40px] w-full appearance-none rounded-md border border-[#dfd6d0] bg-white px-3 pr-10 text-[13px] outline-none focus:border-[var(--color-secondary)]"
                    >
                        {getSubCategoryOptions().map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                        ))}
                    </select>
                    <HiOutlineChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[15px] text-[#8f8179]" />
                    </div>
                </div>

                {/* Date Range */}
                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-secondary)]">
                    From Date
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      name="fromDate"
                      value={filters.fromDate}
                      onChange={handleFilterChange}
                      className="h-[40px] w-full rounded-md border border-[#dfd6d0] bg-white px-3 pr-10 text-[13px] outline-none focus:border-[var(--color-secondary)]"
                    />
                    <HiOutlineCalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[16px] text-[#8f8179]" />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-secondary)]">
                    To Date
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      name="toDate"
                      value={filters.toDate}
                      onChange={handleFilterChange}
                      className="h-[40px] w-full rounded-md border border-[#dfd6d0] bg-white px-3 pr-10 text-[13px] outline-none focus:border-[var(--color-secondary)]"
                    />
                    <HiOutlineCalendarDays className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[16px] text-[#8f8179]" />
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex items-end gap-3">
                  <button
                    onClick={handleApplyFilters}
                    className="h-[40px] rounded-md bg-[var(--color-secondary)] px-5 text-[13px] font-medium text-white hover:bg-[#4a3a2e]"
                  >
                    Apply
                  </button>
                  <button
                    onClick={handleClear}
                    className="h-[40px] rounded-md border border-[#dfd6d0] bg-white px-5 text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[#faf7f5]"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden xl:block">
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse">
                  <thead>
                    <tr className="border-b border-[#efe8e3] bg-[#faf8f7]">
                      {[
                        'REQ_NO',
                        'First Name',
                        'Last Name',
                        'Email',
                        'Phone No',
                        'Stage',
                        'Status',
                        'Business Vertical',
                        'Category',
                        'Sub-Category',
                        'Last Activity',
                      ].map((head) => (
                        <th
                          key={head}
                          className="px-5 py-4 text-left text-[12px] font-semibold uppercase tracking-[0.02em] text-[var(--text-secondary)] whitespace-nowrap overflow-hidden"
                        >
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {topRows.map((lead, index) => (
                      <tr
                        key={lead.id ?? lead.reqNo}
                        onClick={() => navigate(`/bde/my-lead/${lead.id}`)}
                        className={`cursor-pointer border-b border-[#f1ebe7] ${
                          index % 2 === 0 ? 'bg-white' : 'bg-[#fcfaf9]'
                        } hover:bg-[#f9f5f2]`}
                      >
                        <td className="px-5 py-4 text-[13px] text-[var(--text-secondary)] whitespace-nowrap overflow-hidden">
                          {lead.reqNo}
                        </td>
                        <td className="px-5 py-4 text-[13px] font-medium text-[var(--text-primary)] whitespace-nowrap overflow-hidden">
                          {lead.firstName}
                        </td>
                        <td className="px-5 py-4 text-[13px] font-medium text-[var(--text-primary)] whitespace-nowrap overflow-hidden">
                          {lead.lastName}
                        </td>
                        <td className="px-5 py-4 text-[13px] text-[var(--text-secondary)] whitespace-nowrap overflow-hidden text-ellipsis">
                          <a
                            href={`mailto:${lead.email}`}
                            className="hover:text-[var(--color-secondary)] hover:underline"
                            onClick={(e) => e.stopPropagation()}
                            title={lead.email}
                          >
                            {lead.email}
                          </a>
                        </td>
                        <td className="px-5 py-4 text-[13px] text-[var(--text-secondary)] whitespace-nowrap overflow-hidden text-ellipsis">
                          <a
                            href={`tel:${lead.phone.replace(/\s/g, '')}`}
                            className="hover:text-[var(--color-secondary)] hover:underline"
                            onClick={(e) => e.stopPropagation()}
                            title={lead.phone}
                          >
                            {lead.phone}
                          </a>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap overflow-hidden">
                          <span className={getStageBadge(lead.stage)}>{lead.stage}</span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap overflow-hidden">
                          <span className={getStatusBadge(lead.status)}>{lead.status}</span>
                        </td>
                        <td className="px-5 py-4 text-[13px] text-[var(--text-secondary)] whitespace-nowrap overflow-hidden">
                          {lead.businessVertical}
                        </td>
                        <td className="px-5 py-4 text-[13px] text-[var(--text-secondary)] whitespace-nowrap overflow-hidden">
                          {lead.category}
                        </td>
                        <td className="px-5 py-4 text-[13px] text-[var(--text-secondary)] whitespace-nowrap overflow-hidden">
                          {lead.subCategory}
                        </td>
                        <td className="px-5 py-4 text-[13px] text-[var(--text-secondary)]">
                          {lead.lastActivity}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile / Tablet Cards */}
            <div className="xl:hidden">
              <div className="space-y-4 p-4">
                {topRows.map((lead) => (
                  <div
                    key={lead.id ?? lead.reqNo}
                    onClick={() => navigate(`/bde/my-lead/${lead.id}`)}
                    className="cursor-pointer rounded-xl border border-[#e8e1dc] bg-[#fffdfc] p-4 shadow-sm"
                  >
                    <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <button
                          onClick={() => navigate(`/bde/my-lead/${lead.id}`)}
                          className="text-[14px] font-semibold text-[var(--text-primary)] hover:text-[var(--color-secondary)] hover:underline"
                        >
                          {lead.reqNo}
                        </button>
                        <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                          {lead.firstName} {lead.lastName}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className={getStageBadge(lead.stage)}>{lead.stage}</span>
                        <span className={getStatusBadge(lead.status)}>{lead.status}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-[11px] font-medium uppercase text-[#9b8f88]">Email</p>
                        <p className="text-[13px] text-[var(--text-secondary)]">{lead.email}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium uppercase text-[#9b8f88]">Phone</p>
                        <p className="text-[13px] text-[var(--text-secondary)]">{lead.phone}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium uppercase text-[#9b8f88]">Category</p>
                        <p className="text-[13px] text-[var(--text-secondary)]">{lead.category}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium uppercase text-[#9b8f88]">Sub-Category</p>
                        <p className="text-[13px] text-[var(--text-secondary)]">{lead.subCategory}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium uppercase text-[#9b8f88]">Business Vertical</p>
                        <p className="text-[13px] text-[var(--text-secondary)]">{lead.businessVertical}</p>
                      </div>
                      <div>
                        <p className="text-[11px] font-medium uppercase text-[#9b8f88]">Last Activity</p>
                        <p className="text-[13px] text-[var(--text-secondary)]">{lead.lastActivity}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer / Pagination */}
            <div className="flex flex-col gap-4 border-t border-[#efe8e3] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <p className="text-[13px] text-[var(--text-secondary)]">
                Showing <span className="font-semibold text-[var(--text-primary)]">1-{Math.min(10, topRows.length)}</span> of{' '}
                <span className="font-semibold text-[var(--text-primary)]">{filteredLeads.length}</span> leads
              </p>

              <div className="flex items-center gap-2">
                <button className="flex h-8 w-8 items-center justify-center rounded-md border border-[#e3dbd5] bg-white text-[var(--text-secondary)] hover:bg-[#faf7f5]">
                  <HiOutlineChevronLeft className="text-[15px]" />
                </button>
                <button className="flex h-8 min-w-8 items-center justify-center rounded-md bg-[var(--color-secondary)] px-2 text-[13px] font-medium text-white">
                  1
                </button>
                <button className="flex h-8 min-w-8 items-center justify-center rounded-md border border-[#e3dbd5] bg-white px-2 text-[13px] font-medium text-[var(--text-secondary)] hover:bg-[#faf7f5]">
                  2
                </button>
                <button className="flex h-8 w-8 items-center justify-center rounded-md border border-[#e3dbd5] bg-white text-[var(--text-secondary)] hover:bg-[#faf7f5]">
                  <HiOutlineChevronRight className="text-[15px]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyLeads;
