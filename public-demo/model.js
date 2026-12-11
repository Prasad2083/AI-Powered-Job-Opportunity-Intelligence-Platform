export const profiles = [
 {id:"qe",name:"Alex Morgan — Quality Engineer",skills:["Java","Playwright","API testing","SQL","CI/CD"],lines:["Built Java automation suites and API regression tests.","Created Playwright browser tests for critical workflows.","Validated SQL records and integrated checks into CI/CD."]},
 {id:"frontend",name:"Taylor Chen — Frontend Engineer",skills:["React","JavaScript","Accessibility","CI/CD"],lines:["Developed React interfaces with JavaScript.","Validated accessibility and responsive layouts.","Automated delivery checks in CI/CD."]}
];
export const jobs = [
 {id:"qe-lead",title:"Quality Engineering Lead",skills:["Java","Playwright","API testing","CI/CD","Leadership"]},
 {id:"backend",title:"Backend Test Engineer",skills:["Java","SQL","API testing","Kafka"]},
 {id:"ui",title:"Frontend Engineer",skills:["React","JavaScript","Accessibility","TypeScript"]}
];
export function rank(profile) {
 return jobs.map(job=>{const matched=job.skills.filter(s=>profile.skills.includes(s));return {...job,matched,missing:job.skills.filter(s=>!matched.includes(s)),score:Math.round(100*matched.length/job.skills.length)};}).sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title));
}
export function draftFor(profile,job) {
 const evidence=profile.lines.filter(line=>job.matched.some(skill=>line.toLowerCase().includes(skill.toLowerCase()) || (skill==="API testing" && line.includes("API regression"))));
 return [profile.name,"Fictional sample — not for submission","",...evidence,"","Original fictional profile:",...profile.lines].join("\n");
}
export const sources = [
 {name:"Greenhouse · Canonical",url:"https://boards-api.greenhouse.io/v1/boards/canonical/jobs",host:"canonical.com",kind:"greenhouse"},
 {name:"Lever · Caseware",url:"https://api.lever.co/v0/postings/caseware?mode=json&limit=100",host:"jobs.lever.co",kind:"lever"}
];
export function parseListings(source,payload) {
 const list=source.kind==="greenhouse"?payload?.jobs:payload;
 if(!Array.isArray(list))throw new Error("Unexpected feed");
 return list.flatMap(j=>{const title=source.kind==="greenhouse"?j?.title:j?.text;const raw=source.kind==="greenhouse"?j?.absolute_url:j?.hostedUrl;
 if(typeof title!=="string"||!title.trim()||typeof raw!=="string")return [];
 try{const url=new URL(raw);const allowed=source.kind==="greenhouse"?["canonical.com","www.canonical.com","boards.greenhouse.io","job-boards.greenhouse.io"].includes(url.hostname):url.hostname===source.host;
 if(url.protocol!=="https:"||url.username||url.password||!allowed)return [];
 return [{title:title.slice(0,200),url:url.href,source:source.name}];}catch{return [];}
 });
}
export async function getListings(source, fetcher=fetch) {
 const response=await fetcher(source.url,{credentials:"omit",referrerPolicy:"no-referrer",redirect:"error",signal:AbortSignal.timeout(12000)});
 if(!response.ok)throw new Error("Provider unavailable");
 return parseListings(source,await response.json());
}
