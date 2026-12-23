export async function about({source,render,base,esc,title}){
 const parts=source.trim().split(/^## /m),intro=parts.shift().replace(/^# [^\n]+\n+/,'');
 const labels=['Identity','The meaning','Technical perspectives','Purpose','Human × AI','Core identity'];
 const sections=parts.map((part,i)=>{const n=part.indexOf('\n');return {heading:part.slice(0,n).trim(),body:part.slice(n+1),id:'about-'+(i+1),label:labels[i]};});
 if(sections.length!==labels.length)throw Error('Unexpected About section structure');
 const toc='<nav class="about-toc" aria-label="On this page"><p class="eyebrow">On this page</p><ol>'+sections.map(s=>'<li><a href="#'+s.id+'">'+esc(s.heading)+'</a></li>').join('')+'</ol></nav>';
 const content=await Promise.all(sections.map(async(s,i)=>'<section class="about-section about-section-'+(i+1)+'" aria-labelledby="'+s.id+'"><p class="eyebrow" aria-hidden="true">0'+(i+1)+' / '+esc(s.label)+'</p><h2 id="'+s.id+'">'+esc(s.heading)+'</h2>'+await render(s.body)+'</section>'));
 return '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="'+esc(base+'/')+'">Home</a><span aria-hidden="true">/</span><span aria-current="page">About</span></nav><section class="about-hero" aria-labelledby="about-title"><p class="eyebrow">Identity / Purpose / Philosophy</p><h1 id="about-title">'+esc(title)+'</h1><div class="about-wordmark" aria-hidden="true">k41</div>'+await render(intro)+'</section><div class="about-layout">'+toc+'<div class="about-content">'+content.join('')+'</div></div>';
}
