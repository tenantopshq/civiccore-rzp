"use client";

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

type Props = {
  budget: {
    total_budget: number;
    committed: number;
    released: number;
    committed_unreleased: number;
    available: number;
    fiscal_year: string;
  } | null;
  projectStatus: {
    ongoing: number;
    completed: number;
    onHold: number;
    cancelled: number;
  };
  projectTypes: {
    pic: number;
    tender: number;
  };
  delayedProjects: number;
  instalment1Released: number;
  instalment2Released: number;
};

function money(value: number) {
  return "৳" + new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(value);
}

export default function ReportsDashboard({
  budget,
  projectStatus,
  projectTypes,
  delayedProjects,
  instalment1Released,
  instalment2Released,
}: Props) {
  const budgetData = budget
    ? [
        { name: "Released", value: budget.released },
        { name: "Committed Unreleased", value: budget.committed_unreleased },
        { name: "Available", value: budget.available },
      ]
    : [];

  const statusData = [
    { name: "Ongoing", value: projectStatus.ongoing },
    { name: "Completed", value: projectStatus.completed },
    { name: "On Hold", value: projectStatus.onHold },
    { name: "Cancelled", value: projectStatus.cancelled },
  ];

  const typeData = [
    { name: "PIC", value: projectTypes.pic },
    { name: "Tender", value: projectTypes.tender },
  ];

  const instalmentData = [
    { name: "1st Instalment", released: instalment1Released },
    { name: "2nd Instalment", released: instalment2Released },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Card label="Fiscal Year" value={budget?.fiscal_year || "—"} />
        <Card label="Total Budget" value={money(budget?.total_budget || 0)} />
        <Card label="Committed" value={money(budget?.committed || 0)} />
        <Card label="Released" value={money(budget?.released || 0)} />
        <Card label="Delayed Projects" value={String(delayedProjects)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-bold text-slate-900">Budget Utilization</h2>
          <p className="mt-1 text-sm text-slate-500">বাজেট ব্যবহার</p>

          <div className="mt-5 h-72">
            {budgetData.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={budgetData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={105}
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
          <h2 className="font-bold text-slate-900">Project Status</h2>
          <p className="mt-1 text-sm text-slate-500">প্রকল্পের অবস্থা</p>

          <div className="mt-5 h-72">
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
          <p className="mt-1 text-sm text-slate-500">প্রকল্পের ধরন</p>

          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={typeData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={105}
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
          <h2 className="font-bold text-slate-900">Instalment Releases</h2>
          <p className="mt-1 text-sm text-slate-500">কিস্তি ছাড়</p>

          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={instalmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="released" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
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

function Empty() {
  return (
    <div className="flex h-full items-center justify-center text-sm text-slate-500">
      No budget data available.
    </div>
  );
}
