import { useEffect, useState } from 'react';
import { getMyInquiries } from '../../services/inquiryApi';
import { normalizeStatus, splitCustomerName, toArray } from '../../services/apiNormalize';

const InquiriesTable = () => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyInquiries()
      .then(res => {
        const list = toArray(res?.data || res, ['inquiries', 'items']);
        setInquiries(list.slice(0, 5).map(inq => {
          const { fullName } = splitCustomerName(inq);
          const name = fullName || 'Unknown';
          const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
          return {
            id: inq.id,
            initials,
            name,
            email: inq.email || '',
            venture: inq.areaOfInterest || '-',
            date: inq.createdAt ? new Date(inq.createdAt).toLocaleDateString('en-IN') : '-',
            status: normalizeStatus(inq.status, 'New'),
          };
        }));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900">New Inquiries Requiring Action</h3>
        <a href="/bde/my-inquiry" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
          View All →
        </a>
      </div>

      {loading && (
        <p className="text-sm text-gray-400 py-4 text-center">Loading…</p>
      )}

      {!loading && inquiries.length === 0 && (
        <p className="text-sm text-gray-400 py-4 text-center">No inquiries</p>
      )}

      {/* Mobile Card View */}
      {!loading && inquiries.length > 0 && (
        <div className="md:hidden space-y-4">
          {inquiries.map((inquiry) => (
            <div key={inquiry.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center text-sm font-bold">
                  {inquiry.initials}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{inquiry.name}</p>
                  <p className="text-xs text-gray-500">{inquiry.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                <div>
                  <p className="text-gray-500">Venture</p>
                  <p className="font-medium text-gray-900">{inquiry.venture}</p>
                </div>
                <div>
                  <p className="text-gray-500">Date</p>
                  <p className="font-medium text-gray-900">{inquiry.date}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">
                  {inquiry.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Desktop Table View */}
      {!loading && inquiries.length > 0 && (
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left text-xs font-semibold text-gray-600 py-3">CONTACT</th>
                <th className="text-left text-xs font-semibold text-gray-600 py-3">VENTURE</th>
                <th className="text-left text-xs font-semibold text-gray-600 py-3">DATE</th>
                <th className="text-left text-xs font-semibold text-gray-600 py-3">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inquiry) => (
                <tr key={inquiry.id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center text-xs font-bold">
                        {inquiry.initials}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{inquiry.name}</p>
                        <p className="text-xs text-gray-500">{inquiry.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 text-sm text-gray-900">{inquiry.venture}</td>
                  <td className="py-4 text-sm text-gray-900">{inquiry.date}</td>
                  <td className="py-4">
                    <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-3 py-1 rounded-full">
                      {inquiry.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default InquiriesTable;
