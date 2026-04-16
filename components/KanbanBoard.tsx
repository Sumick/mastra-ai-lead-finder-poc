"use client";

import { useQuery, useMutation } from "convex/react";
import { useRef, useState } from "react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

type LeadStatus = "new" | "contacted" | "deal";

type Lead = {
  _id: Id<"leads">;
  _creationTime: number;
  name: string;
  address: string;
  phone: string;
  website: string;
  email: string;
  icpFitNotes: string;
  scrapedAt: string;
  status: LeadStatus;
};

const COLUMNS: { id: LeadStatus; label: string; color: string; dot: string }[] =
  [
    {
      id: "new",
      label: "Nowe lidy",
      color: "border-indigo-500/30 bg-indigo-500/5",
      dot: "bg-indigo-400",
    },
    {
      id: "contacted",
      label: "Skontaktowani",
      color: "border-amber-500/30 bg-amber-500/5",
      dot: "bg-amber-400",
    },
    {
      id: "deal",
      label: "Deal",
      color: "border-emerald-500/30 bg-emerald-500/5",
      dot: "bg-emerald-400",
    },
  ];

export function KanbanBoard() {
  const leads = useQuery(api.leads.list) ?? [];
  const updateStatus = useMutation(api.leads.updateStatus);

  const [dragId, setDragId] = useState<Id<"leads"> | null>(null);
  const [overCol, setOverCol] = useState<LeadStatus | null>(null);
  const dragCounter = useRef<Record<LeadStatus, number>>({ new: 0, contacted: 0, deal: 0 });

  const byStatus = (status: LeadStatus) =>
    leads.filter((l) => l.status === status);

  const handleDragStart = (id: Id<"leads">) => setDragId(id);

  const handleDragEnd = () => {
    setDragId(null);
    setOverCol(null);
    dragCounter.current = { new: 0, contacted: 0, deal: 0 };
  };

  const handleDragEnter = (col: LeadStatus) => {
    dragCounter.current[col] += 1;
    setOverCol(col);
  };

  const handleDragLeave = (col: LeadStatus) => {
    dragCounter.current[col] -= 1;
    if (dragCounter.current[col] <= 0) {
      dragCounter.current[col] = 0;
      setOverCol((prev) => (prev === col ? null : prev));
    }
  };

  const handleDrop = async (col: LeadStatus) => {
    dragCounter.current = { new: 0, contacted: 0, deal: 0 };
    setOverCol(null);
    if (!dragId) return;
    const lead = leads.find((l) => l._id === dragId);
    if (!lead || lead.status === col) return;
    await updateStatus({ id: dragId, status: col });
  };

  return (
    <div className="flex flex-col h-screen bg-zinc-950 border-r border-zinc-800">
      {/* Header */}
      <header className="shrink-0 flex items-center gap-3 px-6 py-4 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-sm">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-zinc-800 border border-zinc-700">
          <svg
            className="w-4 h-4 text-zinc-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
            />
          </svg>
        </div>
        <div>
          <h1 className="text-sm font-semibold text-zinc-100 leading-none">
            CRM Kanban
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            {leads.length} lead{leads.length !== 1 ? "ów" : ""}
          </p>
        </div>
      </header>

      {/* Columns */}
      <div className="flex flex-1 gap-4 p-4 overflow-hidden">
        {COLUMNS.map((col) => {
          const colLeads = byStatus(col.id);
          const isOver = overCol === col.id && dragId !== null;
          return (
            <div
              key={col.id}
              className="flex flex-col flex-1 min-w-0"
              onDragOver={(e) => e.preventDefault()}
              onDragEnter={() => handleDragEnter(col.id)}
              onDragLeave={() => handleDragLeave(col.id)}
              onDrop={() => handleDrop(col.id)}
            >
              {/* Column header */}
              <div
                className={`shrink-0 flex items-center gap-2 mb-3 px-3 py-2 rounded-lg border ${col.color} transition-colors`}
              >
                <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                <span className="text-xs font-semibold text-zinc-200 flex-1">
                  {col.label}
                </span>
                <span className="text-xs text-zinc-500 tabular-nums">
                  {colLeads.length}
                </span>
              </div>

              {/* Drop zone */}
              <div
                className={`flex-1 overflow-y-auto space-y-2 rounded-xl transition-colors px-0.5 ${isOver ? "bg-zinc-800/60 ring-2 ring-inset ring-zinc-600" : ""
                  }`}
              >
                {colLeads.length === 0 && !isOver && (
                  <p className="text-center text-xs text-zinc-600 pt-6">
                    Brak leadów
                  </p>
                )}
                {colLeads.map((lead) => (
                  <LeadCard
                    key={lead._id}
                    lead={lead}
                    isDragging={dragId === lead._id}
                    onDragStart={() => handleDragStart(lead._id)}
                    onDragEnd={handleDragEnd}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LeadCard({
  lead,
  isDragging,
  onDragStart,
  onDragEnd,
}: {
  lead: Lead;
  isDragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
}) {
  return (
    <div
      draggable
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 cursor-grab active:cursor-grabbing select-none transition-all ${isDragging ? "opacity-40 scale-95" : "hover:border-zinc-600 hover:bg-zinc-800/80"
        }`}
    >
      <p className="font-semibold text-zinc-100 text-xs leading-snug truncate">
        {lead.name}
      </p>
      {lead.address && (
        <p className="text-[11px] text-zinc-500 mt-0.5 truncate">{lead.address}</p>
      )}
      <div className="flex flex-wrap gap-x-2 gap-y-0.5 mt-1.5">
        {lead.phone && (
          <span className="text-[11px] text-zinc-400">{lead.phone}</span>
        )}
        {lead.email && (
          <span className="text-[11px] text-indigo-400 truncate max-w-full">
            {lead.email}
          </span>
        )}
      </div>
      {lead.website && (
        <a
          href={lead.website}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="block text-[11px] text-zinc-500 hover:text-indigo-400 truncate mt-0.5 transition-colors"
        >
          {lead.website.replace(/^https?:\/\//, "")}
        </a>
      )}
      {lead.icpFitNotes && (
        <p className="text-[11px] text-zinc-600 mt-1 line-clamp-2">
          {lead.icpFitNotes}
        </p>
      )}
    </div>
  );
}
