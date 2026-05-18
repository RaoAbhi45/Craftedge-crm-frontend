import { ChevronDown } from 'lucide-react'; // ✅ MdKeyboardArrowDown ki jagah

const ConversionChart = () => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900">Lead Conversion Trends</h3>
          <p className="text-sm text-gray-500">Monthly volume of leads by stage</p>
        </div>
        <button className="text-sm text-gray-600 hover:text-gray-900 border border-gray-300 px-3 py-2 rounded-lg flex items-center gap-2">
          Last 6 Months <ChevronDown size={18} />
        </button>
      </div>

      {/* Simple Chart */}
      <div className="h-64 flex items-end justify-between px-2 gap-4">
        {[
          { month: 'Jan', new: 8, converted: 5 },
          { month: 'Feb', new: 12, converted: 7 },
          { month: 'Mar', new: 15, converted: 10 },
          { month: 'Apr', new: 18, converted: 12 },
          { month: 'May', new: 16, converted: 14 },
          { month: 'Jun', new: 20, converted: 16 },
        ].map((item) => (
          <div key={item.month} className="flex-1 flex flex-col items-center">
            <div className="w-full flex gap-1 h-full items-end">
              <div className="flex-1 bg-amber-300 rounded-t opacity-70" style={{ height: `${(item.new / 20) * 100}%` }} />
              <div className="flex-1 bg-gray-400 rounded-t" style={{ height: `${(item.converted / 20) * 100}%` }} />
            </div>
            <p className="text-xs text-gray-600 mt-2">{item.month}</p>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex gap-6 mt-6 pt-4 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-amber-300 rounded"></div>
          <span className="text-sm text-gray-600">New Leads</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-gray-400 rounded"></div>
          <span className="text-sm text-gray-600">Converted</span>
        </div>
      </div>
    </div>
  );
};

export default ConversionChart;