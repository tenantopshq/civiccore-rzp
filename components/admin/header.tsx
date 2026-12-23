"use client";

import { Languages, LogOut } from "lucide-react";
import { logout } from "@/app/login/actions";
import { useLanguage } from "./language-provider";

export default function Header({
  name,
  designation,
}: {
  name: string;
  designation: string;
}) {
  const { language, setLanguage } = useLanguage();

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
      <div>
        <h2 className="font-semibold text-slate-800">
          {language === "bn"
            ? "উন্নয়ন প্রকল্প ও মনিটরিং"
            : "Development Projects & Monitoring"}
        </h2>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2 rounded-lg bg-slate-100 p-1 text-sm">
          <Languages size={16} className="ml-1 text-slate-500" />
          <button
            onClick={() => setLanguage("en")}
            className={
              "rounded-md px-2 py-1 " +
              (language === "en" ? "bg-white font-semibold text-blue-700 shadow-sm" : "text-slate-500")
            }
          >
            EN
          </button>
          <button
            onClick={() => setLanguage("bn")}
            className={
              "rounded-md px-2 py-1 " +
              (language === "bn" ? "bg-white font-semibold text-blue-700 shadow-sm" : "text-slate-500")
            }
          >
            বাংলা
          </button>
        </div>

        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-slate-800">{name}</p>
          {designation && <p className="text-xs text-slate-500">{designation}</p>}
        </div>

        <form action={logout}>
          <button
            type="submit"
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
          >
            <LogOut size={16} />
            {language === "bn" ? "লগআউট" : "Logout"}
          </button>
        </form>
      </div>
    </header>
  );
}
