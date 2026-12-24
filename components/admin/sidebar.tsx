"use client";

import RzpLogo from "@/components/branding/rzp-logo";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  FileText,
  FolderKanban,
  LayoutDashboard,
  PlusCircle,
  RefreshCw,
  UserPlus,
  WalletCards,
} from "lucide-react";
import { useLanguage } from "./language-provider";

const items = [
  { href: "/dashboard", en: "Dashboard", bn: "ড্যাশবোর্ড", icon: LayoutDashboard },
  { href: "/dashboard/projects", en: "All Projects", bn: "সকল প্রকল্প", icon: FolderKanban },
  { href: "/dashboard/projects/add", en: "Add Project", bn: "প্রকল্প যোগ করুন", icon: PlusCircle },
  { href: "/dashboard/projects/update", en: "Update Projects", bn: "প্রকল্প হালনাগাদ", icon: RefreshCw },
  { href: "/dashboard/applications", en: "Project Applications", bn: "প্রকল্প আবেদন", icon: FileText },
  { href: "/dashboard/budget", en: "Add Budget", bn: "বাজেট যোগ করুন", icon: WalletCards },
  { href: "/dashboard/reports", en: "Reports", bn: "প্রতিবেদন", icon: BarChart3 },
  { href: "/dashboard/users", en: "Add User", bn: "ব্যবহারকারী যোগ করুন", icon: UserPlus },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { language } = useLanguage();

  return (
    <aside className="fixed inset-y-0 left-0 z-20 w-64 bg-[#082B55] text-white">
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-5">
        <RzpLogo className="h-14 w-auto rounded-lg bg-white p-0.5" />
        <div className="min-w-0">
          <div className="text-2xl font-bold">CivicCore</div>
          <p className="mt-1 text-xs text-blue-200">
            {language === "bn" ? "রাজশাহী জেলা পরিষদ" : "Rajshahi Zila Parishad"}
          </p>
        </div>
      </div>

      <nav className="space-y-1 p-3">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={
                "flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition " +
                (active
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-blue-100 hover:bg-white/10")
              }
            >
              <Icon size={18} />
              <span>{language === "bn" ? item.bn : item.en}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
