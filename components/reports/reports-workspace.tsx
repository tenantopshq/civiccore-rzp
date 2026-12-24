"use client";

import RzpLogo from "@/components/branding/rzp-logo";

import { useMemo, useState } from "react";
import ProjectSearch from "./project-search";
import {
  Printer,
  Search,
  RotateCcw,
  PieChart as PieChartIcon,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";

type Project = {
  id: string;
  project_number: string;
  title: string;
  project_type: "PIC" | "TENDER";
  status: "ONGOING" | "COMPLETED" | "ON_HOLD" | "CANCELLED";
  approved_amount: number;
  released_amount: number;
  fiscal_year: string | null;
  location: string | null;
  start_date: string | null;
  expected_completion_date: string | null;
  actual_completion_date: string | null;
  progress_percentage: number;
  created_at: string;
  first_instalment_released: boolean;
  second_instalment_released: boolean;
};

type Budget = {
  fiscal_year: string;
  total_budget: number;
  committed: number;
  released: number;
  committed_unreleased: number;
  available: number;
};

export default function ReportsWorkspace({
  projects,
  budgets,
}: {
  projects: Project[];
  budgets: Budget[];
}) {
  const presets = [["ALL","All Projects","সকল প্রকল্প"],["ONGOING","Ongoing Projects","চলমান প্রকল্প"],["COMPLETED","Completed Projects","সম্পন্ন প্রকল্প"],["DELAYED","Delayed Projects","বিলম্বিত প্রকল্প"],["BUDGET","Budget Utilization","বাজেট ব্যবহার"],["INSTALMENTS","Instalment Release Report","কিস্তি ছাড় প্রতিবেদন"],["TYPES","PIC / Tender Summary","প্রকল্প / দরপত্র"],["PIC","PIC Projects","প্রকল্প"],["TENDER","Tender Projects","দরপত্র"]];
  const [report, setReport] = useState("ALL");
  const [keyword, setKeyword] = useState("");
  const [fiscalYear, setFiscalYear] = useState("ALL");
  const [projectType, setProjectType] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [progressBand, setProgressBand] = useState("ALL");
  const [delayedOnly, setDelayedOnly] = useState(false);
  const [startFrom, setStartFrom] = useState("");
  const [startTo, setStartTo] = useState("");

  const today = new Date().toISOString().slice(0, 10);

  const fiscalYears = useMemo(
    () =>
      Array.from(
        new Set(
          [
            ...budgets.map((item) => item.fiscal_year),
            ...projects.map((item) => item.fiscal_year).filter(Boolean),
          ] as string[]
        )
      ).sort().reverse(),
    [budgets, projects]
  );

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesKeyword =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.project_number.toLowerCase().includes(q) ||
        (project.location || "").toLowerCase().includes(q);

      const matchesFiscalYear =
        fiscalYear === "ALL" || project.fiscal_year === fiscalYear;

      const matchesType =
        projectType === "ALL" || project.project_type === projectType;

      const matchesStatus =
        status === "ALL" || project.status === status;

      const matchesStartFrom =
        !startFrom || (!!project.start_date && project.start_date >= startFrom);

      const matchesStartTo =
        !startTo || (!!project.start_date && project.start_date <= startTo);

      const isDelayed =
        project.status === "ONGOING" &&
        !!project.expected_completion_date &&
        project.expected_completion_date < today;

      const matchesDelayed = !delayedOnly || isDelayed;

      const p = Number(project.progress_percentage || 0);
      const matchesProgress =
        progressBand === "ALL" ||
        (progressBand === "0-25" && p <= 25) ||
        (progressBand === "26-50" && p >= 26 && p <= 50) ||
        (progressBand === "51-75" && p >= 51 && p <= 75) ||
        (progressBand === "76-99" && p >= 76 && p <= 99) ||
        (progressBand === "100" && p === 100);

      return (
        (report !== "INSTALMENTS" || project.first_instalment_released || project.second_instalment_released) &&
        matchesKeyword &&
        matchesFiscalYear &&
        matchesType &&
        matchesStatus &&
        matchesStartFrom &&
        matchesStartTo &&
        matchesDelayed &&
        matchesProgress
      );
    });
  }, [
    projects,
    report,
    keyword,
    fiscalYear,
    projectType,
    status,
    progressBand,
    delayedOnly,
    startFrom,
    startTo,
    today,
  ]);

  const selectedBudget =
    fiscalYear !== "ALL"
      ? budgets.find((item) => item.fiscal_year === fiscalYear) || null
      : budgets[0] || null;

  const summary = useMemo(() => {
    const approved = filtered.reduce(
      (sum, project) => sum + project.approved_amount,
      0
    );
    const released = filtered.reduce(
      (sum, project) => sum + project.released_amount,
      0
    );
    const averageProgress = filtered.length
      ? Math.round(
          filtered.reduce(
            (sum, project) => sum + Number(project.progress_percentage || 0),
            0
          ) / filtered.length
        )
      : 0;
    const delayed = filtered.filter(
      (project) =>
        project.status === "ONGOING" &&
        !!project.expected_completion_date &&
        project.expected_completion_date < today
    ).length;

    return { approved, released, averageProgress, delayed };
  }, [filtered, today]);

  const statusData = [
    {
      name: "Ongoing",
      value: filtered.filter((p) => p.status === "ONGOING").length,
    },
    {
      name: "Completed",
      value: filtered.filter((p) => p.status === "COMPLETED").length,
    },
    {
      name: "On Hold",
      value: filtered.filter((p) => p.status === "ON_HOLD").length,
    },
    {
      name: "Cancelled",
      value: filtered.filter((p) => p.status === "CANCELLED").length,
    },
  ];

  const typeData = [
    {
      name: "PIC",
      value: filtered.filter((p) => p.project_type === "PIC").length,
    },
    {
      name: "Tender",
      value: filtered.filter((p) => p.project_type === "TENDER").length,
    },
  ];

  const budgetData = selectedBudget
    ? [
        { name: "Released", value: selectedBudget.released },
        {
          name: "Committed Unreleased",
          value: selectedBudget.committed_unreleased,
        },
        { name: "Available", value: selectedBudget.available },
      ]
    : [];

  function resetFilters() {
    setReport("ALL");
    setKeyword("");
    setFiscalYear("ALL");
    setProjectType("ALL");
    setStatus("ALL");
    setProgressBand("ALL");
    setDelayedOnly(false);
    setStartFrom("");
    setStartTo("");
  }

  function chooseReport(value: string) {
    resetFilters();
    setFiscalYear(fiscalYear);
    setReport(value);
    if (value === "ONGOING" || value === "COMPLETED") setStatus(value);
    if (value === "DELAYED") setDelayedOnly(true);
    if (value === "PIC" || value === "TENDER") setProjectType(value);
    if (value === "BUDGET" && fiscalYear === "ALL" && budgets.length) setFiscalYear(budgets[0].fiscal_year);
  }

  const reportTitle = presets.find(p => p[0] === report)?.[1] || "Project Report";

  return (
    <div className="report-print-area">
      <div className="no-print mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
          <p className="mt-1 text-sm text-slate-500">
            প্রকল্প, অর্থায়ন, অগ্রগতি ও বাজেট ব্যবহারের প্রতিবেদন
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
        >
          <Printer size={17} />
          Print Report
        </button>
      </div>

      <section className="no-print mb-6 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-bold text-slate-900">Quick Reports · দ্রুত প্রতিবেদন</h2>
        <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {presets.map(([value, en, bn]) => (
            <button key={value} type="button" aria-pressed={report === value} onClick={() => chooseReport(value)}
              className={"rounded-xl border px-4 py-3 text-left text-sm " + (report === value ? "border-blue-700 bg-blue-50 text-blue-800" : "border-slate-200 hover:bg-slate-50")}>
              <strong>{en}</strong><span className="block text-xs">{bn}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="no-print rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Search size={18} className="text-slate-400" />
          <h2 className="font-bold text-slate-900">Search & Filter Reports</h2>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="xl:col-span-2">
            <ProjectSearch value={keyword} onChange={setKeyword} options={filtered} />
          </div>

          <div>
            <Label>Fiscal Year</Label>
            <select
              value={fiscalYear}
              onChange={(event) => { setFiscalYear(event.target.value); setKeyword(""); }}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
            >
              <option value="ALL">All Fiscal Years</option>
              {fiscalYears.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label>Project Type</Label>
            <select
              value={projectType}
              onChange={(event) => { setProjectType(event.target.value); setKeyword(""); }}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
            >
              <option value="ALL">All Types</option>
              <option value="PIC">PIC · প্রকল্প</option>
              <option value="TENDER">Tender · দরপত্র</option>
            </select>
          </div>

          <div>
            <Label>Status</Label>
            <select
              value={status}
              onChange={(event) => { setStatus(event.target.value); setKeyword(""); }}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
            >
              <option value="ALL">All Statuses</option>
              <option value="ONGOING">Ongoing</option>
              <option value="COMPLETED">Completed</option>
              <option value="ON_HOLD">On Hold</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          <div>
            <Label>Progress</Label>
            <select
              value={progressBand}
              onChange={(event) => { setProgressBand(event.target.value); setKeyword(""); }}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
            >
              <option value="ALL">All Progress</option>
              <option value="0-25">0–25%</option>
              <option value="26-50">26–50%</option>
              <option value="51-75">51–75%</option>
              <option value="76-99">76–99%</option>
              <option value="100">100%</option>
            </select>
          </div>

          <div>
            <Label>Start Date From</Label>
            <input
              type="date"
              value={startFrom}
              onChange={(event) => { setStartFrom(event.target.value); setKeyword(""); }}
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </div>

          <div>
            <Label>Start Date To</Label>
            <input
              type="date"
              value={startTo}
              onChange={(event) => { setStartTo(event.target.value); setKeyword(""); }}
              className="w-full rounded-xl border border-slate-300 px-4 py-3"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={delayedOnly}
              onChange={(event) => { setDelayedOnly(event.target.checked); setKeyword(""); }}
              className="h-4 w-4"
            />
            Delayed projects only
          </label>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw size={15} />
            Reset Filters
          </button>
        </div>
      </section>

      <div className="print-only mb-5 hidden">
        <RzpLogo className="mb-2 h-16 w-auto" />
        <h1 className="text-2xl font-bold">Rajshahi Zila Parishad</h1>
        <p className="mt-1">CivicCore — Development Projects & Monitoring</p>
        <p className="mt-1 text-sm">
          {reportTitle} · {fiscalYear === "ALL" ? "All fiscal years" : fiscalYear} · Generated {today}
        </p>
        <p className="text-xs">Filters: {projectType} / {status} / Progress {progressBand}{delayedOnly ? " / Delayed only" : ""}{keyword ? " / Search: " + keyword : ""}{startFrom || startTo ? " / Start dates: " + (startFrom || "Any") + " to " + (startTo || "Any") : ""}
        </p>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Card label="Projects Found" value={String(filtered.length)} />
        <Card label="Approved Amount" value={money(summary.approved)} />
        <Card label="Released Amount" value={money(summary.released)} />
        <Card label="Average Progress" value={summary.averageProgress + "%"} />
        <Card label="Delayed Projects" value={String(summary.delayed)} />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">Budget Utilization</h2>
          <p className="mt-1 text-sm text-slate-500">
            {selectedBudget?.fiscal_year || "No fiscal year selected"} · Full fiscal-year budget (not project filters)
          </p>
          <div className="mt-4 h-72">
            {budgetData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={budgetData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={65}
                    outerRadius={100}
                    paddingAngle={2}
                    label
                  >
                    {budgetData.map((_, index) => (
                      <Cell
                        key={index}
                        fill={["#2563eb", "#0ea5e9", "#94a3b8"][index % 3]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => money(Number(value))} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <Empty />
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">Filtered Project Status</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">PIC vs Tender</h2>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeData}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={100}
                  label
                >
                  {typeData.map((_, index) => (
                    <Cell
                      key={index}
                      fill={["#0f766e", "#7c3aed"][index % 2]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <PieChartIcon size={18} className="text-blue-700" />
            <h2 className="font-bold text-slate-900">Instalment Status</h2>
          </div>
          <div className="mt-5 space-y-4">
            <StatRow
              label="1st Instalment Released"
              value={filtered.filter((p) => p.first_instalment_released).length}
            />
            <StatRow
              label="2nd Instalment Released"
              value={filtered.filter((p) => p.second_instalment_released).length}
            />
            <StatRow
              label="Awaiting 1st Instalment"
              value={filtered.filter((p) => !p.first_instalment_released).length}
            />
            <StatRow
              label="1st Released, 2nd Pending"
              value={
                filtered.filter(
                  (p) =>
                    p.first_instalment_released &&
                    !p.second_instalment_released
                ).length
              }
            />
          </div>
        </section>
      </div>

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-bold text-slate-900">
            {reportTitle} ({filtered.length})
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">Project ID</th>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">FY</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Approved</th>
                <th className="px-4 py-3">Released</th>
                {report === "INSTALMENTS" && <th className="px-4 py-3">Instalments released</th>}
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Expected Completion</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((project) => {
                const delayed =
                  project.status === "ONGOING" &&
                  !!project.expected_completion_date &&
                  project.expected_completion_date < today;

                return (
                  <tr key={project.id}>
                    <td className="whitespace-nowrap px-4 py-3 font-mono">
                      {project.project_number}
                    </td>
                    <td className="max-w-xs px-4 py-3 font-medium text-slate-900">
                      {project.title}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {project.fiscal_year || "—"}
                    </td>
                    <td className="px-4 py-3">{project.project_type}</td>
                    <td className="px-4 py-3">{project.location || "—"}</td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {money(project.approved_amount)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {money(project.released_amount)}
                    </td>
                    {report === "INSTALMENTS" && <td className="px-4 py-3">{project.first_instalment_released ? "1st" : ""}{project.second_instalment_released ? " + 2nd" : ""}</td>}
                    <td className="px-4 py-3">
                      {project.progress_percentage}%
                    </td>
                    <td className="px-4 py-3">
                      {project.status}
                      {delayed && (
                        <span className="ml-1 text-red-600">· Delayed</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      {project.expected_completion_date || "—"}
                    </td>
                  </tr>
                );
              })}

              {!filtered.length && (
                <tr>
                  <td
                    colSpan={report === "INSTALMENTS" ? 11 : 10}
                    className="px-4 py-12 text-center text-slate-500"
                  >
                    No projects match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-2 block text-sm font-medium text-slate-700">
      {children}
    </label>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
      <span className="text-sm text-slate-600">{label}</span>
      <span className="font-bold text-slate-900">{value}</span>
    </div>
  );
}

function Empty() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-slate-500">
      No budget data available.
    </div>
  );
}

function money(value: number) {
  return (
    "৳" +
    new Intl.NumberFormat("en-BD", {
      maximumFractionDigits: 0,
    }).format(value)
  );
}
