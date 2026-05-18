import { useEffect, useState } from 'react';
import { MdCheckCircle, MdNoteAdd, MdPerson, MdTrendingUp } from 'react-icons/md';
import { getDashboardMyAssignedLeads } from '../../services/leadApi';
import { toArray, normalizeStatus } from '../../services/apiNormalize';
import { useAuth } from '../../../hooks/UseAuth';

const ICON_MAP = {
  WON: { icon: MdCheckCircle, bg: 'bg-green-100' },
  COMMIT: { icon: MdTrendingUp, bg: 'bg-blue-100' },
  LEAD_ASSIGNED: { icon: MdPerson, bg: 'bg-purple-100' },
};

const RecentActivity = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardMyAssignedLeads(user?.id ?? 1)
      .then(res => {
        const leads = toArray(res?.data || res, ['leads', 'items']);
        const sorted = [...leads]
          .sort((a, b) => new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0))
          .slice(0, 4);

        setActivities(sorted.map(lead => {
          const status = lead.leadStatus || lead.status || 'LEAD_CREATED';
          const { icon, bg } = ICON_MAP[status] || { icon: MdNoteAdd, bg: 'bg-amber-100' };
          const org = lead.organizationName || lead.orgName || lead.id;
          const label = normalizeStatus(status, 'Updated');
          const when = lead.updatedAt
            ? new Date(lead.updatedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
            : 'Recently';
          return { id: lead.id, icon, bg, title: `${label}`, subtitle: org, time: when };
        }));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user?.id]);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-bold text-gray-900 mb-6">Recent Activity</h3>

      {loading && <p className="text-sm text-gray-400 text-center py-4">Loading…</p>}

      {!loading && activities.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-4">No recent activity</p>
      )}

      <div className="space-y-4">
        {activities.map((activity) => {
          const IconComponent = activity.icon;
          return (
            <div key={activity.id} className="flex gap-4 pb-4 border-b border-gray-200 last:border-0">
              <div className={`w-8 h-8 rounded-full ${activity.bg} flex items-center justify-center flex-shrink-0`}>
                <IconComponent size={16} />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">{activity.title}</p>
                <p className="text-sm text-gray-500">{activity.subtitle}</p>
                <p className="text-xs text-gray-400 mt-2">{activity.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentActivity;
