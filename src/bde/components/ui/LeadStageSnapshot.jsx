import { useEffect, useState } from 'react';
import { MoreVertical } from 'lucide-react';
import { getDashboardMyAssignedLeads } from '../../services/leadApi';
import { toArray } from '../../services/apiNormalize';
import { useAuth } from '../../../hooks/UseAuth';

const LeadStageSnapshot = () => {
  const { user } = useAuth();
  const [stages, setStages] = useState([
    { label: 'Commit', value: null, color: 'bg-blue-500', description: 'High probability' },
    { label: 'At Risk', value: null, color: 'bg-orange-500', description: 'Needs attention' },
    { label: 'Won', value: null, color: 'bg-green-500', description: 'Closed deals' },
  ]);

  useEffect(() => {
    getDashboardMyAssignedLeads(user?.id ?? 1)
      .then(res => {
        const leads = toArray(res?.data || res, ['leads', 'items']);
        const s = (l) => (l.leadStatus || l.status || '');
        setStages([
          { label: 'Commit', value: leads.filter(l => ['COMMIT', 'Commit'].includes(s(l))).length, color: 'bg-blue-500', description: 'High probability' },
          { label: 'At Risk', value: leads.filter(l => ['AT_RISK', 'At Risk'].includes(s(l))).length, color: 'bg-orange-500', description: 'Needs attention' },
          { label: 'Won', value: leads.filter(l => ['WON', 'Won'].includes(s(l))).length, color: 'bg-green-500', description: 'Closed deals' },
        ]);
      })
      .catch(() => {});
  }, [user?.id]);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900">Lead Stage Snapshot</h3>
        <button className="text-gray-400 hover:text-gray-600">
          <MoreVertical size={20} />
        </button>
      </div>

      <div className="space-y-4">
        {stages.map((stage) => (
          <div key={stage.label} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${stage.color}`}></div>
              <div>
                <p className="font-medium text-gray-900">{stage.label}</p>
                <p className="text-xs text-gray-500">{stage.description}</p>
              </div>
            </div>
            <p className="text-xl font-bold text-gray-900">{stage.value ?? '—'}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LeadStageSnapshot;
