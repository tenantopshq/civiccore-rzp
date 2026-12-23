"use client";
import Link from "next/link";
import { useState } from "react";
import ProjectSearch from "@/components/reports/project-search";

type Project = { project_id: string; project_number: string; title: string; project_type: string; status: string; fiscal_year: string | null; location: string | null; approved_amount: number; released_amount: number; progress_percentage: number };

export default function ProjectsWorkspace({projects}: {projects: Project[]}) {
 const [year,setYear]=useState("ALL");
 const [type,setType]=useState("ALL");
 const [status,setStatus]=useState("ALL");
 const [keyword,setKeyword]=useState("");
 const years=Array.from(new Set(projects.map(p=>p.fiscal_year).filter((y): y is string=>!!y))).sort().reverse();
 const q=keyword.trim().toLowerCase();
 const filtered=projects.filter(p=>(year==="ALL"||p.fiscal_year===year)&&(type==="ALL"||p.project_type===type)&&(status==="ALL"||p.status===status)&&(!q||[p.title,p.project_number,p.location||""].some(v=>v.toLowerCase().includes(q))));
 return <div>
 <div className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-2 xl:grid-cols-4">
 {([{label:"Fiscal Year",value:year,set:setYear,options:years},{label:"Project Type",value:type,set:setType,options:["PIC","TENDER"]},{label:"Status",value:status,set:setStatus,options:["ONGOING","COMPLETED","ON_HOLD","CANCELLED"]}]).map(f=><label key={f.label} className="text-sm font-medium">{f.label}<select className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3" value={f.value} onChange={e=>{f.set(e.target.value);setKeyword("");}}><option value="ALL">All</option>{f.options.map(o=><option key={o}>{o}</option>)}</select></label>)}
 <ProjectSearch value={keyword} onChange={setKeyword} options={filtered}/>
 <div className="flex items-center gap-4 text-sm"><span>{filtered.length} projects found</span><button type="button" className="text-blue-700" onClick={()=>{setYear("ALL");setType("ALL");setStatus("ALL");setKeyword("");}}>Reset filters</button></div>
 </div>
         <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-5 py-4 font-semibold">Project ID</th>
                  <th className="px-5 py-4 font-semibold">Project</th>
                  <th className="px-5 py-4 font-semibold">Type</th>
                  <th className="px-5 py-4 font-semibold">Approved</th>
                  <th className="px-5 py-4 font-semibold">Released</th>
                  <th className="px-5 py-4 font-semibold">Progress</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((project) => (
                  <tr key={project.project_id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-mono text-xs">{project.project_number}</td>
                    <td className="max-w-xs px-5 py-4 font-medium text-slate-900">{project.title}</td>
                    <td className="px-5 py-4">{project.project_type}</td>
                    <td className="px-5 py-4">৳{Number(project.approved_amount).toLocaleString("en-BD")}</td>
                    <td className="px-5 py-4">৳{Number(project.released_amount).toLocaleString("en-BD")}</td>
                    <td className="px-5 py-4">
                      <div className="w-32">
                        <div className="mb-1 flex justify-between text-xs text-slate-500">
                          <span>{project.progress_percentage}%</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-blue-600" style={{ width: project.progress_percentage + "%" }} />
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">{project.status}</td>
                    <td className="px-5 py-4">
                      <Link href={"/dashboard/projects/" + project.project_id} className="font-semibold text-blue-700 hover:underline">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
                {!filtered.length && (
                  <tr>
                    <td colSpan={8} className="px-5 py-12 text-center text-slate-500">No projects found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
 </div>;
}
