import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const out=new URL('./dist/',import.meta.url);
const sitemap=await fs.readFile(new URL('sitemap.xml',out),'utf8');
for(const file of ['index.html','about/index.html','editorial-policy/index.html','disclaimer/index.html','404.html']){
 const html=await fs.readFile(new URL(file,out),'utf8');assert.equal((html.match(/<h1(?:\s[^>]*)?>/g)||[]).length,1);assert.match(html,/<title>[^<]+<\/title>/);assert.match(html,/<meta name="description" content="[^"]+"/);assert.match(html,/<main id="main"(?: class="(?:home|about)")?>/);
 const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];if(file==='404.html'||file==='disclaimer/index.html'){assert.match(html,/content="noindex"/);if(canonical)assert.ok(!sitemap.includes('<loc>'+canonical+'</loc>'));}else{assert.ok(canonical);assert.ok(sitemap.includes('<loc>'+canonical+'</loc>'));}
}
console.log('Initial static output checks passed');

const home=await fs.readFile(new URL('index.html',out),'utf8');
for(const heading of ['Cybersecurity Through Practice','Beyond the Flag','Building the Knowledge Base','Responsible Research']) assert.ok(home.includes('<h2>'+heading+'</h2>'),heading);
assert.match(home,/<title>CTF Writeups &amp; Practical Cybersecurity \| k41<\/title>/);
assert.ok(!home.includes('light-mode'));

for(const file of ['Geist-Variable.ttf','JetBrainsMono-Regular.woff2','Geist-OFL.txt','JetBrainsMono-OFL.txt']) assert.ok((await fs.stat(new URL('assets/fonts/'+file,out))).size>0);

const about=await fs.readFile(new URL('about/index.html',out),'utf8');
const aboutTitle='CTF Writeups: About k41 — Purpose &amp; Research Philosophy';
assert.ok(about.includes('<title>'+aboutTitle+'</title>'));assert.ok(about.includes('<h1 id="about-title">'+aboutTitle+'</h1>'));
assert.ok(!about.includes('As a Full-Spectrum LLM Engineer'));
for(let i=1;i<=6;i++){assert.ok(about.includes('id="about-'+i+'"'));assert.ok(about.includes('href="#about-'+i+'"'));}
const aboutGraph=JSON.parse(about.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1]);
assert.ok(aboutGraph['@graph'].some(n=>n['@type']==='AboutPage'));assert.ok(aboutGraph['@graph'].some(n=>n['@type']==='BreadcrumbList'));
