import { Suspense } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import ProjectMap from "@/components/reports/project-map";

async function MapPageContent(){
 const supabase=await createClient();
 const {data,error}=await supabase.from("projects").select("id,project_number,title,project_type,status,fiscal_year,location,latitude,longitude,approved_amount,progress_percentage,expected_completion_date").order("project_number");
 return <div><Link href="/dashboard/projects" className="text-sm font-semibold text-blue-700">← All Projects</Link><h1 className="mt-4 text-2xl font-bold">Project Intelligence Map</h1><p className="mb-5 text-sm text-slate-500">প্রকল্প মানচিত্র · Rajshahi Zila Parishad</p>{error?<p className="rounded-xl bg-red-50 p-4 text-red-700">{error.message}</p>:<ProjectMap projects={data||[]}/>}</div>;
}

export default function MapPage() {
  return <Suspense fallback={<div role="status" className="p-6 text-sm text-slate-500">Loading…</div>}><MapPageContent /></Suspense>;
}
