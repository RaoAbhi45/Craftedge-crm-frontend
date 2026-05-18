import { useState, useRef, useCallback } from "react";

// ─── Utility helpers ────────────────────────────────────────────────────────
const VENTURES = ["CEA", "CEC", "CES", "CEPIS", "OTHER"];

function normalizeHeader(h) {
  return h.trim().toLowerCase().replace(/[\s_-]+/g, " ");
}

function isValidEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v || "").trim());
}

function isValidPhone(v) {
  return /^\+?[\d\s\-(]{7,}$/.test((v || "").trim());
}

function parseCSV(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = lines[0].split(",").map((h) => h.replace(/^"|"$/g, "").trim());
  const rows = lines.slice(1).map((line, idx) => {
    const values = line.match(/(".*?"|[^,]+|(?<=,)(?=,)|(?<=,)$|^(?=,))/g) || [];
    const obj = { _rowNum: idx + 2 };
    headers.forEach((h, i) => {
      obj[h] = (values[i] || "").replace(/^"|"$/g, "").trim();
    });
    return obj;
  });
  return { headers, rows };
}

function mapColumns(headers) {
  // map normalized header -> actual header key
  const map = {};
  headers.forEach((h) => {
    const n = normalizeHeader(h);
    if (n.includes("first")) map.firstName = h;
    else if (n.includes("last")) map.lastName = h;
    else if (n === "email") map.email = h;
    else if (n.includes("phone")) map.phone = h;
    else if (n.includes("company")) map.company = h;
    else if (n.includes("venture")) map.venture = h;
  });
  return map;
}

function validateRow(row, colMap, allRows, rowIndex) {
  const errors = [];
  const warnings = [];

  const firstName = row[colMap.firstName] || "";
  const lastName = row[colMap.lastName] || "";
  const email = row[colMap.email] || "";
  const phone = row[colMap.phone] || "";
  const company = row[colMap.company] || "";
  const venture = row[colMap.venture] || "";

  if (!firstName.trim()) errors.push("Missing FIRST NAME");
  if (!lastName.trim()) errors.push("Missing LAST NAME");
  if (!email.trim()) errors.push("Missing EMAIL");
  else if (!isValidEmail(email)) errors.push("Invalid EMAIL");
  if (!phone.trim()) errors.push("Missing PHONE NO");
  else if (!isValidPhone(phone)) errors.push("Invalid PHONE NO");
  if (!company.trim()) errors.push("Missing COMPANY");
  if (venture && !VENTURES.includes(venture.toUpperCase())) errors.push(`Invalid VENTURE "${venture}"`);

  // Duplicate email check
  if (email.trim()) {
    const dupIdx = allRows.findIndex(
      (r, i) => i !== rowIndex && (r[colMap.email] || "").trim().toLowerCase() === email.trim().toLowerCase()
    );
    if (dupIdx !== -1) warnings.push("Duplicate Email");
  }
  // Duplicate company check
  if (company.trim()) {
    const dupIdx = allRows.findIndex(
      (r, i) => i !== rowIndex && (r[colMap.company] || "").trim().toLowerCase() === company.trim().toLowerCase()
    );
    if (dupIdx !== -1) warnings.push("Duplicate Org");
  }

  let status = "Valid";
  if (errors.length > 0) status = "Error";
  else if (warnings.length > 0) status = "Warning";

  return { status, errors, warnings };
}

// ─── Sub-components ─────────────────────────────────────────────────────────

function StepIndicator({ step }) {
  const steps = ["Upload File", "Review & Map"];
  return (
    <div className="flex items-center gap-2">
      {steps.map((s, i) => {
        const num = i + 1;
        const done = step > num;
        const active = step === num;
        return (
          <div key={s} className="flex items-center gap-2">
            <div className={`flex items-center gap-1.5`}>
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all
                  ${done ? "bg-green-500 border-green-500 text-white" : active ? "bg-[#3d2b1f] border-[#3d2b1f] text-white" : "bg-white border-gray-300 text-gray-400"}`}
              >
                {done ? (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  num
                )}
              </div>
              <span className={`text-sm font-medium ${active ? "text-[#3d2b1f]" : done ? "text-green-600" : "text-gray-400"}`}>{s}</span>
            </div>
            {i < steps.length - 1 && <div className={`w-10 h-px ${step > num ? "bg-green-400" : "bg-gray-300"}`} />}
          </div>
        );
      })}
    </div>
  );
}

// ─── STEP 1: Upload ──────────────────────────────────────────────────────────
function Step1Upload({ onNext }) {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    const ext = f.name.split(".").pop().toLowerCase();
    if (!["csv", "xlsx"].includes(ext)) {
      setError("Only .csv and .xlsx files are supported.");
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      setError("File size must be under 10MB.");
      return;
    }
    setError("");
    setFile(f);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    handleFile(f);
  }, []);

  const handleDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const handleDragLeave = () => setDragging(false);

  const downloadTemplate = () => {
    const headers = "First Name,Last Name,Email,Phone,Company,Venture\n";
    const sample = "John,Doe,john@example.com,+1 555 000-0001,ACME Corp,CEA\n";
    const blob = new Blob([headers + sample], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "lead_upload_template.csv";
    a.click();
  };

  const handleNext = () => {
    if (!file) { setError("Please upload a file first."); return; }
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      onNext(file, text);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5">
      {/* Card */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-stone-800">Upload Data File</h2>
          <button
            onClick={downloadTemplate}
            className="flex items-center gap-1.5 text-sm text-stone-600 hover:text-[#3d2b1f] font-medium transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download Template
          </button>
        </div>

        {/* Drop zone */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current.click()}
          className={`relative border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center cursor-pointer transition-all
            ${dragging ? "border-[#3d2b1f] bg-stone-100" : "border-stone-300 hover:border-stone-400 bg-stone-50"}`}
        >
          <div className="w-12 h-12 rounded-full bg-stone-200 flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-stone-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <p className="text-stone-700 font-semibold text-sm mb-1">Drag and drop your file here</p>
          <p className="text-stone-400 text-xs mb-4">Supports .csv, .xlsx up to 10MB</p>
          <button className="px-4 py-2 border border-stone-300 rounded-lg text-sm font-medium text-stone-700 hover:bg-stone-100 transition-colors">
            Browse Files
          </button>
          <input ref={fileInputRef} type="file" accept=".csv,.xlsx" className="hidden" onChange={(e) => handleFile(e.target.files[0])} />
        </div>

        {error && <p className="mt-3 text-red-500 text-xs font-medium">{error}</p>}

        {/* Uploaded file */}
        {file && (
          <div className="mt-4 flex items-center justify-between bg-stone-50 border border-stone-200 rounded-xl px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 text-xs font-bold uppercase">{file.name.split(".").pop()}</span>
              </div>
              <div>
                <p className="text-sm font-medium text-stone-800">{file.name}</p>
                <p className="text-xs text-stone-400">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
              </div>
            </div>
            <button onClick={(e) => { e.stopPropagation(); setFile(null); }} className="text-stone-400 hover:text-red-500 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-3">
        <button className="px-5 py-2.5 rounded-xl border border-stone-300 text-sm font-semibold text-stone-600 hover:bg-stone-50 transition-colors">
          Cancel
        </button>
        <button
          onClick={handleNext}
          className="px-6 py-2.5 rounded-xl bg-[#3d2b1f] text-white text-sm font-semibold hover:bg-[#2e1e14] transition-colors flex items-center gap-2"
        >
          Next: Review & Map
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>
    </div>
  );
}

// ─── STEP 2: Review & Map ────────────────────────────────────────────────────
function StatusBadge({ status }) {
  if (status === "Valid") return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-100 text-green-700 text-xs font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block"/>Valid</span>;
  if (status === "Error") return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block"/>Error</span>;
  return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-semibold"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block"/>Warning</span>;
}

function VentureBadge({ v }) {
  const colors = { CEA: "bg-blue-100 text-blue-700", CEC: "bg-purple-100 text-purple-700", CES: "bg-teal-100 text-teal-700", CEPIS: "bg-orange-100 text-orange-700", OTHER: "bg-stone-100 text-stone-600" };
  const c = colors[v?.toUpperCase()] || colors["OTHER"];
  return v ? <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${c}`}>{v.toUpperCase()}</span> : null;
}

function Step2Review({ file, csvText, onBack, onImport }) {
  const [showAllErrors, setShowAllErrors] = useState(false);
  const [filterStatus, setFilterStatus] = useState("All");

  const { headers, rows } = parseCSV(csvText);
  const colMap = mapColumns(headers);

  const validated = rows.map((row, i) => {
    const { status, errors, warnings } = validateRow(row, colMap, rows, i);
    return { ...row, _status: status, _errors: errors, _warnings: warnings };
  });

  const valid = validated.filter((r) => r._status === "Valid");
  const errors = validated.filter((r) => r._status === "Error");
  const warnings = validated.filter((r) => r._status === "Warning");

  const preview = validated.slice(0, 10);
  const filtered = filterStatus === "All" ? preview : preview.filter((r) => r._status === filterStatus);

  const handleImportClick = () => {
    onImport(valid.length);
  };

  const getCellClass = (row, field) => {
    if (field === "email" && row._errors?.includes("Invalid EMAIL")) return "bg-red-50 text-red-600 rounded px-1";
    if (field === "email" && row._warnings?.includes("Duplicate Email")) return "bg-amber-50 text-amber-700 rounded px-1";
    if (field === "company" && row._warnings?.includes("Duplicate Org")) return "bg-amber-50 text-amber-700 rounded px-1";
    if (field === "firstName" && row._errors?.some(e => e.includes("FIRST"))) return "bg-red-50 rounded px-1";
    if (field === "lastName" && row._errors?.some(e => e.includes("LAST"))) return "bg-red-50 rounded px-1";
    if (field === "phone" && row._errors?.some(e => e.includes("PHONE"))) return "bg-red-50 rounded px-1";
    return "";
  };

  const validationText = (row) => {
    if (row._status === "Valid") return <span className="text-green-600 text-xs font-medium flex items-center gap-1"><svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/></svg>Pass</span>;
    if (row._status === "Error") return <span className="text-red-500 text-xs font-medium">{row._errors[0]}</span>;
    return <span className="text-amber-600 text-xs font-medium">{row._warnings[0]}</span>;
  };

  return (
    <div className="space-y-5">
      {/* File info */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <span className="text-blue-600 text-xs font-bold">CSV</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-stone-800">{file.name}</p>
            <p className="text-xs text-stone-400">{(file.size / 1024 / 1024).toFixed(1)} MB • {rows.length} rows • {headers.length} columns detected</p>
          </div>
        </div>
        <button className="text-stone-400 hover:text-red-400 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-1">
            <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-green-500">{valid.length}</p>
          <p className="text-sm font-semibold text-stone-700 mt-1">Valid Rows</p>
          <p className="text-xs text-stone-400">Ready to import</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-1">
            <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-red-500">{errors.length}</p>
          <p className="text-sm font-semibold text-stone-700 mt-1">Errors</p>
          <p className="text-xs text-stone-400">Must be fixed</p>
        </div>
        <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-1">
            <svg className="w-5 h-5 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <p className="text-3xl font-bold text-amber-500">{warnings.length}</p>
          <p className="text-sm font-semibold text-stone-700 mt-1">Warnings</p>
          <p className="text-xs text-stone-400">Review recommended</p>
        </div>
      </div>

      {/* Data Preview */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
          <div>
            <h3 className="text-sm font-bold text-stone-800 flex items-center gap-2">
              <svg className="w-4 h-4 text-stone-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18M3 6h18M3 18h18"/></svg>
              Data Preview & Validation
            </h3>
            <p className="text-xs text-stone-400 mt-0.5">Review first 10 rows with validation status</p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs border border-stone-200 rounded-lg px-2.5 py-1.5 text-stone-600 focus:outline-none focus:ring-2 focus:ring-stone-300"
            >
              <option value="All">All</option>
              <option value="Valid">Valid</option>
              <option value="Error">Error</option>
              <option value="Warning">Warning</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-100">
                {["#","Status","First Name","Last Name","Email","Company","Phone","Venture","Validation"].map((h) => (
                  <th key={h} className="text-left px-3 py-3 text-stone-500 font-semibold whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, i) => (
                <tr key={i} className={`border-b border-stone-50 hover:bg-stone-50/50 transition-colors ${row._status === "Error" ? "bg-red-50/30" : row._status === "Warning" ? "bg-amber-50/30" : ""}`}>
                  <td className="px-3 py-2.5 text-stone-400 font-medium">{i + 1}</td>
                  <td className="px-3 py-2.5"><StatusBadge status={row._status} /></td>
                  <td className={`px-3 py-2.5 text-stone-700 ${getCellClass(row, "firstName")}`}>{row[colMap.firstName] || <span className="text-red-400 italic">—</span>}</td>
                  <td className={`px-3 py-2.5 text-stone-700 ${getCellClass(row, "lastName")}`}>{row[colMap.lastName] || <span className="text-red-400 italic">—</span>}</td>
                  <td className={`px-3 py-2.5 max-w-[160px] truncate ${getCellClass(row, "email")}`}>{row[colMap.email] || <span className="text-red-400 italic">—</span>}</td>
                  <td className={`px-3 py-2.5 text-stone-700 ${getCellClass(row, "company")}`}>{row[colMap.company] || "—"}</td>
                  <td className="px-3 py-2.5 text-stone-700">{row[colMap.phone] || "—"}</td>
                  <td className="px-3 py-2.5"><VentureBadge v={row[colMap.venture]} /></td>
                  <td className="px-3 py-2.5">{validationText(row)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {errors.length > 0 && (
          <div className="px-5 py-3 border-t border-stone-100">
            <button
              onClick={() => setShowAllErrors(!showAllErrors)}
              className="text-xs text-stone-500 font-medium flex items-center gap-1 hover:text-stone-700 transition-colors"
            >
              <svg className={`w-3.5 h-3.5 transition-transform ${showAllErrors ? "rotate-90" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              {showAllErrors ? "Hide" : "Show"} all errors ({errors.length})
            </button>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-stone-300 text-sm font-semibold text-stone-600 hover:bg-stone-50 transition-colors">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          Back
        </button>
        <button onClick={handleImportClick} className="px-6 py-2.5 rounded-xl bg-green-600 text-white text-sm font-semibold hover:bg-green-700 transition-colors flex items-center gap-2 shadow-lg shadow-green-200">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7"/></svg>
          Import {valid.length} Leads
        </button>
      </div>
    </div>
  );
}

// ─── Success Popup ───────────────────────────────────────────────────────────
function SuccessPopup({ count, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 text-center animate-[popIn_0.3s_cubic-bezier(0.34,1.56,0.64,1)]">
        {/* Confetti ring */}
        <div className="relative w-24 h-24 mx-auto mb-6">
          <div className="absolute inset-0 rounded-full bg-green-100 animate-ping opacity-30" />
          <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center shadow-xl shadow-green-200">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-stone-800 mb-2">Import Successful!</h2>
        <p className="text-stone-500 text-sm mb-1">
          <span className="font-bold text-green-600 text-lg">{count}</span> leads have been successfully imported into your CRM.
        </p>
        <p className="text-stone-400 text-xs mb-6">They are now available in the Leads section with status "New".</p>

        <div className="bg-stone-50 rounded-2xl p-4 mb-6 text-left space-y-2">
          {[
            { label: "Stage", value: "Lead Created" },
            { label: "Status", value: "New" },
            { label: "Imported At", value: new Date().toLocaleString() },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-center justify-between text-xs">
              <span className="text-stone-400 font-medium">{label}</span>
              <span className="text-stone-700 font-semibold">{value}</span>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl border border-stone-200 text-sm font-semibold text-stone-600 hover:bg-stone-50 transition-colors"
          >
            Upload More
          </button>
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#3d2b1f] text-white text-sm font-semibold hover:bg-[#2e1e14] transition-colors"
          >
            View Leads →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
export default function BulkLeadUpload() {
  const [step, setStep] = useState(1);
  const [file, setFile] = useState(null);
  const [csvText, setCsvText] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [importedCount, setImportedCount] = useState(0);

  const handleStep1Next = (f, text) => {
    setFile(f);
    setCsvText(text);
    setStep(2);
  };

  const handleImport = (count) => {
    setImportedCount(count);
    setShowSuccess(true);
  };

  const handleReset = () => {
    setStep(1);
    setFile(null);
    setCsvText("");
    setShowSuccess(false);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        * { font-family: 'DM Sans', sans-serif; box-sizing: border-box; }
        @keyframes popIn {
          from { opacity: 0; transform: scale(0.85) translateY(20px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>

      <div className="min-h-screen bg-stone-100 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
            <div>
              <h1 className="text-xl font-bold text-stone-900">Bulk Lead Upload</h1>
              <p className="text-sm text-stone-500">Import multiple leads via CSV or Excel into the CRM</p>
            </div>
            <StepIndicator step={step} />
          </div>

          {/* Step content */}
          {step === 1 && <Step1Upload onNext={handleStep1Next} />}
          {step === 2 && <Step2Review file={file} csvText={csvText} onImport={handleImport} onBack={() => setStep(1)} />}
        </div>
      </div>

      {showSuccess && (
        <SuccessPopup
          count={importedCount}
          onClose={handleReset}
        />
      )}
    </>
  );
}
