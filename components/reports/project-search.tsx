"use client";
import { useId, useState } from "react";

type Option = { project_number: string; title: string; location?: string | null };

export default function ProjectSearch({ value, onChange, options }: { value: string; onChange: (value: string) => void; options: Option[] }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  return <div className="relative">
    <label htmlFor={id} className="mb-2 block text-sm font-medium">Project name / ID / Location</label>
    <input id={id} value={value} onChange={e => { onChange(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={e => { if (!e.currentTarget.parentElement?.contains(e.relatedTarget)) setOpen(false); }} onKeyDown={e => { if (e.key === "Escape") setOpen(false); }} autoComplete="off" placeholder="Search or select a project" className="w-full rounded-xl border border-slate-300 px-4 py-3"/>
    {open && <div className="absolute z-30 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg" onBlur={e => { if (!e.currentTarget.parentElement?.contains(e.relatedTarget)) setOpen(false); }}>
      {options.map(p => <button key={p.project_number} type="button" onClick={() => { onChange(p.project_number); setOpen(false); }} className="block w-full border-b border-slate-100 px-4 py-2 text-left text-sm hover:bg-blue-50"><strong>{p.title}</strong><span className="block text-xs text-slate-500">{p.project_number} {p.location ? " · " + p.location : ""}</span></button>)}
      {!options.length && <p className="p-3 text-sm text-slate-500">No matching projects</p>}
    </div>}
  </div>;
}
