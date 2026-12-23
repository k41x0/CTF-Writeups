import {about} from './lib/about.mjs';
import {taxonomy} from './lib/taxonomy.mjs';
import {homepage} from './lib/homepage.mjs';
import {discover,render} from './lib/content.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const here=path.dirname(fileURLToPath(import.meta.url)), root=path.dirname(here), out=path.join(here,'dist');
const origin=new URL(process.env.SITE_ORIGIN||'https://k41x0.github.io');
const base=process.env.SITE_BASE??'/CTF-Writeups';
if(origin.protocol!=='https:'||origin.pathname!=='/'||origin.search||origin.hash||origin.username||origin.password||! /^(?:\/[A-Za-z0-9-]+)*$/.test(base))throw Error('Invalid origin/base');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const url=p=>origin.origin+base+p;
const pages=[
{route:'/',title:'CTF Writeups & Practical Cybersecurity | k41',h1:'CTF Writeups & Practical Cybersecurity',description:'An independent cybersecurity knowledge base by k41 in development, focused on CTF challenges, authorized security labs, technical experiments, and evidence-driven research.',body:'<p>Understand the vulnerability. Question the assumptions. Follow the evidence.</p><p>This knowledge base is being established for authorized CTFs, security labs and technical experiments. No write-ups have been published yet.</p>'},
{route:'/about/',file:'ABOUT-K41.md',title:"CTF Writeups: About k41 — Purpose & Research Philosophy",schema:'AboutPage',description:'Discover the identity, philosophy, and purpose of k41, the creator of CTF-Writeups, and the connection between cybersecurity, knowledge engineering, and AI.'},
{route:'/editorial-policy/',file:'EDITORIAL-POLICY.md',title:'Editorial Policy & Research Standards | CTF-Writeups',description:'Read the publication, evidence, accuracy and responsible disclosure standards for CTF-Writeups.'},
{route:'/disclaimer/',file:'DISCLAIMER.md',title:'Responsible Use & Disclaimer | CTF-Writeups',description:'Understand the authorized use and limitations of practical cybersecurity material.',noindex:true},
{route:'/404.html',title:'Page not found | CTF-Writeups',h1:'Page not found',description:'The requested resource could not be found.',body:'<p>Return to the homepage to find available resources.</p>',noindex:true}];
const cases=await discover(path.join(root,'writeups'));
const list=items=>'<ul>'+items.map(p=>'<li><a href="'+esc(base+p.route)+'">'+esc(p.h1)+'</a><p>'+esc(p.description)+'</p></li>').join('')+'</ul>';
const registry=JSON.parse(await fs.readFile(path.join(here,'taxonomy.json'),'utf8'));
const hubs=taxonomy({registry,cases,base,esc,list});
if(cases.length){
 pages[0].description='An independent cybersecurity knowledge base by k41, documenting CTF challenges, security labs, technical experiments, and evidence-driven research.';
 pages.push({route:'/writeups/',title:'CTF Writeups & Security Labs | k41',h1:'Writeups',description:'Explore published practical cybersecurity case studies.',body:list(cases)+hubs.discovery,schema:'CollectionPage'});
 pages.push(...cases.map(p=>({...p,title:p.title+' | k41',schema:'TechArticle',body:'<p><a href="'+esc(base+'/writeups/')+'">All writeups</a></p>'+p.body+hubs.caseLinks(p.id)})));
}
pages.push(...hubs.pages);
pages[0].body=homepage({base,esc,cases,list,discovery:hubs.discovery});
const ids=new Set();for(const p of pages){if(ids.has(p.route))throw Error('Duplicate route');ids.add(p.route);}

await fs.rm(out,{recursive:true,force:true});await fs.mkdir(path.join(out,'assets'),{recursive:true});
await fs.copyFile(path.join(here,'assets/site.css'),path.join(out,'assets/site.css'));
await fs.cp(path.join(here,'assets/fonts'),path.join(out,'assets/fonts'),{recursive:true});
const nav=pages.filter(p=>['/','/writeups/','/about/','/editorial-policy/','/disclaimer/'].includes(p.route)).map(p=>'<a href="'+esc(base+p.route)+'">'+esc({'/':'Home','/writeups/':'Writeups','/about/':'About','/editorial-policy/':'Standards','/disclaimer/':'Disclaimer'}[p.route])+'</a>').join(' ');
for(const p of pages){
 if(p.file){const lines=(await fs.readFile(path.join(root,p.file),'utf8')).trim().split(/\n\s*\n/);p.h1=lines.shift().replace(/^# /,'');p.body=await render(lines.join('\n\n'));}
 if(p.route==='/about/'){if(p.h1!==p.title)throw Error('About title mismatch');p.body=await about({source:await fs.readFile(path.join(root,p.file),'utf8'),render,base,esc,title:p.title});}
 const canonical=url(p.route), graph={'@context':'https://schema.org','@graph':[{'@type':'WebSite','@id':url('/')+'#website',url:url('/'),name:'CTF-Writeups'},{'@type':p.schema||(p.route==='/about/'?'AboutPage':'WebPage'),'@id':canonical+'#page',url:canonical,name:p.h1,description:p.description,isPartOf:{'@id':url('/')+'#website'},inLanguage:'en'}]};
 if(p.route==='/about/'){graph['@graph'][1].breadcrumb={'@id':canonical+'#breadcrumb'};graph['@graph'].push({'@type':'BreadcrumbList','@id':canonical+'#breadcrumb',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:url('/')},{'@type':'ListItem',position:2,name:'About',item:canonical}]});}
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(p.title)+'</title><meta name="description" content="'+esc(p.description)+'">'+(p.route==='/404.html'?'':'<link rel="canonical" href="'+esc(canonical)+'">')+(p.noindex?'<meta name="robots" content="noindex">':'')+'<meta property="og:title" content="'+esc(p.route==='/'?p.h1:p.title)+'"><meta property="og:description" content="'+esc(p.description)+'"><meta property="og:url" content="'+esc(canonical)+'"><meta property="og:type" content="website"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="'+esc(p.title)+'"><meta name="twitter:description" content="'+esc(p.description)+'"><link rel="stylesheet" href="'+esc(base+'/assets/site.css')+'">'+(p.route==='/404.html'?'':'<script type="application/ld+json">'+JSON.stringify(graph).replaceAll('<','\\u003c')+'</script>')+'</head><body><a class="skip" href="#main">Skip to content</a><header><a href="'+esc(base+'/')+'">CTF-Writeups by k41</a><nav aria-label="Primary">'+(p.route==='/about/'?nav.replace('href="'+esc(base+'/about/')+'"','aria-current="page" href="'+esc(base+'/about/')+'"'):nav)+' <a href="https://github.com/k41x0/CTF-Writeups">GitHub</a></nav></header><main id="main"'+(p.route==='/'?' class="home"':p.route==='/about/'?' class="about"':'')+'>'+(['/','/about/'].includes(p.route)?'':'<h1>'+esc(p.h1)+'</h1>')+p.body+'</main><footer><div><strong>CTF-Writeups / k41</strong><p>An independent practical cybersecurity knowledge project.</p></div><nav aria-label="Footer"><a href="'+esc(base+'/about/')+'">About</a><a href="'+esc(base+'/editorial-policy/')+'">Editorial Policy</a><a href="'+esc(base+'/disclaimer/')+'">Disclaimer</a><a href="https://github.com/k41x0/CTF-Writeups">GitHub</a></nav></footer></body></html>';
 const target=path.join(out,p.route==='/404.html'?'404.html':p.route.slice(1)+'index.html');await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,html);
}
await fs.writeFile(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.filter(p=>!p.noindex).map(p=>'<url><loc>'+esc(url(p.route))+'</loc></url>').join('')+'</urlset>');
await fs.writeFile(path.join(out,'.nojekyll'),'');
await fs.writeFile(path.join(out,'resource-manifest.json'),JSON.stringify(pages.filter(p=>!p.noindex).map(p=>({id:p.id||'page:'+p.route,url:url(p.route),title:p.title,description:p.description,type:p.schema||'WebPage'})),null,2));

