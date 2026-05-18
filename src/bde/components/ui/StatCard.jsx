import { MdTrendingUp, MdTrendingDown } from 'react-icons/md';


const StatCard = ({ icon, label, value, trend, trendValue, iconBg, iconColor }) => {
  return (
    <div
      className="rounded-xl p-6 bg-white hover:shadow-md transition-shadow"
      style={{ border: '1px solid #E6E1DD' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className="flex items-center justify-center"
          style={{ background: iconBg, width: 48, height: 48, borderRadius: '50%' }}
        >
          {icon && typeof icon === 'function' ? icon({ size: 28, color: iconColor }) : icon}
        </div>
        {trend && (
          <div className={`text-sm font-semibold flex items-center gap-1 ${trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
            {trend === 'up' ? <MdTrendingUp size={18} /> : <MdTrendingDown size={18} />}
            <span>{trendValue}</span>
          </div>
        )}
      </div>
      <div style={{ color: '#2E2622', fontWeight: 700, fontSize: '2rem', marginBottom: 6 }}>{value}</div>
      <p style={{ color: '#6D6059', fontWeight: 400, fontSize: '1rem' }}>{label}</p>
    </div>
  );
};

export default StatCard;
