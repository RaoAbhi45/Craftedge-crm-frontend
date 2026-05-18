import { useState } from 'react';
import { createLeadFromInquiry } from '../services/leadApi';
import { useNavigate, useParams } from 'react-router-dom';
import Sidebar from '../components/ui/layout/Sidebar';
import {
  HiOutlineMagnifyingGlass,
  HiOutlineChevronDown,
  HiOutlinePlus,
  HiOutlineXMark,
  HiOutlinePaperAirplane,
  HiOutlineDocumentDuplicate,
  HiOutlineInformationCircle,
} from 'react-icons/hi2';
import TopBar from '../components/ui/layout/TopBar';

const Input = ({
  label,
  name,
  value,
  onChange,
  placeholder = '',
  type = 'text',
  readOnly = false,
  className = '',
  error = '',
}) => (
  <div className={className}>
    {label && (
      <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-secondary)]">
        {label}
      </label>
    )}
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      readOnly={readOnly}
      className={`h-[40px] w-full rounded-md border px-3 text-[13px] text-[var(--text-primary)] outline-none transition placeholder:text-[#a99d96] ${
        error
          ? 'border-red-500 bg-red-50'
          : 'border-[var(--border-color)] bg-white focus:border-[var(--color-secondary)]'
      } ${readOnly ? 'cursor-default bg-[#fbf9f8]' : ''}`}
    />
    {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
  </div>
);

const Select = ({
  label,
  name,
  value,
  onChange,
  options = [],
  className = '',
  error = '',
}) => (
  <div className={className}>
    {label && (
      <label className="mb-1.5 block text-[12px] font-medium text-[var(--text-secondary)]">
        {label}
      </label>
    )}
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        className={`h-[40px] w-full appearance-none rounded-md border px-3 pr-10 text-[13px] text-[var(--text-primary)] outline-none transition ${
          error
            ? 'border-red-500 bg-red-50'
            : 'border-[var(--border-color)] bg-white focus:border-[var(--color-secondary)]'
        }`}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <HiOutlineChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[16px] text-[var(--text-secondary)]" />
    </div>
    {error && <p className="mt-1 text-[11px] text-red-500">{error}</p>}
  </div>
);

const Card = ({ title, rightContent, children }) => (
  <div className="rounded-xl border border-[#e8e1dc] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
    <div className="flex items-center justify-between gap-3 border-b border-[#efe8e3] px-5 py-4">
      <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">{title}</h3>
      {rightContent}
    </div>
    <div className="p-5">{children}</div>
  </div>
);

const CreateLead = () => {
  const navigate = useNavigate();
  const { reqNo } = useParams();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState('inquiry');
  const [searchValue, setSearchValue] = useState('');

  const handleSearchChange = (e) => {
    setSearchValue(e.target.value);
    // Add any search filtering logic here
  };

  const [formData, setFormData] = useState({
    reqNo: reqNo || '',
    lastName: '',
    firstName: '',
    email: '',
    phone: '',
    status: 'Active',
    areaOfInterest: 'Software Solutions',
    stage: 'Prospecting',
    category: 'Enterprise',
    subCategory: 'CRM Implementation',

    organizationName: '',
    type: 'Private',
    address: '',
    url: '',
    areaOfBusiness: '',

    pocName: '',
    pocDesignation: '',
    pocEmail: '',
    pocPhone: '',

    cin: '',
    panTan: '',
    gst: '',

    signName: '',
    signDesignation: '',
    signPhone: '',
    signEmail: '',

    organizationRating: 'Tier A (Enterprise)',
    competitor: false,
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const validateForm = () => {
    const newErrors = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\+?[0-9\s\-()]{7,20}$/;
    const urlRegex =
      /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/.*)?$/;
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i;
    const gstRegex =
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/i;

    // Lead / Inquiry Details
    if (!formData.firstName.trim()) newErrors.firstName = 'First name is required';
    if (!formData.lastName.trim()) newErrors.lastName = 'Last name is required';

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Enter a valid email address';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!phoneRegex.test(formData.phone.trim())) {
      newErrors.phone = 'Enter a valid phone number';
    }

    // Client Organization Details
    if (!formData.organizationName.trim()) {
      newErrors.organizationName = 'Organization name is required';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (formData.url.trim() && !urlRegex.test(formData.url.trim())) {
      newErrors.url = 'Enter a valid URL';
    }

    if (!formData.areaOfBusiness.trim()) {
      newErrors.areaOfBusiness = 'Area of business is required';
    }

    // POC
    if (!formData.pocName.trim()) newErrors.pocName = 'POC name is required';
    if (!formData.pocDesignation.trim()) newErrors.pocDesignation = 'Designation is required';

    if (!formData.pocEmail.trim()) {
      newErrors.pocEmail = 'POC email is required';
    } else if (!emailRegex.test(formData.pocEmail.trim())) {
      newErrors.pocEmail = 'Enter a valid email address';
    }

    if (!formData.pocPhone.trim()) {
      newErrors.pocPhone = 'POC phone is required';
    } else if (!phoneRegex.test(formData.pocPhone.trim())) {
      newErrors.pocPhone = 'Enter a valid phone number';
    }

    // Compliance
    if (formData.panTan.trim() && !panRegex.test(formData.panTan.trim())) {
      newErrors.panTan = 'Enter a valid PAN';
    }

    if (formData.gst.trim() && !gstRegex.test(formData.gst.trim())) {
      newErrors.gst = 'Enter a valid GST number';
    }

    // Authorized Signatory
    if (formData.signEmail.trim() && !emailRegex.test(formData.signEmail.trim())) {
      newErrors.signEmail = 'Enter a valid email address';
    }

    if (formData.signPhone.trim() && !phoneRegex.test(formData.signPhone.trim())) {
      newErrors.signPhone = 'Enter a valid phone number';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };


  const handleSubmitForReview = async () => {
    if (!validateForm()) return;
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const response = await createLeadFromInquiry(formData);
      if (response.status === 'SUCCESS') {
        setSuccess('Lead created successfully!');
        // Optionally redirect or reset form
      } else {
        setError(response.message || 'Failed to create lead');
      }
    } catch (err) {
      setError(err.message || 'Failed to create lead');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = () => {
    if (!validateForm()) return;
    console.log('Save draft', formData);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    let newValue = type === 'checkbox' ? checked : value;

    if (['phone', 'pocPhone', 'signPhone'].includes(name)) {
      newValue = newValue.replace(/[^0-9+\-()\s]/g, '');
    }

    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: '',
    }));
  };

  return (
    <div className="flex min-h-screen bg-[var(--color-light-brown)] text-[var(--text-primary)]">
      <div className="sticky top-0 hidden h-screen lg:block">
        <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          showBreadcrumb={true}
          breadcrumbItems={[
            { label: 'CRM' },
            { label: 'Inquiry Queue', onClick: () => navigate('/inquiry-queue') },
            { label: formData.reqNo || reqNo || 'New Lead' },
            { label: 'Lead Created', active: true },
          ]}
          showSearch={true}
          searchPosition="right"
          searchPlaceholder="Search leads, orgs..."
          searchWidth="w-full sm:w-[260px]"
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
              <p className="text-gray-600 text-sm">Creating lead...</p>
            </div>
          </div>
        )}
        {/* Error State */}
        {error && !loading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
              <p className="text-red-700 font-medium mb-2">Failed to create lead</p>
              <p className="text-red-600 text-sm mb-4">{error}</p>
              <button
                onClick={() => setError(null)}
                className="px-4 py-2 bg-red-600 text-white rounded text-sm hover:bg-red-700"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
        {/* Success State */}
        {success && !loading && (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center bg-green-50 border border-green-200 rounded-lg p-6 max-w-md">
              <p className="text-green-700 font-medium mb-2">{success}</p>
              <button
                onClick={() => setSuccess(null)}
                className="px-4 py-2 bg-green-600 text-white rounded text-sm hover:bg-green-700"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
        {/* Main Content */}
        {!loading && !error && !success && (
        <div className="flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h1 className="text-[30px] font-semibold leading-tight text-[var(--text-primary)]">
                Create New Lead
              </h1>
              <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                Review and confirm details from inquiry to establish a formal lead record.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-[28px] items-center rounded-md border border-[#f1d78d] bg-[#fff3bf] px-3 text-[11px] font-medium text-[#b8860b]">
                • New Lead
              </span>
              <span className="inline-flex h-[28px] items-center rounded-md border border-[#dfd6d0] bg-white px-3 text-[11px] text-[var(--text-secondary)]">
                Source: Web Form
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_290px]">
            <div className="space-y-6">
              <Card title="Lead / Inquiry Details">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <Input
                    label="Req_No"
                    name="reqNo"
                    value={formData.reqNo}
                    onChange={handleChange}
                    readOnly
                  />
                  <Input
                    label="Last Name"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    placeholder="Last Name"
                    error={errors.lastName}
                  />
                  <Input
                    label="First Name"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    placeholder="First Name"
                    error={errors.firstName}
                  />

                  <Input
                    label="Email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Email"
                    className="md:col-span-1 xl:col-span-2"
                    error={errors.email}
                  />

                  <Input
                    label="Phone No"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Phone No"
                    error={errors.phone}
                  />

                  <Select
                    label="Status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    options={['Active', 'Inactive', 'Pending']}
                  />
                  <Select
                    label="Area_Of_Int(Category)"
                    name="areaOfInterest"
                    value={formData.areaOfInterest}
                    onChange={handleChange}
                    options={[
                      'Software Solutions',
                      'Cloud Services',
                      'Consulting',
                      'Digital Transformation',
                    ]}
                  />
                  <Select
                    label="Stage"
                    name="stage"
                    value={formData.stage}
                    onChange={handleChange}
                    options={['Prospecting', 'Qualified', 'Proposal', 'Negotiation']}
                  />

                  <Select
                    label="Category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    options={['Enterprise', 'SME', 'Startup']}
                  />
                  <Select
                    label="Sub-Category"
                    name="subCategory"
                    value={formData.subCategory}
                    onChange={handleChange}
                    options={[
                      'CRM Implementation',
                      'ERP Implementation',
                      'Software Consulting',
                      'Cloud Migration',
                    ]}
                    className="md:col-span-2"
                  />
                </div>
              </Card>

              <Card
                title="Client Organization Details"
                rightContent={
                  <button className="inline-flex items-center gap-2 text-[12px] font-medium text-[var(--text-secondary)] hover:text-[var(--color-secondary)]">
                    <HiOutlineMagnifyingGlass className="text-[14px]" />
                    Search Existing Org
                  </button>
                }
              >
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <Input
                    label="Organization Name"
                    name="organizationName"
                    value={formData.organizationName}
                    onChange={handleChange}
                    placeholder="Organization Name"
                    className="md:col-span-2"
                    error={errors.organizationName}
                  />
                  <Select
                    label="Type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    options={['Private', 'Public', 'Partnership', 'Government']}
                  />

                  <Input
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Address"
                    className="md:col-span-2 xl:col-span-3"
                    error={errors.address}
                  />

                  <Input
                    label="URL"
                    name="url"
                    value={formData.url}
                    onChange={handleChange}
                    placeholder="URL"
                    error={errors.url}
                  />
                  <Input
                    label="Area of Business"
                    name="areaOfBusiness"
                    value={formData.areaOfBusiness}
                    onChange={handleChange}
                    placeholder="Area of Business"
                    error={errors.areaOfBusiness}
                    className="md:col-span-1 xl:col-span-2"
                  />
                </div>

                <div className="mt-6">
                  <h4 className="mb-3 text-[13px] font-semibold text-[var(--text-primary)]">
                    Point of Contact (POC)
                  </h4>
                  <div className="rounded-lg bg-[#faf7f5] p-3">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <Input
                        label="POC Name"
                        name="pocName"
                        value={formData.pocName}
                        onChange={handleChange}
                        placeholder="POC Name"
                        error={errors.pocName}
                      />
                      <Input
                        label="Designation"
                        name="pocDesignation"
                        value={formData.pocDesignation}
                        onChange={handleChange}
                        placeholder="Designation"
                        error={errors.pocDesignation}
                      />
                      <Input
                        label="Email"
                        name="pocEmail"
                        value={formData.pocEmail}
                        onChange={handleChange}
                        placeholder="Email"
                        error={errors.pocEmail}
                      />
                      <Input
                        label="Phone No"
                        name="pocPhone"
                        value={formData.pocPhone}
                        onChange={handleChange}
                        placeholder="Phone No"
                        error={errors.pocPhone}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <h4 className="mb-3 text-[13px] font-semibold text-[var(--text-primary)]">
                    Compliance Details
                  </h4>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    <Input label="CIN" name="cin" value={formData.cin} onChange={handleChange} placeholder="Enter CIN" error={errors.cin} />
                    <Input label="PAN/TAN" name="panTan" value={formData.panTan} onChange={handleChange} placeholder="Enter PAN/TAN" error={errors.panTan} />
                    <Input label="GST" name="gst" value={formData.gst} onChange={handleChange} placeholder="Enter GST" error={errors.gst} />
                  </div>
                </div>

                <div className="mt-6">
                  <h4 className="mb-3 text-[13px] font-semibold text-[var(--text-primary)]">
                    Authorized Signatory
                  </h4>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Input
                      label="Authorized Sign Name"
                      name="signName"
                      value={formData.signName}
                      onChange={handleChange}
                      placeholder="Name"
                    />
                    <Input
                      label="Designation"
                      name="signDesignation"
                      value={formData.signDesignation}
                      onChange={handleChange}
                      placeholder="Title"
                    />
                    <Input
                      label="Phone"
                      name="signPhone"
                      value={formData.signPhone}
                      onChange={handleChange}
                      placeholder="Phone"
                    />
                    <Input
                      label="Email"
                      name="signEmail"
                      value={formData.signEmail}
                      onChange={handleChange}
                      placeholder="Email"
                    />
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1.5 flex items-center gap-1 text-[12px] font-medium text-[var(--text-secondary)]">
                      Organization Rating
                      <HiOutlineInformationCircle className="text-[13px]" />
                    </label>
                    <div className="max-w-[270px]">
                      <Select
                        name="organizationRating"
                        value={formData.organizationRating}
                        onChange={handleChange}
                        options={[
                          'Tier A (Enterprise)',
                          'Tier B (Mid-Market)',
                          'Tier C (Startup)',
                        ]}
                      />
                    </div>
                  </div>

                  <div className="flex items-end">
                    <label className="flex items-center gap-2 text-[13px] text-[var(--text-primary)]">
                      <input
                        type="checkbox"
                        name="competitor"
                        checked={formData.competitor}
                        onChange={handleChange}
                        className="h-4 w-4 rounded border border-[var(--border-color)] accent-[var(--color-secondary)]"
                      />
                      Competitor to CW (Y/N)
                    </label>
                  </div>
                </div>
              </Card>
            </div>

            <div className="h-fit xl:sticky xl:top-5">
              <div className="rounded-xl border border-[#e8e1dc] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
                <div className="border-b border-[#efe8e3] px-5 py-4">
                  <h3 className="text-[15px] font-semibold text-[var(--text-primary)]">
                    Lead Actions
                  </h3>
                </div>

                <div className="space-y-4 p-5">
                  <button
                    onClick={handleSubmitForReview}
                    className="flex h-[42px] w-full items-center justify-center gap-2 rounded-md bg-[var(--color-secondary)] px-4 text-[13px] font-semibold text-white transition hover:opacity-95"
                  >
                    <HiOutlinePaperAirplane className="text-[15px]" />
                    Submit for Review
                  </button>

                  <button
                    onClick={handleSaveDraft}
                    className="flex h-[42px] w-full items-center justify-center gap-2 rounded-md border border-[#d9d1cb] bg-white px-4 text-[13px] font-medium text-[var(--text-primary)] transition hover:bg-[#faf7f5]"
                  >
                    <HiOutlineDocumentDuplicate className="text-[15px]" />
                    Save Draft
                  </button>

                  <div className="border-t border-[#efe8e3] pt-4">
                    <button className="flex items-center gap-2 text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--color-secondary)]">
                      <HiOutlinePlus className="text-[15px]" />
                      Add Note
                    </button>
                  </div>

                  <button className="flex items-center gap-2 text-[13px] font-medium text-red-500 hover:text-red-600">
                    <HiOutlineXMark className="text-[15px]" />
                    Cancel Creation
                  </button>

                  <div className="rounded-lg bg-[#f8f4f2] p-4">
                    <p className="mb-1 text-[11px] text-[#9a8d86]">Created By</p>
                    <div className="mb-3 flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-pink-400 via-purple-400 to-blue-500 text-[10px] font-semibold text-white">
                        A
                      </div>
                      <span className="text-[13px] font-medium text-[var(--text-primary)]">
                        Alex Mercer
                      </span>
                    </div>

                    <p className="mb-1 text-[11px] text-[#9a8d86]">Date</p>
                    <p className="text-[13px] text-[var(--text-primary)]">Oct 24, 2024</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-3 xl:hidden">
            <button className="flex h-[42px] items-center justify-center gap-2 rounded-md bg-[var(--color-secondary)] px-4 text-[13px] font-semibold text-white">
              <HiOutlinePaperAirplane className="text-[15px]" />
              Submit for Review
            </button>
            <button className="flex h-[42px] items-center justify-center gap-2 rounded-md border border-[#d9d1cb] bg-white px-4 text-[13px] font-medium text-[var(--text-primary)]">
              <HiOutlineDocumentDuplicate className="text-[15px]" />
              Save Draft
            </button>
          </div>
        </div>
        )}
      </div>
    </div>
  );
};

export default CreateLead;
