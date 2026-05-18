import React from "react";

const ROOT_STAGES = [
  { id: 0, label: "Enquiry" },
  { id: 1, label: "Lead Created" },
  { id: 2, label: "Lead Assigned" },
  { id: 3, label: "Lead Qualified" },
];

const BRANCH = {
  positive: [{ id: 5, label: "Commit" }, { id: 6, label: "Won" }],
  negative: [{ id: 4, label: "At Risk" }, { id: 9, label: "Lost" }],
  exit: [{ id: 99, label: "Dropped" }],
};

const CLOSED = { id: "closed", label: "Closed" };

const ALL_NODES = [
  ...ROOT_STAGES,
  ...BRANCH.positive,
  ...BRANCH.negative,
  ...BRANCH.exit,
];

function cn(...c) {
  return c.filter(Boolean).join(" ");
}

function resolveId(stageName) {
  if (!stageName) return 0;
  if (stageName === "Closed") return "closed";
  return (ALL_NODES.find((s) => s.label === stageName) || {}).id ?? 0;
}

function getStatus(nodeId, cid) {
  const rootIds = ROOT_STAGES.map((s) => s.id);
  const posIds = [5, 6];
  const negIds = [4, 9];

  const cidRootIdx = rootIds.indexOf(cid);

  if (rootIds.includes(nodeId)) {
    if (cidRootIdx !== -1) {
      const ni = rootIds.indexOf(nodeId);
      if (ni < cidRootIdx) return "completed";
      if (ni === cidRootIdx) return "active";
      return "pending";
    }
    return "completed";
  }

  if (nodeId === "closed") {
    if (cid === "closed") return "active";
    if ([6, 9, 99].includes(cid)) return "pending";
    return "pending";
  }

  if (nodeId === cid) return "active";

  if (posIds.includes(nodeId)) {
    if (cid === 6 && nodeId === 5) return "completed";
    if ([9, 99].includes(cid)) return "dimmed";
    return "pending";
  }

  if (negIds.includes(nodeId)) {
    if (cid === 9 && nodeId === 4) return "completed";
    if ([6, 99].includes(cid)) return "dimmed";
    return "pending";
  }

  if (nodeId === 99) {
    if ([6, 9].includes(cid)) return "dimmed";
    return "pending";
  }

  return "pending";
}

function Node({ label, status, size = "md", onClick }) {
  const isSmall = size === "sm";

  return (
    <button
      type="button"
      onClick={onClick}
      className="group relative z-10 flex min-w-[92px] flex-col items-center focus:outline-none"
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-full border-2 bg-white transition-all duration-300",
          isSmall ? "h-10 w-10" : "h-12 w-12",
          status === "completed" &&
            "border-emerald-500 bg-emerald-500 shadow-md shadow-emerald-200",
          status === "active" &&
            "border-[#755949] bg-white ring-4 ring-[#755949]/15 shadow-md",
          status === "pending" &&
            "border-[#D8CEC7] text-[#B2A59D] group-hover:border-[#A88D7D]",
          status === "dimmed" &&
            "border-[#EEE7E2] bg-[#F8F5F3] text-[#C7BBB4]"
        )}
      >
        {status === "completed" && (
          <div className="flex items-center justify-center">
            <span className="w-3 h-3 bg-emerald-700 rounded-full" />
          </div>
        )}

        {status === "active" && (
          <div className="flex items-center justify-center">
            <span className="w-3 h-3 bg-[#5a3f33] rounded-full shadow-sm" />
          </div>
        )}
      </div>

      <p
        className={cn(
          "mt-2 max-w-[90px] text-center text-[12px] font-semibold leading-tight",
          status === "completed" && "text-emerald-700",
          status === "active" && "text-[#755949]",
          status === "pending" && "text-[#9B8C84]",
          status === "dimmed" && "text-[#C4B8B1]"
        )}
      >
        {label}
      </p>
    </button>
  );
}

function Line({ active = false, dimmed = false, width = "90px" }) {
  return (
    <div
      className={cn(
        "h-[3px] rounded-full",
        active ? "bg-emerald-400" : dimmed ? "bg-[#EEE7E2]" : "bg-[#D8CEC7]"
      )}
      style={{ width }}
    />
  );
}

function BranchRow({ stages, cid, onPick, tone }) {
  return (
    <div className="flex items-center gap-2">
      <Line width="34px" dimmed={tone === "dim"} />
      {stages.map((s, i) => (
        <React.Fragment key={s.id}>
          <Node
            label={s.label}
            status={getStatus(s.id, cid)}
            size="sm"
            onClick={() => onPick(s)}
          />
          {i < stages.length - 1 && (
            <Line
              width="54px"
              active={getStatus(s.id, cid) === "completed"}
              dimmed={getStatus(s.id, cid) === "dimmed"}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}

export default function StageStepper({ currentStage, onStageChange }) {
  const cid = resolveId(currentStage);

  const pick = (s) => {
    onStageChange?.(s.label);
  };

  return (
    <div className="border-b border-[#EEE7E2] bg-gradient-to-r from-[#FFFCFA] via-white to-[#FAF7F5] px-5 py-6 overflow-x-auto">
      <div className="min-w-[1050px]">
        <div className="flex items-center rounded-2xl border border-[#EEE7E2] bg-white px-6 py-6 shadow-sm">
          {ROOT_STAGES.map((s, i) => (
            <React.Fragment key={s.id}>
              {i > 0 && (
                <Line
                  active={getStatus(ROOT_STAGES[i - 1].id, cid) === "completed"}
                />
              )}
              <Node
                label={s.label}
                status={getStatus(s.id, cid)}
                onClick={() => pick(s)}
              />
            </React.Fragment>
          ))}

          <Line width="70px" active={getStatus(3, cid) === "completed"} />

          <div className="relative flex flex-col gap-5 rounded-2xl border border-[#EFE7E2] bg-[#FBF8F6] px-4 py-4">
            <BranchRow stages={BRANCH.positive} cid={cid} onPick={pick} />
            <BranchRow stages={BRANCH.negative} cid={cid} onPick={pick} />
            <BranchRow stages={BRANCH.exit} cid={cid} onPick={pick} />
          </div>

          <Line width="54px" />

          <Node
            label={CLOSED.label}
            status={getStatus(CLOSED.id, cid)}
            onClick={() => pick(CLOSED)}
          />
        </div>
      </div>
    </div>
  );
}