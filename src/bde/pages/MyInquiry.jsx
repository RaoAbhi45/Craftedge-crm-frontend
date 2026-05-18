import { useState, useEffect } from 'react';
import Sidebar from '../components/ui/layout/Sidebar';
import { Filter } from 'lucide-react'; // ✅ react-icons/md ki jagah
import TopBar from '../components/ui/layout/TopBar';
import { useNavigate } from 'react-router-dom';
import { getInquiryById, getMyInquiries } from '../services/inquiryApi';
import { normalizeStatus, splitCustomerName, toArray, uniqueByContact } from '../services/apiNormalize';

const MyInquiry = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('my-inquiry');
  const [queueFilter, setQueueFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [areaFilter, setAreaFilter] = useState('All');
  const [searchValue, setSearchValue] = useState('');
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Fetch user's inquiries from API
  useEffect(() => {
    const fetchInquiries = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await getMyInquiries();
        if (response.status === 'SUCCESS' && response.data) {
          const inquiriesList = toArray(response.data, ['inquiries']);
          // Transform API response to match component structure
          const enrichedInquiries = await Promise.all(inquiriesList.map(async (inquiry) => {
            if (inquiry.phone && inquiry.source) return inquiry;
            try {
              const detailResponse = await getInquiryById(inquiry.id);
              return detailResponse.status === 'SUCCESS' && detailResponse.data
                ? { ...inquiry, ...detailResponse.data }
                : inquiry;
            } catch {
              return inquiry;
            }
          }));

          const uniqueInquiries = uniqueByContact(enrichedInquiries);
          const transformedData = uniqueInquiries.map((inquiry) => {
            const { fullName } = splitCustomerName(inquiry);
            return {
              id: inquiry.id || inquiry._id,
              reqNo: inquiry.inquiryNo || inquiry.reqNo || inquiry.id || `INQ-${inquiry._id}`,
              name: fullName || 'Unknown Customer',
              email: inquiry.email || '',
              phone: inquiry.phone || '-',
              source: inquiry.source || 'Manual Entry',
              area: inquiry.areaOfInterest || 'Unknown',
              message: inquiry.executiveRemarks || inquiry.remarks || 'No remarks',
              status: normalizeStatus(inquiry.status, 'Open'),
            };
          });
          setInquiries(transformedData);
        } else {
          setInquiries([]);
        }
      } catch (err) {
        console.error('Failed to fetch inquiries:', err);
        setError(err.message || 'Failed to load inquiries');
      } finally {
        setLoading(false);
      }
    };

    fetchInquiries();
  }, []);

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
    // Add any search filtering logic here
  };

  const handleClearFilters = () => {
    setQueueFilter('All');
    setStatusFilter('All');
    setSourceFilter('All');
    setAreaFilter('All');
  };

  const filteredInquiries = inquiries.filter((inq) => {
    if (statusFilter !== 'All' && inq.status !== statusFilter) return false;
    if (sourceFilter !== 'All' && inq.source !== sourceFilter) return false;
    if (areaFilter !== 'All' && inq.area !== areaFilter) return false;
    if (searchValue.trim()) {
      const q = searchValue.toLowerCase();
      return [inq.reqNo, inq.name, inq.email, inq.phone]
        .some((value) => String(value || '').toLowerCase().includes(q));
    }
    return true;
  });

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#f7f4f2' }}>
      {/* Sidebar */}
      <div className="sticky top-0 hidden h-screen lg:block">
        <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
        />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopBar
          title="My Inquiry"
          showBreadcrumb={false}
          showSearch={true}
          searchPosition="center"
          searchPlaceholder="Search by Req No, name, email, phone..."
          searchWidth="w-100 max-w-md"
          searchValue={searchValue}
          onSearchChange={handleSearchChange}
          showNotification={true}
          showProfile={true}
          showProfileArrow={true}
          showLeadActions={true}
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Loading State */}
        {loading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="inline-block mb-3">
                <div className="w-10 h-10 border-4 border-gray-200 border-t-[#755949] rounded-full animate-spin" />
              </div>
              <p className="text-gray-600 text-sm">Loading your inquiries...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
              <p className="text-red-700 font-medium mb-2">Failed to load inquiries</p>
              <p className="text-red-600 text-sm mb-4">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Content */}
        {!loading && !error && (
        <div className="px-4 pt-4 sm:px-6 sm:pt-6 lg:px-8 lg:pt-6 pb-0 w-full overflow-y-auto flex-1">
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">

            {/* Header + Filters */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <h2 className="text-lg font-semibold text-[#2E2622]">Incoming Enquiries</h2>
              <div className="flex flex-wrap gap-2 md:gap-3 items-center">
                <button
                  onClick={() => setQueueFilter('All')}
                  className={`pb-2 text-sm font-medium focus:outline-none ${queueFilter === 'All' ? 'text-[#5F473B] border-b-2 border-[#5F473B]' : 'text-[#bdbdbd]'}`}
                >
                  All
                </button>

                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-1 rounded border border-[#ece7e3] text-[#5F473B] bg-white text-sm font-medium cursor-pointer">
                  <option value="All">Status</option>
                  <option value="New">New</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Closed">Closed</option>
                </select>

                <select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}
                  className="px-3 py-1 rounded border border-[#ece7e3] text-[#5F473B] bg-white text-sm font-medium cursor-pointer">
                  <option value="All">Source</option>
                  <option value="Website">Website</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Social Media">Social Media</option>
                </select>

                <select value={areaFilter} onChange={(e) => setAreaFilter(e.target.value)}
                  className="px-3 py-1 rounded border border-[#ece7e3] text-[#5F473B] bg-white text-sm font-medium cursor-pointer">
                  <option value="All">Area of Interest</option>
                  <option value="Training">Training</option>
                  <option value="Services">Services</option>
                  <option value="Consulting">Consulting</option>
                  <option value="Partnership Program">Partnership Program</option>
                </select>

                <button onClick={handleClearFilters}
                  className="flex items-center gap-1 px-4 py-1 rounded border border-[#ece7e3] text-[#5F473B] bg-white text-sm font-medium hover:bg-[#f7f4f2]">
                  <Filter size={16} /> {/* ✅ lucide-react */}
                  Clear
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#ece7e3]">
                    {['REQ NO', 'NAME', 'EMAIL', 'PHONE', 'SOURCE', 'AREA OF INTEREST', 'MESSAGE', 'STATUS'].map((h, i) => (
                      <th key={h} className={`font-semibold py-3 px-3 text-[#6D6059] ${i === 7 ? 'text-right' : 'text-left'}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredInquiries.map((inq) => (
                    <tr key={inq.reqNo}
                      className="border-b border-[#f2edea] hover:bg-[#faf8f7] cursor-pointer transition-colors"
                      onClick={() => navigate(`/bde/inquiry-view/${inq.id || inq.reqNo}`)}>
                      <td className="py-3 px-3 text-[#2E2622]">{inq.reqNo}</td>
                      <td className="py-3 px-3 font-medium text-[#2E2622]">{inq.name}</td>
                      <td className="py-3 px-3 text-[#6D6059]">{inq.email}</td>
                      <td className="py-3 px-3 text-[#6D6059]">{inq.phone}</td>
                      <td className="py-3 px-3 text-[#6D6059]">{inq.source}</td>
                      <td className="py-3 px-3 text-[#6D6059]">{inq.area}</td>
                      <td className="py-3 px-3 text-[#6D6059]">{inq.message}</td>
                      <td className="py-3 px-3 font-semibold text-right">
                        <span className={
                          inq.status === 'New' ? 'text-[#2E2622]' :
                          inq.status === 'Open' || inq.status === 'In Progress' ? 'text-[#F4A646]' :
                          'text-[#6D6059]'
                        }>
                          {inq.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-6 text-sm">
              <span className="text-[#6D6059]">
                Showing 1 to {filteredInquiries.length} of {inquiries.length} entries
              </span>
              <div className="flex gap-2">
                <button className="px-3 py-1 rounded border border-[#ece7e3] bg-white text-[#6D6059] hover:bg-[#f7f4f2]" disabled>Prev</button>
                <button className="px-3 py-1 rounded bg-[#5F473B] text-white font-medium">1</button>
                <button className="px-3 py-1 rounded border border-[#ece7e3] bg-white text-[#6D6059] hover:bg-[#f7f4f2]" disabled>Next</button>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};

export default MyInquiry;
