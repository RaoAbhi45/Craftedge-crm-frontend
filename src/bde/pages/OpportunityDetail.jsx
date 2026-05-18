import { useRef, useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import Sidebar from '../components/ui/layout/Sidebar';
import TopBar from '../components/ui/layout/TopBar';
import {
  HiOutlineChevronDown,
  HiOutlinePaperClip,
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineXMark,
} from 'react-icons/hi2';
import {
  getOpportunityDetail,
  opportunityLabelToStage,
  opportunityLabelToType,
  opportunityStageToLabel,
  opportunityTypeToLabel,
  updateOpportunity,
} from '../services/opportunityApi';
import { updateLeadDetails } from '../services/leadApi';

/* ── helpers ── */
const isFallbackId = (id) => String(id || '').startsWith('lead-');

const toNum = (v) => Number(String(v || 0).replace(/[^\d.-]/g, '')) || 0;

const fmtCurrency = (v) =>
  `₹ ${toNum(v).toLocaleString('en-IN')}`;

const stages = ['Stage 1', 'Stage 2', 'Stage 3', 'Won', 'Lost'];

const stageFromLabel = (label) => stages.indexOf(label);

const emptyForm = {
  salesOpportunityNo: '',
  opportunityOwner: '',
  opportunityType: 'New',
  opportunityTeamId: '',
  opportunityIndustry: '',
  oppTeamMemberNames: '',
  opportunityCreatedBy: '',
  opportunityCreatedDate: '',
  linkedLeadId: '',
  clientOrganizationId: '',
  organizationName: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  scope: '',
  businessVertical: '',
  geography: '',
  governmentFYI: '',
  anyScopeToBeOutsourced: '',
  reasonForOutsourcing: '',
  thirdPartyVendorDetails: '',
  contractDurationMonths: '',
  contractStartDate: '',
  contractType: '',
  numberOfResources: '',
  unitCostPrice: '',
  unitCostDiscount: '',
  craftedgeServicesCost: '',
  thirdPartyInfraCost: '',
  thirdPartyServicesCost: '',
  miscellaneousCost: '',
  opportunityClosureDate: '',
  winningProbability: 0,
  opportunityStage: 'Stage 1',
  updateStageStatus: 'Open',
  category: '',
  subCategory: '',
  stage: 'Stage 1',
};

const categoryOptions = ['Training', 'Partnership Program', 'Services', 'Consulting'];

const subCategoryOptionsMap = {
  Services: ['Product Sales', 'IT', 'Digital Marketing', 'Turnkey Project'],
  'Partnership Program': ['Franchise', 'Partnership'],
  Training: ['Walk-in / Direct', 'College', 'University', 'Institution', 'Organization'],
  Consulting: ['Internship', 'Placement'],
};

const stageOptions = ['Stage 1', 'Stage 2', 'Stage 3', 'Won', 'Lost'];

const OPP_STAGE_TO_LEAD_STATUS = {
  'Stage 1': 'LEAD_QUALIFIED',
  'Stage 2': 'COMMIT',
  'Stage 3': 'COMMIT',
  'Won': 'WON',
  'Lost': 'LOST',
};

const LEAD_STATUS_TO_OPP_STAGE = {
  'LEAD_QUALIFIED': 'Stage 1', 'Lead Qualified': 'Stage 1',
  'AT_RISK': 'Stage 1',        'At Risk': 'Stage 1',
  'COMMIT': 'Stage 2',         'Commit': 'Stage 2',
  'WON': 'Won',                'Won': 'Won',
  'LOST': 'Lost',              'Lost': 'Lost',
};

/* ─────────────────────────────────────────────────────── */
const OpportunityDetail = () => {
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const { oppId } = useParams();
  const location = useLocation();
  const seedOpp = location.state?.opportunity || null;

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeMenu] = useState('my-opportunities');
  const [activeTab, setActiveTab] = useState('Lead & Organization');
  const [isEditing, setIsEditing] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [formData, setFormData] = useState(emptyForm);
  const [savedData, setSavedData] = useState(emptyForm);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [activity, setActivity] = useState([]);
  const [attachments, setAttachments] = useState([]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const addActivity = (text) =>
    setActivity((prev) => [{ text, time: new Date().toLocaleString() }, ...prev]);

  /* ── fetch ── */
  useEffect(() => {
    if (!oppId || isFallbackId(oppId)) {
      setLoading(false);
      if (isFallbackId(oppId) && seedOpp) {
        const oppStage = LEAD_STATUS_TO_OPP_STAGE[seedOpp.opportunityStage] || 'Stage 1';
        const mapped = {
          ...emptyForm,
          salesOpportunityNo: seedOpp.salesOpportunityNo || oppId,
          linkedLeadId: String(seedOpp.linkedLeadId || ''),
          organizationName: seedOpp.organizationName || '',
          clientOrganizationId: seedOpp.organizationName || '',
          opportunityType: seedOpp.opportunityType || 'New',
          businessVertical: seedOpp.businessVertical || '',
          craftedgeServicesCost: String(seedOpp.totalContractValue || 0),
          winningProbability: seedOpp.winningProbability || 70,
          opportunityClosureDate: seedOpp.closureDate || '',
          opportunityStage: oppStage,
          stage: oppStage,
        };
        setFormData(mapped);
        setSavedData(mapped);
        setCurrentStageIndex(stageFromLabel(oppStage) >= 0 ? stageFromLabel(oppStage) : 0);
      }
      return;
    }

    const fetch = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await getOpportunityDetail(oppId);
        const opp = response.opportunity || response;

        const mapped = {
          ...emptyForm,
          salesOpportunityNo: opp.oppNo || opp.id || oppId,
          linkedLeadId: opp.leadId || '',
          clientOrganizationId: opp.orgId || '',
          organizationName: opp.orgId || '',
          businessVertical: opp.businessVert || '',
          opportunityType: opportunityTypeToLabel(opp.oppType) || 'New',
          opportunityOwner: opp.ownerUserId || '',
          opportunityStage: opportunityStageToLabel(opp.stage) || 'Stage 1',
          stage: opportunityStageToLabel(opp.stage) || 'Stage 1',
          unitCostPrice: String(opp.monthlyValue ?? ''),
          contractDurationMonths: String(opp.durationMonths ?? ''),
          unitCostDiscount: String(opp.discount ?? ''),
          craftedgeServicesCost: String(opp.tcv ?? ''),
          winningProbability: opp.winProbability ?? 0,
          opportunityClosureDate: opp.closureDate || '',
          opportunityCreatedDate: opp.createdAt
            ? new Date(opp.createdAt).toLocaleDateString('en-IN')
            : '',
          opportunityCreatedBy: opp.createdBy || '',
        };

        setFormData(mapped);
        setSavedData(mapped);
        setCurrentStageIndex(stageFromLabel(mapped.opportunityStage) >= 0 ? stageFromLabel(mapped.opportunityStage) : 0);
        addActivity('Opportunity loaded');
      } catch (err) {
        setError(err.message || 'Failed to load opportunity');
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, [oppId]);

  /* ── computed TCV ── */
  const tcv =
    toNum(formData.craftedgeServicesCost) +
    toNum(formData.thirdPartyInfraCost) +
    toNum(formData.thirdPartyServicesCost) +
    toNum(formData.miscellaneousCost);

  /* ── handlers ── */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'opportunityStage' || name === 'stage') {
      const idx = stageOptions.indexOf(value);
      if (idx >= 0) setCurrentStageIndex(idx);
    }
  };

  const handleStageChange = useCallback(
    async (index, label) => {
      if (!isEditing) return;

      const prevIndex = currentStageIndex;
      const prevStage = formData.opportunityStage;

      // Optimistic UI update
      setCurrentStageIndex(index);
      setFormData((prev) => ({ ...prev, opportunityStage: label, stage: label }));

      try {
        if (isFallbackId(oppId)) {
          const leadId = oppId.replace('lead-', '');
          const leadStatus = OPP_STAGE_TO_LEAD_STATUS[label];
          await updateLeadDetails(leadId, { leadStatus });
        } else {
          await updateOpportunity(oppId, { stage: opportunityLabelToStage(label) });
        }
        addActivity(`Stage changed to ${label}`);
        showToast(`Stage updated to ${label}`);
      } catch (err) {
        // Revert on failure — don't keep local update
        setCurrentStageIndex(prevIndex);
        setFormData((prev) => ({ ...prev, opportunityStage: prevStage, stage: prevStage }));
        showToast(err.message || 'Failed to update stage');
      }
    },
    [isEditing, oppId, currentStageIndex, formData.opportunityStage]
  );

  const handleSave = async () => {
    if (!formData.organizationName?.trim() && !formData.clientOrganizationId?.trim()) {
      showToast('Organization is required');
      return;
    }

    if (isFallbackId(oppId)) {
      const leadId = oppId.replace('lead-', '');
      const leadStatus = OPP_STAGE_TO_LEAD_STATUS[formData.opportunityStage];
      try {
        setSaving(true);
        if (leadId && leadStatus) {
          await updateLeadDetails(leadId, { leadStatus });
        }
        setSavedData(formData);
        setIsEditing(false);
        addActivity('Changes saved');
        showToast('Saved successfully');
      } catch (err) {
        showToast(err.message || 'Failed to save — please try again');
      } finally {
        setSaving(false);
      }
      return;
    }

    try {
      setSaving(true);
      const updated = await updateOpportunity(oppId, {
        businessVert: formData.businessVertical || undefined,
        oppType: opportunityLabelToType(formData.opportunityType),
        stage: opportunityLabelToStage(formData.opportunityStage),
        monthlyValue: toNum(formData.unitCostPrice),
        durationMonths: toNum(formData.contractDurationMonths) || 1,
        discount: toNum(formData.unitCostDiscount),
        winProbability: Number(formData.winningProbability),
        closureDate: formData.opportunityClosureDate || undefined,
      });

      const merged = {
        ...formData,
        salesOpportunityNo: updated.oppNo || formData.salesOpportunityNo,
        businessVertical: updated.businessVert || formData.businessVertical,
        opportunityType: opportunityTypeToLabel(updated.oppType) || formData.opportunityType,
        opportunityStage: opportunityStageToLabel(updated.stage) || formData.opportunityStage,
        stage: opportunityStageToLabel(updated.stage) || formData.stage,
        unitCostPrice: String(updated.monthlyValue ?? formData.unitCostPrice),
        contractDurationMonths: String(updated.durationMonths ?? formData.contractDurationMonths),
        unitCostDiscount: String(updated.discount ?? formData.unitCostDiscount),
        craftedgeServicesCost: String(updated.tcv ?? formData.craftedgeServicesCost),
      };

      setFormData(merged);
      setSavedData(merged);
      setIsEditing(false);
      addActivity('Opportunity updated');
      showToast('Saved successfully');
    } catch (err) {
      showToast(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    setFormData(savedData);
    setCurrentStageIndex(stageFromLabel(savedData.opportunityStage) >= 0 ? stageFromLabel(savedData.opportunityStage) : 0);
    setIsEditing(false);
    addActivity('Changes discarded');
    showToast('Changes discarded');
  };

  const handleAttachmentUpload = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const now = new Date().toLocaleString();
    const newFiles = files.map((file, i) => ({
      id: Date.now() + i,
      name: file.name,
      size: `${(file.size / 1024).toFixed(1)} KB`,
      type: file.type || 'Unknown',
      uploadedBy: 'You',
      uploadedAt: now,
      fileObject: file,
    }));
    setAttachments((prev) => [...newFiles, ...prev]);
    addActivity(`Uploaded ${files.length} attachment(s)`);
    showToast('Attachment uploaded');
    e.target.value = '';
  };

  const handleQuickLog = (label) => {
    if (label === 'Upload Attachment') { fileInputRef.current?.click(); return; }
    addActivity(label);
    showToast(`${label} logged`);
  };

  /* ── sub-components ── */
  const Input = ({ label, name, value = '', onChange, placeholder = '', type = 'text', className = '', readOnly: forceReadOnly = false }) => {
    const ro = forceReadOnly || !isEditing;
    return (
      <div className={className}>
        <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.04em] text-[#8a7d76]">{label}</label>
        <input
          type={type}
          name={name}
          value={value}
          onChange={ro ? undefined : onChange || handleChange}
          placeholder={placeholder}
          readOnly={ro}
          className={`h-[40px] w-full rounded-md border border-[#e3ddda] px-3 text-[13px] text-[#2E2622] outline-none focus:border-[#5F473B] ${ro ? 'cursor-default bg-[#f3f1ef] text-[#6D6059]' : 'bg-white'}`}
        />
      </div>
    );
  };

  const Select = ({ label, name, value = '', options = [], className = '' }) => {
    const disabled = !isEditing;
    return (
      <div className={className}>
        <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.04em] text-[#8a7d76]">{label}</label>
        <div className="relative">
          <select
            name={name}
            value={value}
            onChange={disabled ? undefined : handleChange}
            disabled={disabled}
            className={`h-[40px] w-full appearance-none rounded-md border border-[#e3ddda] px-3 pr-9 text-[13px] text-[#2E2622] outline-none focus:border-[#5F473B] ${disabled ? 'cursor-not-allowed bg-[#f3f1ef] text-[#6D6059]' : 'bg-white'}`}
          >
            <option value="">Select</option>
            {options.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
          <HiOutlineChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[15px] text-[#8a7d76]" />
        </div>
      </div>
    );
  };

  const Card = ({ title, children }) => (
    <div className="rounded-xl border border-[#e4dfdb] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="border-b border-[#eee8e4] px-4 py-3">
        <h3 className="text-[13px] font-semibold text-[#2E2622]">{title}</h3>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );

  /* ── right panel ── */
  const renderRightActions = () => (
    <div className="h-fit xl:sticky xl:top-4 space-y-4">
      {/* Summary */}
      <div className="rounded-xl border border-[#e4dfdb] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)] p-4">
        <h3 className="text-[13px] font-semibold text-[#2E2622] mb-3">Opportunity Summary</h3>
        <div className="rounded-md border border-[#e4dfdb] bg-[#fafafa] p-3 mb-3">
          <div className="flex justify-between items-center">
            <p className="text-[12px] font-semibold text-[#2E2622]">{formData.salesOpportunityNo || oppId}</p>
            <span className="text-[10px] bg-[#eef2ff] px-2 py-0.5 rounded-full text-[#2563eb]">{formData.opportunityStage}</span>
          </div>
          <p className="text-[11px] text-[#7d7069] mt-1">{formData.organizationName || '—'}</p>
        </div>
        <div className="space-y-2 text-[12px] text-[#4D403A]">
          <div className="flex justify-between"><span>Owner</span><span className="font-medium">{formData.opportunityOwner || '—'}</span></div>
          <div className="flex justify-between"><span>TCV</span><span className="font-medium">{fmtCurrency(tcv || formData.craftedgeServicesCost)}</span></div>
          <div className="flex justify-between"><span>Win %</span><span className="font-medium">{formData.winningProbability}%</span></div>
          <div className="flex justify-between"><span>Type</span><span className="font-medium">{formData.opportunityType || '—'}</span></div>
        </div>
      </div>

      {/* Actions */}
      <div className="rounded-xl border border-[#e4dfdb] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
        <div className="border-b border-[#eee8e4] px-4 py-3">
          <h3 className="text-[13px] font-semibold text-[#2E2622]">Opportunity Actions</h3>
        </div>
        <div className="space-y-4 p-4">
          {/* Stage buttons */}
          <div>
            <label className="mb-2 block text-[11px] font-medium text-[#8a7d76]">Update Stage</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Stage 1', idx: 0, variant: 'default' },
                { label: 'Stage 2', idx: 1, variant: 'outline-blue' },
                { label: 'Stage 3', idx: 2, variant: 'outline-blue' },
                { label: 'Won', idx: 3, variant: 'green' },
                { label: 'Lost', idx: 4, variant: 'outline-red' },
              ].map(({ label, idx, variant }) => {
                const isActive = currentStageIndex === idx;
                const base = 'flex h-[34px] w-full items-center justify-center rounded-md px-3 text-[12px] font-medium transition border';
                const style =
                  isActive ? 'bg-[#5F473B] text-white border-[#5F473B]' :
                  variant === 'green' ? 'border-[#16a34a] text-[#16a34a] bg-white hover:bg-green-50' :
                  variant === 'outline-red' ? 'border-[#ef4444] text-[#ef4444] bg-white hover:bg-red-50' :
                  variant === 'outline-blue' ? 'border-[#2563eb] text-[#2563eb] bg-white hover:bg-blue-50' :
                  'border-[#e4dfdb] text-[#2E2622] bg-white hover:bg-[#faf7f5]';
                return (
                  <button
                    key={label}
                    onClick={() => handleStageChange(idx, label)}
                    disabled={!isEditing}
                    className={`${base} ${style} ${!isEditing ? 'opacity-40 cursor-not-allowed' : ''} ${label === 'Stage 1' || label === 'Won' || label === 'Lost' ? 'col-span-1' : ''}`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quick Logs */}
          <div>
            <label className="mb-2 block text-[11px] font-medium text-[#8a7d76]">Quick Logs</label>
            <div className="space-y-2">
              {['Add Note', 'Log Call', 'Log WhatsApp', 'Log Email', 'Upload Attachment'].map((item) => (
                <button
                  key={item}
                  onClick={() => handleQuickLog(item)}
                  className="flex h-[34px] w-full items-center justify-between rounded-md border border-[#e4dfdb] bg-white px-3 text-[12px] text-[#2E2622] hover:bg-[#faf7f5]"
                >
                  <span>{item}</span>
                  {item === 'Upload Attachment'
                    ? <HiOutlinePaperClip className="text-[14px] text-[#8a7d76]" />
                    : <HiOutlinePlus className="text-[14px] text-[#8a7d76]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Save / Edit / Discard */}
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex h-[38px] w-full items-center justify-center gap-2 rounded-md bg-[#6f5444] text-[12px] font-medium text-white hover:bg-[#5d4436] disabled:opacity-60"
              >
                <HiOutlinePencilSquare className="text-[14px]" />
                {saving ? 'Saving…' : 'Save Changes'}
              </button>
              <button
                onClick={handleDiscard}
                className="flex w-full items-center justify-center gap-2 text-center text-[12px] text-[#7d7069] hover:text-[#2E2622]"
              >
                <HiOutlineXMark className="text-[14px]" />
                Discard
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex h-[38px] w-full items-center justify-center gap-2 rounded-md bg-[#6f5444] text-[12px] font-medium text-white hover:bg-[#5d4436]"
            >
              <HiOutlinePencilSquare className="text-[14px]" />
              Edit Opportunity
            </button>
          )}
        </div>
      </div>
    </div>
  );

  /* ── render ── */
  return (
    <div className="flex min-h-screen bg-[#f7f4f2]">
      {toast && (
        <div className="fixed right-4 top-4 z-50 rounded-md bg-[#2E2622] px-4 py-2 text-sm text-white shadow-lg animate-fade-in">
          {toast}
        </div>
      )}

      <input ref={fileInputRef} type="file" multiple className="hidden" onChange={handleAttachmentUpload} />

      <div className="sticky top-0 hidden h-screen lg:block">
        <Sidebar
          isOpen={sidebarOpen}
          toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          activeMenu={activeMenu}
          setActiveMenu={() => {}}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          showBreadcrumb={true}
          breadcrumbItems={[
            { label: 'CRM' },
            { label: 'My Opportunities', onClick: () => navigate('/bde/my-opportunities') },
            { label: 'Opportunity Details', active: true },
          ]}
          showSearch={true}
          searchPosition="right"
          searchPlaceholder="Search opportunities..."
          searchWidth="w-full sm:w-[260px]"
          searchValue={searchValue}
          onSearchChange={(e) => setSearchValue(e.target.value)}
          showNotification={true}
          showProfile={true}
          showProfileArrow={true}
          showLeadActions={true}
          onMenuToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        <div className="flex-1 px-4 py-4 sm:px-6 lg:px-8">
          {/* Banners */}
          {loading && (
            <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm text-blue-800">
              Loading opportunity…
            </div>
          )}
          {error && (
            <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              {error}
            </div>
          )}

          {/* Page Header */}
          <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-[24px] sm:text-[28px] font-semibold leading-tight text-[#2E2622]">
                {formData.salesOpportunityNo || oppId || 'Opportunity Detail'}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-[14px] text-[#2E2622]">
                {formData.organizationName && <span>{formData.organizationName}</span>}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#e9f0ff] px-2 py-0.5 text-[10px] font-medium text-[#2563eb]">
                  {formData.opportunityStage || 'Stage 1'}
                </span>
                {formData.businessVertical && (
                  <span className="rounded-full bg-[#eef2ff] px-2 py-0.5 text-[10px] font-medium text-[#4f46e5]">
                    {formData.businessVertical}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {formData.opportunityOwner && (
                <span className="text-[12px] text-[#7b6e67]">
                  Owner: <span className="font-medium text-[#2E2622]">{formData.opportunityOwner}</span>
                </span>
              )}
              {isEditing ? (
                <>
                  <button onClick={handleDiscard} className="rounded-md border border-red-200 bg-white px-4 py-2 text-[12px] font-medium text-red-600 hover:bg-red-50">
                    Discard
                  </button>
                  <button onClick={handleSave} disabled={saving} className="rounded-md bg-[#6f5444] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#5d4436] disabled:opacity-60">
                    {saving ? 'Saving…' : 'Save Changes'}
                  </button>
                </>
              ) : (
                <button onClick={() => setIsEditing(true)} className="rounded-md bg-[#6f5444] px-4 py-2 text-[12px] font-medium text-white hover:bg-[#5d4436]">
                  Edit
                </button>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-4 overflow-x-auto border-b border-[#e6dfda]">
            <div className="flex min-w-max items-center gap-6">
              {['Lead & Organization', 'Opportunity & Commercial', 'Activity Timeline', 'Attachments'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`relative whitespace-nowrap pb-3 text-[12px] font-medium ${
                    activeTab === tab ? 'text-[#2563eb]' : 'text-[#6D6059] hover:text-[#2E2622]'
                  }`}
                >
                  {tab}
                  {activeTab === tab && <span className="absolute bottom-0 left-0 h-[2px] w-full bg-[#2563eb]" />}
                </button>
              ))}
            </div>
          </div>

          {/* ── Lead & Organization ── */}
          {activeTab === 'Lead & Organization' && (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_250px]">
              <div className="space-y-4">
                <Card title="Lead / Inquiry Details">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Input label="Linked Lead ID" name="linkedLeadId" value={formData.linkedLeadId} readOnly />
                    <Input label="Sales Owner" name="opportunityOwner" value={formData.opportunityOwner} />
                    <Input label="First Name" name="firstName" value={formData.firstName} />
                    <Input label="Last Name" name="lastName" value={formData.lastName} />
                    <Input label="Email" name="email" value={formData.email} />
                    <Input label="Phone No" name="phone" value={formData.phone} />
                    <Select label="Stage" name="stage" value={formData.stage} options={stageOptions} />
                    <Select
                      label="Category"
                      name="category"
                      value={formData.category}
                      options={categoryOptions}
                    />
                    <Select
                      label="Sub Category"
                      name="subCategory"
                      value={formData.subCategory}
                      options={subCategoryOptionsMap[formData.category] || []}
                    />
                  </div>
                </Card>

                <Card title="Client Organization Details">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Input label="Organization ID" name="clientOrganizationId" value={formData.clientOrganizationId} readOnly />
                    <Input label="Organization Name" name="organizationName" value={formData.organizationName} />
                    <Input label="Website URL" name="website" value={formData.website || ''} />
                    <Input label="Area of Business" name="areaOfBusiness" value={formData.areaOfBusiness || ''} />
                    <Input label="Organization Address" name="organizationAddress" value={formData.organizationAddress || ''} className="md:col-span-2" />
                  </div>
                </Card>

                <Card title="Point of Contact (POC)">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Input label="POC Name" name="pocName" value={formData.pocName || ''} />
                    <Input label="POC Designation" name="pocDesignation" value={formData.pocDesignation || ''} />
                    <Input label="POC Email" name="pocEmail" value={formData.pocEmail || ''} />
                    <Input label="POC Phone" name="pocPhone" value={formData.pocPhone || ''} />
                    <Input label="CIN" name="cin" value={formData.cin || ''} />
                    <Input label="PAN / TAN" name="panTan" value={formData.panTan || ''} />
                    <Input label="GST" name="gst" value={formData.gst || ''} />
                  </div>
                </Card>

                <Card title="Notes">
                  <div>
                    <label className="mb-1.5 block text-[11px] font-medium uppercase text-[#8a7d76]">
                      Competitor / Internal Notes
                    </label>
                    <textarea
                      name="notes"
                      value={formData.notes || ''}
                      onChange={isEditing ? handleChange : undefined}
                      readOnly={!isEditing}
                      rows={3}
                      placeholder="Add competition or internal notes"
                      className={`w-full rounded-md border border-[#e3ddda] px-3 py-3 text-[13px] text-[#2E2622] outline-none focus:border-[#5F473B] resize-none ${!isEditing ? 'bg-[#f3f1ef]' : 'bg-white'}`}
                    />
                  </div>
                </Card>
              </div>
              {renderRightActions()}
            </div>
          )}

          {/* ── Opportunity & Commercial ── */}
          {activeTab === 'Opportunity & Commercial' && (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_250px]">
              <div className="space-y-4">
                <Card title="Sales Opportunity Information">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Input label="Sales Opportunity No" name="salesOpportunityNo" value={formData.salesOpportunityNo} readOnly />
                    <Input label="Opportunity Owner" name="opportunityOwner" value={formData.opportunityOwner} />
                    <Select label="Opportunity Type" name="opportunityType" value={formData.opportunityType} options={['New', 'Add-on', 'Renewal']} />
                    <Select label="Business Vertical" name="businessVertical" value={formData.businessVertical} options={['CEA', 'CEC', 'CES', 'CEPP', 'CEPIS']} />
                    <Input label="Team Members" name="oppTeamMemberNames" value={formData.oppTeamMemberNames} />
                    <Input label="Created By" name="opportunityCreatedBy" value={formData.opportunityCreatedBy} readOnly />
                    <Input label="Created Date" name="opportunityCreatedDate" value={formData.opportunityCreatedDate} readOnly />
                  </div>
                </Card>

                <Card title="Business Context">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Input label="Geography" name="geography" value={formData.geography} />
                    <Select label="Government / FYI" name="governmentFYI" value={formData.governmentFYI} options={['Yes', 'No']} />
                    <Select label="Scope Outsourced?" name="anyScopeToBeOutsourced" value={formData.anyScopeToBeOutsourced} options={['Yes', 'No']} />
                    <Input label="Reason for Outsourcing" name="reasonForOutsourcing" value={formData.reasonForOutsourcing} />
                    <Input label="3rd Party Vendor Details" name="thirdPartyVendorDetails" value={formData.thirdPartyVendorDetails} className="md:col-span-2" />
                  </div>
                  <div className="mt-4">
                    <label className="mb-1.5 block text-[11px] font-medium uppercase text-[#8a7d76]">Scope</label>
                    <textarea
                      name="scope"
                      value={formData.scope}
                      onChange={isEditing ? handleChange : undefined}
                      readOnly={!isEditing}
                      rows={4}
                      className={`w-full rounded-md border border-[#e3ddda] px-3 py-3 text-[13px] text-[#2E2622] outline-none focus:border-[#5F473B] resize-none ${!isEditing ? 'bg-[#f3f1ef]' : 'bg-white'}`}
                    />
                  </div>
                </Card>

                <Card title="Commercial Details">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Input label="Contract Duration (months)" name="contractDurationMonths" value={formData.contractDurationMonths} type="number" />
                    <Input label="Contract Type" name="contractType" value={formData.contractType} />
                    <Input label="No. of Resources / Students" name="numberOfResources" value={formData.numberOfResources} type="number" />
                    <Input label="Unit Cost Price (incl. tax)" name="unitCostPrice" value={formData.unitCostPrice} type="number" />
                    <Input label="Unit Cost Discount" name="unitCostDiscount" value={formData.unitCostDiscount} type="number" />
                    <Input label="CraftEdge Services Cost" name="craftedgeServicesCost" value={formData.craftedgeServicesCost} type="number" />
                    <Input label="3rd Party Infra + License Cost" name="thirdPartyInfraCost" value={formData.thirdPartyInfraCost} type="number" />
                    <Input label="3rd Party Services Cost" name="thirdPartyServicesCost" value={formData.thirdPartyServicesCost} type="number" />
                    <Input label="Miscellaneous Cost" name="miscellaneousCost" value={formData.miscellaneousCost} type="number" />
                  </div>

                  <div className="mt-4 rounded-md border border-[#cfe9df] bg-[#eaf8f3] px-4 py-4 text-center">
                    <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#6D6059]">
                      Total Contract Value (TCV)
                    </p>
                    <h3 className="mt-1 text-[28px] sm:text-[32px] font-bold text-[#10b981]">
                      {fmtCurrency(tcv)}
                    </h3>
                    <p className="mt-1 text-[11px] text-[#6D6059]">Auto-calculated from cost fields above</p>
                  </div>
                </Card>

                <Card title="Closure Details">
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Input label="Opportunity Closure Date" name="opportunityClosureDate" value={formData.opportunityClosureDate} type="date" />
                    <div>
                      <label className="mb-1.5 block text-[11px] font-medium uppercase tracking-[0.04em] text-[#8a7d76]">
                        Winning Probability ({formData.winningProbability}%)
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        name="winningProbability"
                        value={formData.winningProbability}
                        onChange={isEditing ? handleChange : undefined}
                        disabled={!isEditing}
                        className="h-2 w-full accent-[#2563eb] mt-3"
                      />
                    </div>
                    <Select label="Opportunity Stage" name="opportunityStage" value={formData.opportunityStage} options={stageOptions} />
                  </div>
                </Card>
              </div>
              {renderRightActions()}
            </div>
          )}

          {/* ── Activity Timeline ── */}
          {activeTab === 'Activity Timeline' && (
            <Card title="Activity Timeline">
              {activity.length === 0 ? (
                <p className="text-sm text-[#9b8f88] py-4 text-center">No activity yet</p>
              ) : (
                <div className="space-y-3">
                  {activity.map((item, i) => (
                    <div key={i} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="w-2 h-2 rounded-full bg-[#5F473B] shrink-0 mt-1.5" />
                        {i < activity.length - 1 && <div className="w-px flex-1 bg-[#e4dfdb] mt-1" />}
                      </div>
                      <div className="pb-3 flex-1 min-w-0">
                        <p className="text-[13px] text-[#2E2622]">{item.text}</p>
                        <p className="text-[11px] text-[#9b8f88] mt-0.5">{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* ── Attachments ── */}
          {activeTab === 'Attachments' && (
            <Card title="Attachments">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[13px] text-[#6D6059]">
                  {attachments.length} attachment{attachments.length !== 1 ? 's' : ''}
                </p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-md border border-[#e4dfdb] bg-white px-3 py-2 text-[12px] text-[#2E2622] hover:bg-[#faf7f5]"
                >
                  <HiOutlinePaperClip className="text-[14px]" />
                  Upload Attachment
                </button>
              </div>

              {attachments.length === 0 ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="cursor-pointer rounded-md border border-dashed border-[#d8d0ca] bg-[#faf7f5] p-8 text-center hover:bg-[#f5f0ed]"
                >
                  <HiOutlinePaperClip className="mx-auto text-[28px] text-[#b0a49d] mb-2" />
                  <p className="text-[13px] text-[#7d7069]">No attachments yet — click to upload</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {attachments.map((file) => (
                    <div key={file.id} className="flex flex-col gap-2 rounded-md border border-[#ece7e3] bg-[#faf8f7] p-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md border border-[#e4dfdb] bg-white">
                          <HiOutlinePaperClip className="text-[15px] text-[#6D6059]" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium text-[#2E2622] truncate">{file.name}</p>
                          <p className="text-[11px] text-[#8f8179]">
                            {file.uploadedBy} · {file.uploadedAt} · {file.size}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setAttachments((prev) => prev.filter((a) => a.id !== file.id));
                          addActivity(`Removed: ${file.name}`);
                          showToast('Attachment removed');
                        }}
                        className="text-[12px] text-red-500 hover:text-red-600 sm:flex-shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default OpportunityDetail;
