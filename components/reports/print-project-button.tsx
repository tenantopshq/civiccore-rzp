"use client";

import { Printer } from "lucide-react";

export default function PrintProjectButton() {
  return <button type="button" onClick={() => window.print()} className="no-print inline-flex items-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white"><Printer size={17}/> Print Project Report</button>;
}
