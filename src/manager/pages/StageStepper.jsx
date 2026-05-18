import React, { useState } from "react";

const ROOT_STAGES = [
  { id: 0, label: "Enquiry" },
  { id: 1, label: "Lead Created" },
  { id: 2, label: "Lead Assigned" },
  { id: 3, label: "Lead Qualified" },
];

const BRANCH_POSITIVE = [
  { id: 5, label: "Commit" },
  { id: 6, label: "Won" },
];

const BRANCH_NEGATIVE = [
  { id: 4, label: "At Risk" },
  { id: 9, label: "Lost" },
];

const BRANCH_EXIT = [{ id: 99, label: "Dropped" }];

const ALL_NODES = [
  ...ROOT_STAGES,
  ...BRANCH_POSITIVE,
  ...BRANCH_NEGATIVE,
  ...BRANCH_EXIT,
];

function cn(...c) {
  return c.filter(Boolean).join(" ");
}

function resolveId(stageName) {
  if (!stageName) return 2;
  if (stageName === "Closed") return "closed";
  return ALL_NODES.find((s) => s.label === stageName)?.id ?? 2;
}

function getStatus(nodeId, cid) {
  const rootIds = ROOT_STAGES.map((s) => s.id);
  const cidRootIdx = rootIds.indexOf(cid);
  const pastRoot = cidRootIdx === -1;

  if (rootIds.includes(nodeId)) {
    if (!pastRoot) {
      const ni = rootIds.indexOf(nodeId);
      if (ni < cidRootIdx) return "completed";
      if (ni === cidRootIdx) return "active";
      return "pending";
    }
    return "completed";
  }

  if (nodeId === "closed") {
    if (cid === "closed") return "completed";
    if ([6, 9, 99].includes(cid)) return "active";
    return "pending";
  }

  if (nodeId === cid) return "active";

  if ([5, 6].includes(nodeId)) {
    if (cid === 6 && nodeId === 5) return "completed";
    if ([9, 99].includes(cid)) return "dimmed";
    return "pending";
  }

  if ([4, 9].includes(nodeId)) {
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

function Node({ label, status, sm = false, onClick, tone = "default" }) {
  const w = sm ? "w-8 h-8" : "w-10 h-10";

  const toneColor = {
    default: "border-[#755949]",
    success: "border-emerald-500",
    danger: "border-rose-500",
    warning: "border-amber-500",
    info: "border-sky-500",
  };

  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center group transition-all"
      style={{ minWidth: sm ? 75 : 95 }}
    >
      <div
        className={cn(
          "flex items-center justify-center rounded-full border-2 shadow-md transition-all duration-200",
          w,
          status === "completed" &&
            "bg-emerald-500 border-emerald-500 shadow-emerald-200",
          status === "active" &&
            cn(
              "bg-white ring-4 ring-blue-200 animate-pulse",
              toneColor[tone]
            ),
          status === "pending" &&
            "bg-white border-gray-300 group-hover:border-gray-500",
          status === "dimmed" && "bg-gray-100 border-gray-200"
        )}
      >
        {status === "completed" && (
          <svg
            viewBox="0 0 20 20"
            className="w-4 h-4 stroke-white"
            strokeWidth="3"
          >
            <path
              d="M4 10l4 4 8-8"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}

        {status === "active" && (
          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
        )}
      </div>

      <p
        className={cn(
          "mt-2 text-xs text-center leading-tight max-w-[85px]",
          status === "completed" && "font-semibold text-emerald-600",
          status === "active" && "font-semibold text-blue-600",
          status === "pending" && "text-gray-500",
          status === "dimmed" && "text-gray-300"
        )}
      >
        {label}
      </p>
    </button>
  );
}

function HPipe({ filled, dimmed, len = 50 }) {
  return (
    <div
      className={cn(
        "h-[3px] rounded-full transition-colors mt-[20px]",
        filled ? "bg-blue-500" : dimmed ? "bg-gray-200" : "bg-gray-300"
      )}
      style={{ width: len }}
    />
  );
}

function VPipe({ len = 14 }) {
  return (
    <div
      className="w-[3px] rounded-full bg-gray-300"
      style={{ height: len }}
    />
  );
}

export default function StageStepper({
  currentStage = "Lead Assigned",
  onStageChange,
}) {
  const [clickedStages, setClickedStages] = useState(
    new Set(["Enquiry", "Lead Created", "Lead Assigned"])
  );

  const cid = resolveId(currentStage);

  const handleStageClick = (label) => {
    setClickedStages((prev) => new Set([...prev, label]));
    if (onStageChange) onStageChange(label);
  };

  const isPosActive = [5, 6].includes(cid);
  const isNegActive = [4, 9].includes(cid);
  const isExitActive = cid === 99;

  return (
    <div className="bg-gradient-to-b from-white to-gray-50 border-b px-8 py-8 overflow-x-auto">
      <div className="flex items-start min-w-[1100px] gap-3">

        {ROOT_STAGES.map((s, i) => (
          <React.Fragment key={s.id}>
            {i > 0 && <HPipe filled={getStatus(s.id, cid) !== "pending"} />}
            <Node
              label={s.label}
              status={
                clickedStages.has(s.label)
                  ? "completed"
                  : getStatus(s.id, cid)
              }
              onClick={() => handleStageClick(s.label)}
            />
          </React.Fragment>
        ))}

        <HPipe filled={[5, 6, 4, 9, 99, "closed"].includes(cid)} />

        <div className="flex flex-col items-start mt-2 ml-3">
          <div className="flex">

            <div className="flex flex-col items-center mr-4">
              <div style={{ height: 16 }} />
              <VPipe /><VPipe /><VPipe />
            </div>

            <div className="flex flex-col gap-5">

              <div className="flex items-center gap-1">
                <HPipe filled={isPosActive} dimmed={isNegActive || isExitActive} len={28} />

                {BRANCH_POSITIVE.map((s, i) => (
                  <React.Fragment key={s.id}>
                    {i > 0 && <HPipe filled={cid === 6} len={32} />}
                    <Node
                      label={s.label}
                      status={
                        clickedStages.has(s.label)
                          ? "completed"
                          : getStatus(s.id, cid)
                      }
                      sm
                      onClick={() => handleStageClick(s.label)}
                      tone="success"
                    />
                  </React.Fragment>
                ))}
              </div>

              <div className="flex items-center gap-1">
                <HPipe filled={isNegActive} dimmed={isPosActive || isExitActive} len={28} />

                {BRANCH_NEGATIVE.map((s, i) => (
                  <React.Fragment key={s.id}>
                    {i > 0 && <HPipe filled={cid === 9} len={32} />}
                    <Node
                      label={s.label}
                      status={
                        clickedStages.has(s.label)
                          ? "completed"
                          : getStatus(s.id, cid)
                      }
                      sm
                      onClick={() => handleStageClick(s.label)}
                      tone="danger"
                    />
                  </React.Fragment>
                ))}
              </div>

              <div className="flex items-center gap-1">
                <HPipe filled={isExitActive} dimmed={isPosActive || isNegActive} len={28} />

                <Node
                  label="Dropped"
                  status={
                    clickedStages.has("Dropped")
                      ? "completed"
                      : getStatus(99, cid)
                  }
                  sm
                  onClick={() => handleStageClick("Dropped")}
                  tone="warning"
                />
              </div>

            </div>
          </div>
        </div>

        <HPipe filled={cid === "closed"} />

        <Node
          label="Closed"
          status={
            clickedStages.has("Closed")
              ? "completed"
              : getStatus("closed", cid)
          }
          onClick={() => handleStageClick("Closed")}
          tone="info"
        />

      </div>
    </div>
  );
}