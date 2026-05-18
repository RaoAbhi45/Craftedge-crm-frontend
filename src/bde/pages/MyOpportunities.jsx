import { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/UseAuth';
import Sidebar from '../components/ui/layout/Sidebar';
import {
  HiOutlineChevronDown,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from 'react-icons/hi2';
import TopBar from '../components/ui/layout/TopBar';
import {
  getOpportunitySummary,
  listOpportunities,
  opportunityStageToLabel,
  opportunityTypeToLabel,
} from '../services/opportunityApi';
import { getDashboardMyAssignedLeads } from '../services/leadApi';
import { normalizeStatus, toArray } from '../services/apiNormalize';

const BV_MAP = {
  Training: 'CEA',
  Services: 'CES',
  Consulting: 'CEC',
  'Partnership Program': 'CEPP',
};
const QUALIFIED_LEAD_STATUSES = ['LEAD_QUALIFIED', 'AT_RISK', 'COMMIT', 'WON', 'CONVERTED_TO_OPPORTUNITY'];
const normalizeStatusKey = (status) => String(status || '').trim().toUpperCase().replace(/[\s-]+/g, '_');

const toNumber = (value) => {
  const number = Number(String(value || 0).replace(/[^\d.-]/g, ''));
  return Number.isNaN(number) ? 0 : number;
};

const MyOpportunities = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('my-opportunities');
  const [activeTab, setActiveTab] = useState('All');
  const [searchValue, setSearchValue] = useState('');
  const [opportunities, setOpportunities] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState('');

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
    // Add any search filtering logic here
  };

  const [filters, setFilters] = useState({
    businessVertical: 'All Verticals',
    opportunityType: 'All Types',
    opportunityStage: 'All Stages',
  });

  // Fetch opportunities (converted leads) from API
  useEffect(() => {
    const fetchOpportunities = async () => {
      try {
        setLoading(true);
        setError(null);
        setNotice('');
        const [listResponse, summaryResponse] = await Promise.all([
          listOpportunities(),
          getOpportunitySummary('THIS_MONTH').catch(() => null),
        ]);

        const rawList = Array.isArray(listResponse)
          ? listResponse
          : (listResponse.items || listResponse.data || listResponse.content || listResponse.opportunities || []);
        const convertedOpportunities = rawList.map((opportunity) => ({
          id: opportunity.id,
          salesOpportunityNo: opportunity.oppNo || opportunity.id,
          linkedLeadId: opportunity.leadId || '-',
          organizationName: opportunity.orgId || 'N/A',
          opportunityType: opportunityTypeToLabel(opportunity.oppType),
          businessVertical: opportunity.businessVert || '-',
          totalContractValue: toNumber(opportunity.tcv),
          winningProbability: opportunity.stage === 'WON' ? 100 : opportunity.stage === 'STAGE_3' ? 80 : 70,
          closureDate: opportunity.updatedAt ? new Date(opportunity.updatedAt).toLocaleDateString('en-IN') : 'TBD',
          opportunityStage: opportunityStageToLabel(opportunity.stage),
          createdMonth: 'This Month',
          createdQuarter: 'This Quarter',
        }));

        const leadResponse = await getDashboardMyAssignedLeads(user?.id ?? 1).catch(() => null);
        const leads = toArray(leadResponse?.data || leadResponse, ['leads', 'items']);
        const existingLeadIds = new Set(convertedOpportunities.map((opportunity) => String(opportunity.linkedLeadId)));
        const qualifiedLeadOpportunities = leads
          .filter((lead) => QUALIFIED_LEAD_STATUSES.includes(normalizeStatusKey(lead.leadStatus || lead.stage)))
          .filter((lead) => !existingLeadIds.has(String(lead.leadNo || lead.id)))
          .map((lead) => ({
            id: `lead-${lead.id}`,
            salesOpportunityNo: lead.opportunityNo || lead.leadNo || `OPP-${lead.id}`,
            linkedLeadId: lead.leadNo || lead.id,
            organizationName: lead.organizationName || 'N/A',
            opportunityType: 'New',
            businessVertical: BV_MAP[lead.areaOfInterest] || lead.businessVertical || '-',
            totalContractValue: toNumber(lead.totalContractValue || lead.contractValue || 0),
            winningProbability: 70,
            closureDate: lead.updatedAt ? new Date(lead.updatedAt).toLocaleDateString('en-IN') : 'TBD',
            opportunityStage: normalizeStatus(lead.leadStatus || lead.stage, 'Lead Qualified'),
            createdMonth: 'This Month',
            createdQuarter: 'This Quarter',
          }));

        setOpportunities([...convertedOpportunities, ...qualifiedLeadOpportunities]);
        setSummary(summaryResponse);
      } catch {
        // Fallback: show converted leads from lead service
        try {
          const fallbackResponse = await getDashboardMyAssignedLeads(user?.id ?? 1);
          const leads = toArray(fallbackResponse?.data || fallbackResponse, ['leads', 'items']);
          const CONVERTED = ['CONVERTED_TO_OPPORTUNITY', 'Lead Qualified', 'At Risk', 'Commit', 'Won'];
          const fallbackOpportunities = leads
            .filter((lead) => {
              const s = lead.leadStatus || lead.stage || '';
              return CONVERTED.some(c => s.toUpperCase().includes(c.toUpperCase().replace(/ /g, '_')) || s === c);
            })
            .map((lead) => ({
              id: `lead-${lead.id}`,
              salesOpportunityNo: lead.opportunityNo || lead.leadNo || `OPP-${lead.id}`,
              linkedLeadId: lead.leadNo || lead.id,
              organizationName: lead.organizationName || 'N/A',
              opportunityType: 'New',
              businessVertical: BV_MAP[lead.areaOfInterest] || lead.businessVertical || '-',
              totalContractValue: toNumber(lead.totalContractValue || lead.contractValue || 0),
              winningProbability: 70,
              closureDate: lead.updatedAt ? new Date(lead.updatedAt).toLocaleDateString('en-IN') : 'TBD',
              opportunityStage: normalizeStatus(lead.leadStatus || lead.stage, 'Lead Qualified'),
              createdMonth: 'This Month',
              createdQuarter: 'This Quarter',
            }));
          setOpportunities(fallbackOpportunities);
          setSummary(null);
          setError(null);
        } catch {
          setError('Failed to load opportunities.');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchOpportunities();
  }, [user?.id]);

  const displayOpportunities = opportunities;

  const businessVerticalOptions = ['All Verticals', 'CEA', 'CEC', 'CES', 'CEPP', 'CEPIS'];
  const opportunityTypeOptions = ['All Types', 'New', 'Add-on', 'Renewal'];
  const opportunityStageOptions = [
    'All Stages',
    'Stage 1',
    'Stage 2',
    'Stage 3',
    'Won',
    'Lost',
  ];

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleClear = () => {
    setFilters({
      businessVertical: 'All Verticals',
      opportunityType: 'All Types',
      opportunityStage: 'All Stages',
    });
  };

  const filteredOpportunities = useMemo(() => {
    let data = [...displayOpportunities];

    if (activeTab === 'This Month') {
      data = data.filter((item) => item.createdMonth === 'This Month');
    }

    if (activeTab === 'This Quarter') {
      data = data.filter((item) => item.createdQuarter === 'This Quarter');
    }

    if (filters.businessVertical !== 'All Verticals') {
      data = data.filter((item) => item.businessVertical === filters.businessVertical);
    }

    if (filters.opportunityType !== 'All Types') {
      data = data.filter((item) => item.opportunityType === filters.opportunityType);
    }

    if (filters.opportunityStage !== 'All Stages') {
      data = data.filter((item) => item.opportunityStage === filters.opportunityStage);
    }

    if (searchValue.trim()) {
      const q = searchValue.toLowerCase();
      data = data.filter((item) =>
        [item.id, item.linkedLeadId, item.organizationName, item.businessVertical, item.opportunityStage]
          .some((value) => String(value || '').toLowerCase().includes(q))
      );
    }

    return data;
  }, [displayOpportunities, activeTab, filters, searchValue]);

  const totalTCV = filteredOpportunities.reduce(
    (sum, item) => sum + item.totalContractValue,
    0
  );

  const wonCount = filteredOpportunities.filter(
    (item) => item.opportunityStage === 'Won'
  ).length;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN').format(value);
  };

  const getOpportunityTypeBadge = (type) => {
    const base =
      'inline-flex items-center justify-center rounded-full px-3 py-1 text-[13px] font-medium leading-none border';

    if (type === 'New') {
      return `${base} border-[#b7cdfc] bg-[#eef4ff] text-[#2563eb]`;
    }

    if (type === 'Add-on') {
      return `${base} border-[#dfc4fb] bg-[#f5ecff] text-[#9333ea]`;
    }

    return `${base} border-[#d9d9d9] bg-[#f5f5f5] text-[#6b7280]`;
  };

  const getVerticalBadge = (vertical) => {
    const base =
      'inline-flex items-center justify-center rounded-full px-3 py-1 text-[13px] font-semibold leading-none';

    if (vertical === 'CEA') {
      return `${base} bg-[#dbeafe] text-[#1d4ed8]`;
    }

    if (vertical === 'CES') {
      return `${base} bg-[#d1fae5] text-[#0f766e]`;
    }

    if (vertical === 'CEC') {
      return `${base} bg-[#fef3c7] text-[#b45309]`;
    }

    if (vertical === 'CEPIS') {
      return `${base} bg-[#ede9fe] text-[#6d28d9]`;
    }

    return `${base} bg-[#f3f4f6] text-[#6b7280]`;
  };

  const getOpportunityStageBadge = (stage) => {
    const base =
      'inline-flex items-center justify-center rounded-full px-4 py-2 text-[13px] font-semibold leading-none border';

    if (stage === 'Won') {
      return `${base} border-[#86efac] bg-[#dcfce7] text-[#15803d]`;
    }

    if (stage === 'Commit') {
      return `${base} border-[#93c5fd] bg-[#dbeafe] text-[#1d4ed8]`;
    }

    if (stage === 'Lead Qualified') {
      return `${base} border-[#22c55e] bg-white text-[#16a34a]`;
    }

    if (stage === 'Lost') {
      return `${base} border-[#fecaca] bg-[#fef2f2] text-[#dc2626]`;
    }

    return `${base} border-[#d9d9d9] bg-[#f5f5f5] text-[#6b7280]`;
  };

  return (
    <div className="flex min-h-screen bg-[#f7f4f2]">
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
            { label: 'My Opportunities', active: true },
          ]}
          showSearch={true}
          searchPosition="right"
          searchPlaceholder="Search opportunities..."
          searchWidth="w-full sm:w-[280px] md:w-[320px]"
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          showNotification={true}
          showProfile={true}
          showProfileArrow={true}
          searchVariant="light"
          showLeadActions={true}
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Main */}
        <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {/* Error State */}
          {error && (
            <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4">
              <p className="text-sm text-red-800">
                <strong>Error:</strong> {error}
              </p>
            </div>
          )}

          {notice && !error && (
            <div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm text-amber-800">{notice}</p>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="mb-5 rounded-lg border border-blue-200 bg-blue-50 p-4">
              <p className="text-sm text-blue-800">Loading your opportunities...</p>
            </div>
          )}

          {/* Heading */}
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-[20px] font-semibold leading-tight text-[#2E2622]">
              My Opportunities
            </h1>
            <p className="text-[18px] text-[#6D6059]">
              ({filteredOpportunities.length} opportunities)
            </p>
          </div>

          {/* KPI Card */}
          <div className="mb-7 rounded-2xl border border-[#cfe0f9] bg-gradient-to-r from-[#eef4fb] to-[#edf8f2] px-4 py-6 shadow-sm sm:px-6">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:divide-x md:divide-[#c7dbf8]">
              <div className="text-center">
                <p className="mb-2 text-[16px] font-medium text-[#6D6059]">My Total TCV</p>
                <h3 className="text-[28px] font-bold text-[#16a34a]">
                  ₹ {formatCurrency(totalTCV)}
                </h3>
              </div>

              <div className="text-center">
                <p className="mb-2 text-[16px] font-medium text-[#6D6059]">My Opportunities</p>
                <h3 className="text-[28px] font-bold text-[#2563eb]">
                  {summary?.count ?? filteredOpportunities.length}
                </h3>
              </div>

              <div className="text-center">
                <p className="mb-2 text-[16px] font-medium text-[#6D6059]">Won</p>
                <h3 className="text-[28px] font-bold text-[#16a34a]">{wonCount}</h3>
              </div>
            </div>
          </div>

          {/* Table Card */}
          <div className="overflow-hidden rounded-2xl border border-[#ded8d3] bg-white shadow-sm">
            {/* Tabs */}
            <div className="border-b border-[#ece5e0] px-4 sm:px-6">
              <div className="flex gap-8 overflow-x-auto">
                {['All', 'This Month', 'This Quarter'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`relative whitespace-nowrap py-5 text-[15px] font-medium ${
                      activeTab === tab
                        ? 'text-[#2563eb]'
                        : 'text-[#6D6059] hover:text-[#2E2622]'
                    }`}
                  >
                    {tab}
                    {activeTab === tab && (
                      <span className="absolute bottom-0 left-0 h-[3px] w-full rounded-full bg-[#2563eb]" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Filters */}
            <div className="border-b border-[#ece5e0] px-4 py-5 sm:px-6">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_1fr_1fr_auto]">
                <div>
                  <label className="mb-2 block text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7c6f68]">
                    Business Vertical
                  </label>
                  <div className="relative">
                    <select
                      name="businessVertical"
                      value={filters.businessVertical}
                      onChange={handleFilterChange}
                      className="h-[44px] w-full appearance-none rounded-lg border border-[#d9d9d9] bg-white px-4 pr-10 text-[15px] text-[#2E2622] outline-none focus:border-[#2563eb]"
                    >
                      {businessVerticalOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <HiOutlineChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[18px] text-[#8b8079]" />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7c6f68]">
                    Opportunity Type
                  </label>
                  <div className="relative">
                    <select
                      name="opportunityType"
                      value={filters.opportunityType}
                      onChange={handleFilterChange}
                      className="h-[44px] w-full appearance-none rounded-lg border border-[#d9d9d9] bg-white px-4 pr-10 text-[15px] text-[#2E2622] outline-none focus:border-[#2563eb]"
                    >
                      {opportunityTypeOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <HiOutlineChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[18px] text-[#8b8079]" />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7c6f68]">
                    Opportunity Stage
                  </label>
                  <div className="relative">
                    <select
                      name="opportunityStage"
                      value={filters.opportunityStage}
                      onChange={handleFilterChange}
                      className="h-[44px] w-full appearance-none rounded-lg border border-[#d9d9d9] bg-white px-4 pr-10 text-[15px] text-[#2E2622] outline-none focus:border-[#2563eb]"
                    >
                      {opportunityStageOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <HiOutlineChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[18px] text-[#8b8079]" />
                  </div>
                </div>

                <div className="flex items-end gap-4">
                  <button className="h-[44px] rounded-lg bg-[#2563eb] px-7 text-[15px] font-medium text-white hover:bg-[#1d4ed8]">
                    Apply
                  </button>
                  <button
                    onClick={handleClear}
                    className="h-[44px] text-[15px] font-medium text-[#6D6059] hover:text-[#2E2622]"
                  >
                    Clear
                  </button>
                </div>
              </div>
            </div>

            {/* Desktop Table */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="min-w-[1400px] w-full">
                <thead>
                  <tr className="border-b border-[#ece5e0] bg-[#faf8f7]">
                    <th className="px-6 py-4 text-left text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7c6f68] whitespace-nowrap overflow-hidden">
                      Sales Opportunity No
                    </th>
                    <th className="px-6 py-4 text-left text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7c6f68] whitespace-nowrap overflow-hidden">
                      Linked Lead ID
                    </th>
                    <th className="px-6 py-4 text-left text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7c6f68] whitespace-nowrap overflow-hidden">
                      Organization Name
                    </th>
                    <th className="px-6 py-4 text-left text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7c6f68] whitespace-nowrap overflow-hidden">
                      Opportunity Type
                    </th>
                    <th className="px-6 py-4 text-left text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7c6f68] whitespace-nowrap overflow-hidden">
                      Business Vertical
                    </th>
                    <th className="px-6 py-4 text-left text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7c6f68] whitespace-nowrap overflow-hidden">
                      Total Contract Value
                    </th>
                    <th className="px-6 py-4 text-left text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7c6f68] whitespace-nowrap overflow-hidden">
                      Winning Probability
                    </th>
                    <th className="px-6 py-4 text-left text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7c6f68] whitespace-nowrap overflow-hidden">
                      Closure Date
                    </th>
                    <th className="px-6 py-4 text-left text-[13px] font-semibold uppercase tracking-[0.06em] text-[#7c6f68] whitespace-nowrap overflow-hidden">
                      Opportunity Stage
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOpportunities.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-6 py-12 text-center text-[15px] text-[#6D6059]">
                        No opportunities found. Qualified, at-risk, commit, won, or lost leads will appear here.
                      </td>
                    </tr>
                  ) : filteredOpportunities.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => navigate(`/bde/opportunities/${item.id}`, { state: { opportunity: item } })}
                    className="cursor-pointer border-b border-[#ece5e0] hover:bg-[#fcfaf9]"
                    >
                    <td className="px-6 py-5 text-[16px] font-semibold text-[#2563eb] whitespace-nowrap overflow-hidden">
                      {item.salesOpportunityNo}
                    </td>

                    <td className="px-6 py-5 text-[16px] text-[#2E2622] whitespace-nowrap overflow-hidden">
                      {item.linkedLeadId}
                    </td>

                    <td className="px-6 py-5 text-[16px] text-[#2E2622] whitespace-nowrap overflow-hidden">
                      {item.organizationName}
                    </td>

                    <td className="px-6 py-5 whitespace-nowrap overflow-hidden">
                      <span className={getOpportunityTypeBadge(item.opportunityType)}>
                        {item.opportunityType}
                      </span>
                    </td>

                    <td className="px-6 py-5 whitespace-nowrap overflow-hidden">
                      <span className={getVerticalBadge(item.businessVertical)}>
                        {item.businessVertical}
                      </span>
                    </td>

                    <td className="px-6 py-5 text-[16px] font-semibold text-[#16a34a] whitespace-nowrap overflow-hidden">
                      ₹ {formatCurrency(item.totalContractValue)}
                    </td>

                    <td className="px-6 py-5 text-[16px] font-semibold text-[#2E2622] whitespace-nowrap overflow-hidden">
                      {item.winningProbability}%
                    </td>

                    <td className="px-6 py-5 text-[16px] text-[#2E2622] whitespace-nowrap overflow-hidden">
                      {item.closureDate}
                    </td>

                    <td className="px-6 py-5 whitespace-nowrap overflow-hidden">
                      <span className={getOpportunityStageBadge(item.opportunityStage)}>
                        {item.opportunityStage}
                      </span>
                    </td>
                  </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-4 p-4 lg:hidden">
              {filteredOpportunities.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#d8d0ca] bg-[#faf7f5] p-6 text-center text-[13px] text-[#7d7069]">
                  No opportunities found.
                </div>
              ) : filteredOpportunities.map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/bde/opportunities/${item.id}`, { state: { opportunity: item } })}
                  className="cursor-pointer rounded-xl border border-[#ece5e0] bg-[#fffdfc] p-4 shadow-sm hover:bg-[#fcfaf9]"
                  >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                        <p className="text-[16px] font-semibold text-[#2563eb]">
                          {item.salesOpportunityNo}
                        </p>
                      <p className="mt-1 text-[14px] text-[#6D6059]">{item.linkedLeadId}</p>
                    </div>
                    <span className={getOpportunityTypeBadge(item.opportunityType)}>
                      {item.opportunityType}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <p className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#8a7d76]">
                        Organization Name
                      </p>
                      <p className="text-[15px] text-[#2E2622]">{item.organizationName}</p>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#8a7d76]">
                          Business Vertical
                        </p>
                        <div className="mt-1">
                          <span className={getVerticalBadge(item.businessVertical)}>
                            {item.businessVertical}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#8a7d76]">
                          Total Contract Value
                        </p>
                        <p className="mt-1 text-[18px] font-semibold text-[#16a34a]">
                          ₹ {formatCurrency(item.totalContractValue)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#8a7d76]">
                          Winning Probability
                        </p>
                        <p className="text-[15px] font-semibold text-[#2E2622]">
                          {item.winningProbability}%
                        </p>
                      </div>

                      <div>
                        <p className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#8a7d76]">
                          Closure Date
                        </p>
                        <p className="text-[15px] text-[#2E2622]">
                          {item.closureDate}
                        </p>
                      </div>

                      <div className="sm:col-span-2">
                        <p className="text-[12px] font-semibold uppercase tracking-[0.05em] text-[#8a7d76]">
                          Opportunity Stage
                        </p>
                        <div className="mt-1">
                          <span className={getOpportunityStageBadge(item.opportunityStage)}>
                            {item.opportunityStage}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="flex flex-col gap-4 border-t border-[#ece5e0] px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-[15px] text-[#6D6059]">
                Showing <span className="font-semibold text-[#2E2622]">{filteredOpportunities.length ? `1-${filteredOpportunities.length}` : '0'}</span> of{' '}
                <span className="font-semibold text-[#2E2622]">{filteredOpportunities.length}</span>
              </p>

              <div className="flex items-center gap-2">
                <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e3dbd5] bg-white text-[#8b8079] hover:bg-[#faf7f5]">
                  <HiOutlineChevronLeft className="text-[18px]" />
                </button>
                <button className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-[#2563eb] px-3 text-[14px] font-medium text-white">
                  1
                </button>
                <button className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#e3dbd5] bg-white text-[#8b8079] hover:bg-[#faf7f5]">
                  <HiOutlineChevronRight className="text-[18px]" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyOpportunities;
