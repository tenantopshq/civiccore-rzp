"use client";

import { useLanguage } from "./language-provider";

export default function SectionPlaceholder({
  en,
  bn,
  descriptionEn,
  descriptionBn,
}: {
  en: string;
  bn: string;
  descriptionEn: string;
  descriptionBn: string;
}) {
  const { language } = useLanguage();

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">{language === "bn" ? bn : en}</h1>
      <p className="mt-1 text-sm text-slate-500">
        {language === "bn" ? descriptionBn : descriptionEn}
      </p>
      <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
        {language === "bn"
          ? "এই মডিউলটি পরবর্তী উন্নয়ন ধাপে তৈরি করা হবে।"
          : "This module is ready for the next development step."}
      </div>
    </div>
  );
}
