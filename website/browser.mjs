import {chromium} from 'playwright';
import {createServer} from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import AxeBuilder from '@axe-core/playwright';
const base=process.env.SITE_BASE??'/CTF-Writeups';
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');if(!u.pathname.startsWith(base+'/'))throw Error();let f=u.pathname.slice(base.length+1);if(f.endsWith('/')||!f)f+='index.html';const data=await fs.readFile(path.join('dist',f));res.setHeader('Content-Type',f.endsWith('.css')?'text/css':'text/html');res.end(data);}catch{res.statusCode=404;res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{browser=await chromium.launch();for(const width of [390,1280]){const context=await browser.newContext({viewport:{width,height:900}});const page=await context.newPage();for(const route of ['/','/about/','/editorial-policy/','/disclaimer/']){const response=await page.goto('http://127.0.0.1:'+server.address().port+base+route);assert.equal(response.status(),200);assert.equal(await page.locator('h1').count(),1);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));const a=await new AxeBuilder({page}).analyze();assert.deepEqual(a.violations.map(v=>v.id),[]);}await context.close();}}finally{await browser?.close();server.close();}
