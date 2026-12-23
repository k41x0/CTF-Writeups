import fs from 'node:fs/promises';import assert from 'node:assert/strict';
const out=new URL('./dist/',import.meta.url);
const sitemap=await fs.readFile(new URL('sitemap.xml',out),'utf8');
for(const file of ['index.html','about/index.html','editorial-policy/index.html','disclaimer/index.html','404.html']){
 const html=await fs.readFile(new URL(file,out),'utf8');assert.equal((html.match(/<h1(?:\s[^>]*)?>/g)||[]).length,1);assert.match(html,/<title>[^<]+<\/title>/);assert.match(html,/<meta name="description" content="[^"]+"/);assert.match(html,/<main id="main"(?: class="home")?>/);
 const canonical=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];if(file==='404.html'||file==='disclaimer/index.html'){assert.match(html,/content="noindex"/);if(canonical)assert.ok(!sitemap.includes('<loc>'+canonical+'</loc>'));}else{assert.ok(canonical);assert.ok(sitemap.includes('<loc>'+canonical+'</loc>'));}
}
console.log('Initial static output checks passed');

const home=await fs.readFile(new URL('index.html',out),'utf8');
for(const heading of ['Cybersecurity Through Practice','Beyond the Flag','Building the Knowledge Base','Responsible Research']) assert.ok(home.includes('<h2>'+heading+'</h2>'),heading);
assert.match(home,/<title>CTF Writeups &amp; Practical Cybersecurity \| k41<\/title>/);
assert.ok(!home.includes('light-mode'));

for(const file of ['Geist-Variable.ttf','JetBrainsMono-Regular.woff2','Geist-OFL.txt','JetBrainsMono-OFL.txt']) assert.ok((await fs.stat(new URL('assets/fonts/'+file,out))).size>0);
