import { useState } from "react";

const toggleStyle = (active) =>
  `relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 cursor-pointer ${
    active ? "bg-emerald-500" : "bg-gray-300"
  }`;

function Toggle({ value, onChange }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={toggleStyle(value)}
      aria-checked={value}
      role="switch"
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-300 ${
          value ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
}

function StatCard({ label, value, color = "text-gray-800" }) {
  return (
    <div className="flex flex-col">
      <span className={`text-2xl font-bold ${color}`}>{value}</span>
      <span className="text-xs text-gray-500 mt-0.5">{label}</span>
    </div>
  );
}

function PipelineRow({ label, count, color }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
      <div className="flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${color}`} />
        <span className="text-sm text-gray-700">{label}</span>
      </div>
      <span className={`text-sm font-semibold ${color.replace("bg-", "text-")}`}>{count}</span>
    </div>
  );
}

function ActivityItem({ icon, iconBg, text, time }) {
  return (
    <div className="flex gap-3 items-start">
      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0 mt-0.5 ${iconBg}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-700 leading-snug">{text}</p>
        <p className="text-xs text-gray-400 mt-0.5">{time}</p>
      </div>
    </div>
  );
}

export default function MyProfile() {
  const [editMode, setEditMode] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const [profile, setProfile] = useState({
    firstName: "Alex",
    lastName: "Mercer",
    email: "alex.mercer@craftedge.com",
    phone: "+91 98765 43210",
    designation: "Sales Executive",
    department: "Sales",
    reportingTo: "Anita Desai (Sales Manager)",
    doj: "15 Mar 2024",
    empId: "CE-EMP-042",
  });

  const [notifications, setNotifications] = useState({
    email: true,
    followUp: true,
    leadAssignment: false,
  });

  const [passwords, setPasswords] = useState({ current: "", newPass: "", confirm: "" });
  const [pwError, setPwError] = useState("");

  const handleSave = () => {
    setSaved(true);
    setEditMode(false);
    setTimeout(() => setSaved(false), 2500);
  };

  const handlePasswordSave = () => {
    if (!passwords.current || !passwords.newPass || !passwords.confirm) {
      setPwError("All fields are required.");
      return;
    }
    if (passwords.newPass !== passwords.confirm) {
      setPwError("New passwords do not match.");
      return;
    }
    setPwError("");
    setShowPasswordModal(false);
    setPasswords({ current: "", newPass: "", confirm: "" });
  };

  return (
    <div className="min-h-screen bg-[#f4f6fb] font-sans">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky  z-20 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">My Profile</h1>
          <p className="text-xs text-gray-500 mt-0.5">Manage your personal details, account settings, and view performance.</p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 bg-[#3d2b1f] text-white text-sm font-medium px-5 py-2.5 rounded-lg hover:bg-[#5a3e2b] transition-colors shadow"
        >
          {saved ? (
            <>
              <svg className="w-4 h-4 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Saved!
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
              Save Changes
            </>
          )}
        </button>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Profile Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <img
                    src="https://i.pravatar.cc/80?img=12"
                    alt="Alex Mercer"
                    className="w-16 h-16 rounded-full object-cover border-2 border-[#3d2b1f]"
                  />
                  {editMode && (
                    <label className="absolute bottom-0 right-0 w-5 h-5 bg-[#3d2b1f] rounded-full flex items-center justify-center cursor-pointer">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536M9 13l6-6 3 3-6 6H9v-3z" /></svg>
                      <input type="file" className="hidden" />
                    </label>
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{profile.firstName} {profile.lastName}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-gray-500">{profile.designation}</span>
                    <span className="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2 py-0.5 rounded-full">Active</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setEditMode(!editMode)}
                className="flex items-center gap-2 text-sm border border-gray-300 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                {editMode ? "Cancel Edit" : "Edit Profile"}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: "First Name", key: "firstName" },
                { label: "Last Name", key: "lastName" },
                { label: "Email Address", key: "email", icon: "✉" },
                { label: "Phone Number", key: "phone", icon: "📞" },
              ].map(({ label, key, icon }) => (
                <div key={key}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">{label}</label>
                  {editMode ? (
                    <input
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#3d2b1f]/30"
                      value={profile[key]}
                      onChange={(e) => setProfile({ ...profile, [key]: e.target.value })}
                    />
                  ) : (
                    <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-800">
                      {icon && <span className="text-gray-400 text-xs">{icon}</span>}
                      {profile[key]}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Organizational Details */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              Organizational Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { label: "Designation", key: "designation" },
                { label: "Department", key: "department" },
                { label: "Reporting To", key: "reportingTo" },
                { label: "Date of Joining", key: "doj" },
                { label: "Employee ID", key: "empId" },
              ].map(({ label, key }) => (
                <div key={key}>
                  <label className="text-xs font-medium text-gray-500 mb-1 block">{label}</label>
                  <div className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-800">
                    {profile[key]}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Account Settings */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-sm font-semibold text-gray-800 mb-5 flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" /></svg>
              Account Settings
            </h3>

            {/* Password */}
            <div className="flex items-center justify-between pb-5 border-b border-gray-100 mb-5">
              <div>
                <p className="text-sm font-medium text-gray-800">Password</p>
                <p className="text-xs text-gray-400 mt-0.5">Last changed 45 days ago</p>
                <p className="text-sm text-gray-400 mt-1 tracking-widest">••••••••</p>
              </div>
              <button
                onClick={() => setShowPasswordModal(true)}
                className="text-sm border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
              >
                Change Password
              </button>
            </div>

            {/* Notifications + Regional */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">Notification Preferences</p>
                <div className="space-y-4">
                  {[
                    { label: "Email Notifications", sub: "Daily summaries and alerts", key: "email" },
                    { label: "Follow-up Reminders", sub: "Push notifications for tasks", key: "followUp" },
                    { label: "Lead Assignment", sub: "Instant alerts for new leads", key: "leadAssignment" },
                  ].map(({ label, sub, key }) => (
                    <div key={key} className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm text-gray-800">{label}</p>
                        <p className="text-xs text-gray-400">{sub}</p>
                      </div>
                      <Toggle
                        value={notifications[key]}
                        onChange={(v) => setNotifications({ ...notifications, [key]: v })}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">Regional Settings</p>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-gray-700 block mb-1">Timezone</label>
                    <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#3d2b1f]/30">
                      <option>Asia/Kolkata (IST)</option>
                      <option>UTC</option>
                      <option>America/New_York</option>
                      <option>Europe/London</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-700 block mb-1">Language</label>
                    <select className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#3d2b1f]/30">
                      <option>English</option>
                      <option>Hindi</option>
                      <option>Marathi</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-6">
          {/* Performance */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
                <span className="text-sm font-semibold text-gray-800">My Performance</span>
              </div>
              <button className="text-gray-400 hover:text-gray-600">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01" /></svg>
              </button>
            </div>
            <p className="text-xs text-gray-400 mb-4">This Month (Oct 2024)</p>

            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 mb-4 relative overflow-hidden">
              <div className="absolute right-3 top-3 opacity-10">
                <svg className="w-16 h-16 text-emerald-500" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2a10 10 0 110 20A10 10 0 0112 2zm0 2a8 8 0 100 16A8 8 0 0012 4zm-1 11V9l5 3-5 3z"/></svg>
              </div>
              <p className="text-xs text-gray-500 mb-1">Total TCV (Won)</p>
              <p className="text-2xl font-bold text-emerald-700">₹ 11,75,000</p>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <StatCard label="Total Leads" value="18" />
              <StatCard label="Inquiries Handled" value="5" />
            </div>

            <div className="mb-2">
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Pipeline Status</p>
              <PipelineRow label="Won" count={2} color="bg-emerald-500 text-emerald-600" />
              <PipelineRow label="Lost" count={1} color="bg-red-400 text-red-500" />
              <PipelineRow label="Dropped" count={0} color="bg-gray-400 text-gray-500" />
            </div>

            <div className="flex gap-4 mt-3 pt-3 border-t border-gray-100">
              <div className="text-center">
                <span className="text-lg font-bold text-amber-500">2</span>
                <p className="text-xs text-gray-500">Pending Approval</p>
              </div>
              <div className="text-center">
                <span className="text-lg font-bold text-red-500">1</span>
                <p className="text-xs text-gray-500">Overdue Follow-ups</p>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span className="text-sm font-semibold text-gray-800">Recent Activity</span>
            </div>
            <div className="space-y-4">
              <ActivityItem
                icon="📞" iconBg="bg-blue-400"
                text={<>Logged call on <span className="font-semibold text-gray-900">L_004</span> (Vikram Shah)</>}
                time="Today, 4:30 PM"
              />
              <ActivityItem
                icon="+" iconBg="bg-emerald-400"
                text={<>Created lead <span className="font-semibold text-gray-900">L_001</span> (Sneha Patel)</>}
                time="Today, 9:15 AM"
              />
              <ActivityItem
                icon="↑" iconBg="bg-amber-400"
                text={<>Submitted <span className="font-semibold text-gray-900">L_023</span> for approval</>}
                time="Yesterday, 3:00 PM"
              />
              <ActivityItem
                icon="📎" iconBg="bg-purple-400"
                text={<>Uploaded attachment on <span className="font-semibold text-gray-900">L_012</span></>}
                time="Yesterday, 11:00 AM"
              />
              <ActivityItem
                icon="✓" iconBg="bg-teal-400"
                text={<>Marked <span className="font-semibold text-gray-900">L_018</span> as <span className="text-emerald-600 font-bold text-xs">WON</span></>}
                time="08 Oct 2024"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Password Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={() => setShowPasswordModal(false)}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Change Password</h3>
            <p className="text-xs text-gray-500 mb-5">Choose a strong password for your account.</p>
            {pwError && <p className="text-xs text-red-500 mb-3 bg-red-50 px-3 py-2 rounded-lg">{pwError}</p>}
            <div className="space-y-4">
              {[
                { label: "Current Password", key: "current" },
                { label: "New Password", key: "newPass" },
                { label: "Confirm New Password", key: "confirm" },
              ].map(({ label, key }) => (
                <div key={key}>
                  <label className="text-xs font-medium text-gray-500 block mb-1">{label}</label>
                  <input
                    type="password"
                    value={passwords[key]}
                    onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#3d2b1f]/30"
                    placeholder="••••••••"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="flex-1 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handlePasswordSave}
                className="flex-1 bg-[#3d2b1f] text-white py-2.5 rounded-lg text-sm hover:bg-[#5a3e2b] transition-colors"
              >
                Update Password
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}