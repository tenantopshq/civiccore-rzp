"use client";
import {useEffect,useMemo,useRef,useState} from "react";
import type {Map as LeafletMap,LayerGroup} from "leaflet";
import "leaflet/dist/leaflet.css";

type Project={id:string;project_number:string;title:string;project_type:string;status:string;fiscal_year:string|null;location:string|null;latitude:number|null;longitude:number|null;approved_amount:number;progress_percentage:number;expected_completion_date:string|null};
const colors:Record<string,string>={ONGOING:"#2563eb",COMPLETED:"#16a34a",DELAYED:"#dc2626",ON_HOLD:"#d97706",CANCELLED:"#64748b"};
function status(p:Project){return p.status==="ONGOING"&&p.expected_completion_date&&p.expected_completion_date<new Date().toISOString().slice(0,10)?"DELAYED":p.status;}
function mapped(p:Project){return p.latitude!==null&&p.longitude!==null&&Number.isFinite(p.latitude)&&Number.isFinite(p.longitude);}
export default function ProjectMap({projects}:{projects:Project[]}){
 const host=useRef<HTMLDivElement>(null);
 const map=useRef<LeafletMap|null>(null);
 const layer=useRef<LayerGroup|null>(null);
 const [ready,setReady]=useState(false);
 const [error,setError]=useState("");
 const [year,setYear]=useState("ALL"),[type,setType]=useState("ALL"),[state,setStatus]=useState("ALL"),[q,setQ]=useState("");
 const filtered=useMemo(()=>projects.filter(p=>(year==="ALL"||p.fiscal_year===year)&&(type==="ALL"||p.project_type===type)&&(state==="ALL"||status(p)===state)&&[p.title,p.project_number,p.location||""].some(v=>v.toLowerCase().includes(q.trim().toLowerCase()))),[projects,year,type,state,q]);
 const pins=useMemo(()=>filtered.filter(mapped),[filtered]);
 useEffect(()=>{
  let active=true;
  import("leaflet").then(L=>{
   if(!active||!host.current)return;
   const m=L.map(host.current).setView([24.3745,88.6042],10);
   map.current=m;
   L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(m);
   layer.current=L.layerGroup().addTo(m);
   setReady(true);
  }).catch(()=>{if(active)setError("Map could not load. Check your internet connection.");});
  return ()=>{active=false;map.current?.remove();map.current=null;layer.current=null;};
 },[]);
 useEffect(()=>{
  let active=true;
  if(!ready)return;
  import("leaflet").then(L=>{
   if(!active||!map.current||!layer.current)return;
   layer.current.clearLayers();
   const points:[number,number][]=[];
   for(const p of pins){
    const point:[number,number]=[p.latitude!,p.longitude!];points.push(point);
    const color=colors[status(p)]||"#64748b";
    const marker=L.marker(point,{icon:L.divIcon({className:"",html:'<div style="background:'+color+';width:24px;height:24px;border:3px solid white;border-radius:50% 50% 50% 0;transform:rotate(-45deg);box-shadow:0 2px 6px #0006"></div>',iconSize:[24,24],iconAnchor:[12,24]})});
    const card=document.createElement("div");
    const title=document.createElement("strong");title.textContent=p.title;card.append(title);
    for(const value of [p.project_number+" · "+p.project_type,status(p),p.location||"", "Approved: ৳"+Number(p.approved_amount).toLocaleString("en-BD"),"Progress: "+p.progress_percentage+"%"]){const line=document.createElement("div");line.textContent=value;card.append(line);}
    const link=document.createElement("a");link.href="/dashboard/projects/"+encodeURIComponent(p.id);link.textContent="View Project Details →";link.style.cssText="display:block;margin-top:10px;font-weight:bold";card.append(link);
    marker.bindPopup(card).addTo(layer.current);
   }
   if(points.length)map.current.fitBounds(L.latLngBounds(points),{padding:[40,40],maxZoom:14});
   else map.current.setView([24.3745,88.6042],10);
  });
  return ()=>{active=false;};
 },[ready,pins]);
 const years=Array.from(new Set(projects.map(p=>p.fiscal_year).filter((y):y is string=>!!y))).sort().reverse();
 return <div className="space-y-4">
 <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[["Total projects",filtered.length],["Mapped projects",pins.length],["Completed",filtered.filter(p=>p.status==="COMPLETED").length],["Delayed",filtered.filter(p=>status(p)==="DELAYED").length]].map(([label,n])=><div key={label} className="rounded-2xl border border-slate-200 bg-white p-4"><p className="text-sm text-slate-500">{label}</p><strong className="text-2xl">{n}</strong></div>)}</div>
 <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-4">
 { [{label:"Fiscal year",value:year,set:setYear,options:years},{label:"Type",value:type,set:setType,options:["PIC","TENDER"]},{label:"Status",value:state,set:setStatus,options:Object.keys(colors)}].map(f=><label key={f.label} className="text-sm">{f.label}<select className="mt-1 w-full rounded-lg border p-2" value={f.value} onChange={e=>f.set(e.target.value)}><option value="ALL">All</option>{f.options.map(o=><option key={o}>{o}</option>)}</select></label>)}
 <label className="text-sm">Search<input value={q} onChange={e=>setQ(e.target.value)} placeholder="Project name or ID" className="mt-1 w-full rounded-lg border p-2"/></label></div>
 <div className="relative isolate overflow-hidden rounded-2xl border border-slate-200 bg-white"><div ref={host} style={{height:"min(65vh,650px)",minHeight:400}}/>{error&&<p className="p-4 text-red-700">{error}</p>}</div>
 <div className="flex flex-wrap gap-4 text-xs">{Object.entries(colors).map(([label,color])=><span key={label} className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{background:color}}/>{label}</span>)}</div>
 <p className="text-sm text-slate-500">{filtered.length-pins.length} matching projects have no coordinates. Add locations from Update Projects.</p>
 </div>;
}
