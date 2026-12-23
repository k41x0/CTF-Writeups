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
{route:'/',title:'CTF Writeups & Practical Cybersecurity Knowledge Base | k41',h1:'CTF Writeups & Practical Cybersecurity Knowledge Base',description:'CTF-Writeups by k41 is a practical cybersecurity knowledge base in development, focused on authorized labs, technical reasoning and evidence.',body:'<p>Understand the vulnerability. Question the assumptions. Follow the evidence.</p><p>This knowledge base is being established for authorized CTFs, security labs and technical experiments. No write-ups have been published yet.</p>'},
{route:'/about/',file:'ABOUT-K41.md',title:'About CTF-Writeups | k41',description:'Learn about the purpose and scope of the CTF-Writeups practical cybersecurity knowledge project.'},
{route:'/editorial-policy/',file:'EDITORIAL-POLICY.md',title:'Editorial Policy & Research Standards | CTF-Writeups',description:'Read the publication, evidence, accuracy and responsible disclosure standards for CTF-Writeups.'},
{route:'/disclaimer/',file:'DISCLAIMER.md',title:'Responsible Use & Disclaimer | CTF-Writeups',description:'Understand the authorized use and limitations of practical cybersecurity material.',noindex:true},
{route:'/404.html',title:'Page not found | CTF-Writeups',h1:'Page not found',description:'The requested resource could not be found.',body:'<p>Return to the homepage to find available resources.</p>',noindex:true}];
const cases=await discover(path.join(root,'writeups'));
const list=items=>'<ul>'+items.map(p=>'<li><a href="'+esc(base+p.route)+'">'+esc(p.h1)+'</a><p>'+esc(p.description)+'</p></li>').join('')+'</ul>';
if(cases.length){
 pages[0].body='<p>Understand the vulnerability. Question the assumptions. Follow the evidence.</p><p>Explore authorized practical cybersecurity investigations.</p>'+list(cases);
 pages.push({route:'/writeups/',title:'CTF Writeups & Security Labs | k41',h1:'Writeups',description:'Explore published practical cybersecurity case studies.',body:list(cases),schema:'CollectionPage'});
 pages.push(...cases.map(p=>({...p,title:p.title+' | k41',schema:'TechArticle',body:'<p><a href="'+esc(base+'/writeups/')+'">All writeups</a></p>'+p.body})));
}
const ids=new Set();for(const p of pages){if(ids.has(p.route))throw Error('Duplicate route');ids.add(p.route);}

await fs.rm(out,{recursive:true,force:true});await fs.mkdir(path.join(out,'assets'),{recursive:true});
await fs.copyFile(path.join(here,'assets/site.css'),path.join(out,'assets/site.css'));
const nav=pages.filter(p=>['/','/writeups/','/about/','/editorial-policy/','/disclaimer/'].includes(p.route)).map(p=>'<a href="'+esc(base+p.route)+'">'+esc(p.route==='/'?'Home':p.route.split('/')[1].replaceAll('-',' '))+'</a>').join(' ');
for(const p of pages){
 if(p.file){const lines=(await fs.readFile(path.join(root,p.file),'utf8')).trim().split(/\n\s*\n/);p.h1=lines.shift().replace(/^# /,'');p.body=await render(lines.join('\n\n'));}
 const canonical=url(p.route), graph={'@context':'https://schema.org','@graph':[{'@type':'WebSite','@id':url('/')+'#website',url:url('/'),name:'CTF-Writeups by k41'},{'@type':p.schema||(p.route==='/about/'?'AboutPage':'WebPage'),'@id':canonical+'#page',url:canonical,name:p.h1,description:p.description,isPartOf:{'@id':url('/')+'#website'},inLanguage:'en'}]};
 const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(p.title)+'</title><meta name="description" content="'+esc(p.description)+'">'+(p.route==='/404.html'?'':'<link rel="canonical" href="'+esc(canonical)+'">')+(p.noindex?'<meta name="robots" content="noindex">':'')+'<meta property="og:title" content="'+esc(p.title)+'"><meta property="og:description" content="'+esc(p.description)+'"><meta property="og:url" content="'+esc(canonical)+'"><meta property="og:type" content="website"><meta name="twitter:card" content="summary"><meta name="twitter:title" content="'+esc(p.title)+'"><meta name="twitter:description" content="'+esc(p.description)+'"><link rel="stylesheet" href="'+esc(base+'/assets/site.css')+'">'+(p.route==='/404.html'?'':'<script type="application/ld+json">'+JSON.stringify(graph).replaceAll('<','\\u003c')+'</script>')+'</head><body><a class="skip" href="#main">Skip to content</a><header><a href="'+esc(base+'/')+'">CTF-Writeups by k41</a><nav aria-label="Primary">'+nav+'</nav></header><main id="main"><h1>'+esc(p.h1)+'</h1>'+p.body+'</main><footer>k41 · Authorized practical cybersecurity</footer></body></html>';
 const target=path.join(out,p.route==='/404.html'?'404.html':p.route.slice(1)+'index.html');await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,html);
}
await fs.writeFile(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+pages.filter(p=>!p.noindex).map(p=>'<url><loc>'+esc(url(p.route))+'</loc></url>').join('')+'</urlset>');
await fs.writeFile(path.join(out,'.nojekyll'),'');
await fs.writeFile(path.join(out,'resource-manifest.json'),JSON.stringify(pages.filter(p=>!p.noindex).map(p=>({id:p.id||'page:'+p.route,url:url(p.route),title:p.title,description:p.description,type:p.schema||'WebPage'})),null,2));

