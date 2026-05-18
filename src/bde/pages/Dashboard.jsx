import { useState, useEffect } from 'react';
import Sidebar from '../components/ui/layout/Sidebar';
import StatCard from '../components/ui/StatCard';
import ConversionChart from '../components/ui/ConversionChart';
import LeadStageSnapshot from '../components/ui/LeadStageSnapshot';
import RecentActivity from '../components/ui/RecentActivity';
import InquiriesTable from '../components/ui/InquiriesTable';
import { ShoppingBag, Award, AlertCircle, DollarSign } from 'lucide-react';
import TopBar from '../components/ui/layout/TopBar';
import { useAuth } from '../../hooks/UseAuth';
import { getDashboardMyAssignedLeads } from '../services/leadApi';
import { toArray } from '../services/apiNormalize';

const Dashboard = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [searchValue, setSearchValue] = useState('');
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || 'there';

  const [stats, setStats] = useState({ total: null, inProgress: null, pending: null, won: null });

  useEffect(() => {
    getDashboardMyAssignedLeads(user?.id ?? 1)
      .then(res => {
        const leads = toArray(res?.data || res, ['leads', 'items']);
        const s = (lead) => (lead.leadStatus || lead.status || '');
        setStats({
          total: leads.length,
          inProgress: leads.filter(l => ['LEAD_ASSIGNED', 'LEAD_QUALIFIED', 'AT_RISK', 'COMMIT'].includes(s(l))).length,
          pending: leads.filter(l => s(l) === 'PENDING_APPROVAL').length,
          won: leads.filter(l => s(l) === 'WON').length,
        });
      })
      .catch(() => {});
  }, [user?.id]);

  const fmt = (v) => (v === null ? '—' : v);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#f7f4f2' }}>
      <div className="sticky top-0 hidden h-screen lg:block">
        <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={toggleSidebar}
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
        />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <main className="flex-1 overflow-auto">
          <TopBar
            title=""
            showBreadcrumb={true}
            breadcrumbItems={[
              { label: 'CRM' },
              { label: 'Dashboard', active: true },
            ]}
            showSearch={true}
            searchPlaceholder="Search inquiries, leads..."
            searchWidth="w-full sm:w-[300px]"
            searchPosition="right"
            searchValue={searchValue}
            onSearchChange={(e) => setSearchValue(e.target.value)}
            showNotification={true}
            showProfile={true}
            showProfileArrow={true}
            showLeadActions={true}
            onMenuToggle={toggleSidebar}
          />

          <div className="px-4 pt-4 pb-8 sm:px-6 sm:pt-6 lg:px-8">
            {/* Greeting */}
            <div className="flex items-center justify-between mb-6 sm:mb-8">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold mb-1" style={{ color: '#2E2622', letterSpacing: '-1px' }}>
                  Good Morning, {firstName}
                </h1>
                <p className="text-sm sm:text-base" style={{ color: '#6D6059' }}>
                  Here's what's happening with your pipeline today.
                </p>
              </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              <StatCard
                icon={({ size, color }) => <ShoppingBag size={size} color={color} />}
                label="My Leads"
                value={fmt(stats.total)}
                iconBg="#FFF0E6"
                iconColor="#EA580C"
              />
              <StatCard
                icon={({ size, color }) => <Award size={size} color={color} />}
                label="In Progress"
                value={fmt(stats.inProgress)}
                iconBg="#EFF6FF"
                iconColor="#1D4ED8"
              />
              <StatCard
                icon={({ size, color }) => <AlertCircle size={size} color={color} />}
                label="Pending Approval"
                value={fmt(stats.pending)}
                iconBg="#FFFBEB"
                iconColor="#D97706"
              />
              <StatCard
                icon={({ size, color }) => <DollarSign size={size} color={color} />}
                label="Won"
                value={fmt(stats.won)}
                iconBg="#F0FDF4"
                iconColor="#16A34A"
              />
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <ConversionChart />
              <LeadStageSnapshot />
            </div>

            {/* Activity + Inquiries */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RecentActivity />
              <InquiriesTable />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
