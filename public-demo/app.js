import {profiles,rank,draftFor,sources,getListings} from "./model.js";
const el=id=>document.getElementById(id);
const node=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
let profile=profiles[0],selected=null,history=[];
let liveGeneration=0;
for(const p of profiles){const opt=node("option",p.name);opt.value=p.id;el("profile").append(opt);}
function redraw(){
 el("profile-summary").textContent=profile.lines.join(" ");el("skills").replaceChildren(...profile.skills.map(s=>node("li",s)));
 el("matches").replaceChildren(...rank(profile).map(job=>{const b=node("button","");b.className="match";b.type="button";b.setAttribute("aria-pressed",String(selected?.id===job.id));b.append(node("span",job.title),node("span",job.score+"% overlap"));b.addEventListener("click",()=>{selected=job;el("status").textContent="";redraw();});return b;}));
 el("review").hidden=!selected;el("approved").checked=false;el("download").disabled=true;el("track").disabled=true;
 el("selected-job").textContent=selected?selected.title:"Choose a practice job to begin.";
 if(selected){el("draft").textContent=draftFor(profile,selected);el("gaps").textContent="Not evidenced: "+(selected.missing.join(", ")||"None in this fixture")+". No missing skills are added.";}
}
function renderHistory(){el("history").replaceChildren(...(history.length?history.map(h=>node("li",h)): [node("li","No practice applications tracked.")]));}
el("profile").addEventListener("change",()=>{profile=profiles.find(p=>p.id===el("profile").value)||profiles[0];selected=null;el("status").textContent="";redraw();});
el("approved").addEventListener("change",()=>{el("download").disabled=!el("approved").checked;el("track").disabled=!el("approved").checked;});
el("download").addEventListener("click",()=>{if(!selected||!el("approved").checked)return;const url=URL.createObjectURL(new Blob([draftFor(profile,selected)],{type:"text/plain;charset=utf-8"}));const link=node("a","");link.href=url;link.download="fictional-sample-resume.txt";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);el("status").textContent="Sample download requested."});
el("track").addEventListener("click",()=>{if(!selected||!el("approved").checked)return;const record=profile.name+" · "+selected.title+" · Practice only";if(!history.includes(record))history.push(record);renderHistory();el("status").textContent="Practice application tracked. No submission occurred.";});
el("reset").addEventListener("click",()=>{profile=profiles[0];selected=null;history=[];liveGeneration++;el("profile").value=profile.id;el("status").textContent="";el("live-results").replaceChildren();el("live-status").textContent="Not fetched yet.";el("refresh").disabled=false;redraw();renderHistory();});
el("refresh").addEventListener("click",async()=>{const generation=++liveGeneration;el("refresh").disabled=true;el("live-status").textContent="Fetching public providers…";el("live-results").replaceChildren();const results=await Promise.allSettled(sources.map(s=>getListings(s)));if(generation!==liveGeneration)return;const summaries=[];results.forEach((result,i)=>{const source=sources[i];if(result.status==="rejected"){summaries.push(source.name+": unavailable");return;}summaries.push(source.name+": "+result.value.length+" valid listings returned");for(const listing of result.value.slice(0,6)){const li=node("li","");const a=node("a",listing.title);a.href=listing.url;a.target="_blank";a.rel="noopener noreferrer";li.append(a,node("small",listing.source+" · external official listing"));el("live-results").append(li);}});el("live-status").textContent=summaries.join(" | ")+" · showing up to six per provider · checked "+new Date().toLocaleString();el("refresh").disabled=false;});
redraw();renderHistory();
