import {chromium} from "../frontend/node_modules/playwright/index.mjs";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
const files={"/":"index.html","/app.js":"app.js","/model.js":"model.js","/styles.css":"styles.css"};
const server=createServer(async(req,res)=>{const name=files[req.url];if(!name){res.writeHead(404).end();return;}res.setHeader("Content-Type",name.endsWith(".js")?"text/javascript":name.endsWith(".css")?"text/css":"text/html");res.end(await readFile(new URL(name,import.meta.url)));});
await new Promise(r=>server.listen(0,"127.0.0.1",r));
let browser;
try{
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:["--no-sandbox"]});
 const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});const errors=[];page.on("pageerror",e=>errors.push(e.message));
 const requests=[];await page.route("https://boards-api.greenhouse.io/**",r=>{requests.push(r.request().url());return r.fulfill({json:{jobs:[{title:"Live fixture",absolute_url:"https://canonical.com/careers/1"},{title:"Untrusted",absolute_url:"javascript:alert(1)"}]}});});await page.route("https://api.lever.co/**",r=>{requests.push(r.request().url());return r.fulfill({status:503,body:"Service unavailable"});});
 await page.goto("http://127.0.0.1:"+server.address().port+"/");assert.equal(requests.length,0);assert.equal(await page.locator('input[type=file],input[type=password],textarea').count(),0);
 assert.equal(await page.locator("#matches button").count(),3);await page.getByRole("button",{name:/Quality Engineering Lead/}).click();assert.equal(await page.locator("#track").isDisabled(),true);await page.locator("#approved").check();assert.equal(await page.locator("#track").isEnabled(),true);
 const download=page.waitForEvent("download");await page.locator("#download").click();assert.equal((await download).suggestedFilename(),"fictional-sample-resume.txt");await page.locator("#track").click();await page.locator("#track").click();assert.equal(await page.locator("#history li").count(),1);assert.match(await page.locator("#history").innerText(),/Practice only/);
 await page.locator("#profile").selectOption("frontend");assert.equal(await page.locator("#review").isHidden(),true);assert.match(await page.locator("#matches button").first().innerText(),/Frontend Engineer/);
 await page.locator("#refresh").click();await page.waitForFunction(()=>document.querySelector("#live-status").textContent.includes("unavailable"));assert.equal(requests.length,2);assert.equal(await page.locator("#live-results a").count(),1);assert.match(await page.locator("#live-status").innerText(),/1 valid listings/);
 await page.locator("#reset").click();assert.match(await page.locator("#history").innerText(),/No practice applications/);assert.equal(await page.locator("#live-results a").count(),0);
 assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);
 await page.setViewportSize({width:1280,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.screenshot({path:"/tmp/jobpulse-demo-preview.png",fullPage:true});
 console.log("Browser checks passed: approval gate, download, duplicate prevention, profile reset, mixed feed outcomes, no storage, mobile/desktop layout.");
}finally{await browser?.close();await new Promise(r=>server.close(r));}
