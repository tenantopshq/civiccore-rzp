"use client";

import {
  Banknote,
  CircleDollarSign,
  Clock3,
  FolderCheck,
  FolderKanban,
  HandCoins,
  Wallet,
} from "lucide-react";
import { useLanguage } from "@/components/admin/language-provider";

type Props = {
  totalBudget: number;
  committed: number;
  released: number;
  available: number;
  totalProjects: number;
  ongoingProjects: number;
  completedProjects: number;
  pendingApplications: number;
};

function money(value: number) {
  return "৳" + new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(value);
}

export default function DashboardOverview(props: Props) {
  const { language } = useLanguage();

  const cards = [
    {
      en: "Annual Budget",
      bn: "বার্ষিক বাজেট",
      value: money(props.totalBudget),
      icon: Wallet,
    },
    {
      en: "Committed",
      bn: "অনুমোদিত বরাদ্দ",
      value: money(props.committed),
      icon: CircleDollarSign,
    },
    {
      en: "Released",
      bn: "অর্থ ছাড়",
      value: money(props.released),
      icon: HandCoins,
    },
    {
      en: "Available Budget",
      bn: "অবশিষ্ট বাজেট",
      value: money(props.available),
      icon: Banknote,
    },
    {
      en: "Total Projects",
      bn: "মোট প্রকল্প",
      value: props.totalProjects.toString(),
      icon: FolderKanban,
    },
    {
      en: "Ongoing Projects",
      bn: "চলমান প্রকল্প",
      value: props.ongoingProjects.toString(),
      icon: Clock3,
    },
    {
      en: "Completed Projects",
      bn: "সম্পন্ন প্রকল্প",
      value: props.completedProjects.toString(),
      icon: FolderCheck,
    },
    {
      en: "Pending Applications",
      bn: "অপেক্ষমাণ আবেদন",
      value: props.pendingApplications.toString(),
      icon: Clock3,
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          {language === "bn" ? "ড্যাশবোর্ড" : "Dashboard"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {language === "bn"
            ? "রাজশাহী জেলা পরিষদের উন্নয়ন প্রকল্পের সারসংক্ষেপ"
            : "Rajshahi Zila Parishad development project overview"}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.en} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {language === "bn" ? card.bn : card.en}
                  </p>
                  <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
                    {card.value}
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Icon size={20} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="xl:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900">
            {language === "bn" ? "বাজেট ব্যবহার" : "Budget Utilization"}
          </h2>
          <div className="mt-6">
            <div className="flex justify-between text-sm text-slate-600">
              <span>{language === "bn" ? "অর্থ ছাড়" : "Released"}</span>
              <span>{props.totalBudget > 0 ? Math.round((props.released / props.totalBudget) * 100) : 0}%</span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-blue-600"
                style={{
                  width: Math.min(100, props.totalBudget > 0 ? (props.released / props.totalBudget) * 100 : 0) + "%",
                }}
              />
            </div>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">{language === "bn" ? "মোট" : "Total"}</p>
                <p className="mt-1 font-bold">{money(props.totalBudget)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">{language === "bn" ? "অঙ্গীকারকৃত" : "Committed"}</p>
                <p className="mt-1 font-bold">{money(props.committed)}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">{language === "bn" ? "অবশিষ্ট" : "Available"}</p>
                <p className="mt-1 font-bold">{money(props.available)}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="font-semibold text-slate-900">
            {language === "bn" ? "এমভিপি অবস্থা" : "MVP Status"}
          </h2>
          <div className="mt-5 space-y-4 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Authentication</span><span className="font-medium text-emerald-700">Ready</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Database</span><span className="font-medium text-emerald-700">Connected</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Admin Shell</span><span className="font-medium text-emerald-700">Ready</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Applications</span><span className="font-medium text-amber-700">Next</span></div>
          </div>
        </section>
      </div>
    </div>
  );
}
