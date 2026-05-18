import { useEffect, useState } from "react";
import { Users, ClipboardList, TrendingUp, CheckCircle } from "lucide-react";
import { getDashboardAllLeads, getPendingApprovals } from "../../bde/services/leadApi";
import { listOpportunities } from "../../bde/services/opportunityApi";

const toCount = (res) => {
  if (!res) return null;
  if (Array.isArray(res)) return res.length;
  if (typeof res.total === "number") return res.total;
  for (const key of ["leads", "approvals", "items", "data"]) {
    if (Array.isArray(res[key])) return res[key].length;
  }
  if (res.data && typeof res.data === "object") {
    const arr = Object.values(res.data).find(v => Array.isArray(v));
    if (arr) return arr.length;
  }
  return null;
};

export default function Dashboard() {
  const [counts, setCounts] = useState({ leads: null, approvals: null, opps: null, closed: null });

  useEffect(() => {
    Promise.all([
      getDashboardAllLeads().catch(() => null),
      getPendingApprovals().catch(() => null),
      listOpportunities({ page: 1, limit: 200 }).catch(() => null),
    ]).then(([leadsRes, approvalsRes, oppsRes]) => {
      const opps = oppsRes?.items || [];
      setCounts({
        leads: toCount(leadsRes),
        approvals: toCount(approvalsRes),
        opps: opps.length || toCount(oppsRes),
        closed: opps.filter(o => o.stage === "WON").length || null,
      });
    });
  }, []);

  const fmt = (v) => (v === null ? "—" : v);

  const stats = [
    { title: "Total Leads", value: fmt(counts.leads), icon: Users },
    { title: "Pending Approvals", value: fmt(counts.approvals), icon: ClipboardList },
    { title: "Opportunities", value: fmt(counts.opps), icon: TrendingUp },
    { title: "Closed Deals", value: fmt(counts.closed), icon: CheckCircle },
  ];

  return (
    <div className="p-6 space-y-6">
      
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500">CRM Overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((item, index) => {
          const Icon = item.icon;

          return (
            <div
              key={index}
              className="bg-white rounded-xl shadow-sm border p-5 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                
                <div>
                  <p className="text-gray-500 text-sm">{item.title}</p>
                  <h2 className="text-2xl font-bold mt-1">{item.value}</h2>
                </div>

                <div className="bg-blue-100 p-3 rounded-lg">
                  <Icon className="text-blue-600" size={22} />
                </div>

              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-xl border shadow-sm">
        <h2 className="text-lg font-semibold mb-4">Recent Activities</h2>

        <ul className="space-y-3 text-gray-600 text-sm">
          <li>New lead added from website inquiry</li>
          <li>Sales team assigned to new opportunity</li>
          <li>Approval requested for quotation</li>
          <li>Lead moved to negotiation stage</li>
        </ul>
      </div>

    </div>
  );
}
