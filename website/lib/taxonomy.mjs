// Explicit editorial eligibility: a registered hub needs original scope and matching published cases.
const dimensions={categories:'category',platforms:'platform',techniques:'techniques'};
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export function taxonomy({registry,cases,base,esc,list}){
 const pages=[], memberships=new Map(cases.map(c=>[c.id,[]])), groups=[];
 const link=(p)=>'<a href="'+esc(base+p.route)+'">'+esc(p.h1)+'</a>';
 for(const [dimension,field] of Object.entries(dimensions)){
  const records=registry[dimension];if(!Array.isArray(records))throw Error('Missing taxonomy dimension '+dimension);
  const hubs=[],seen=new Set();
  for(const r of records){
   if(typeof r.slug!=='string'||!slug.test(r.slug)||seen.has(r.slug)||!['label','description','scope'].every(k=>typeof r[k]==='string'&&r[k].trim()))throw Error('Invalid taxonomy entry '+dimension);
   seen.add(r.slug);
   const members=cases.filter(c=>Array.isArray(c[field])?c[field].includes(r.slug):c[field]===r.slug);
   if(!members.length)continue;
   const p={route:'/'+dimension+'/'+r.slug+'/',h1:r.label+' Writeups',title:r.label+' Writeups | k41',description:r.description,schema:'CollectionPage',body:'<p>'+esc(r.scope)+'</p><h2>Published investigations</h2>'+list(members)+'<p><a href="'+esc(base+'/'+dimension+'/')+'">Explore '+dimension+'</a></p>'};
   hubs.push(p);for(const c of members)memberships.get(c.id).push(p);
  }
  if(!hubs.length)continue;
  hubs.sort((a,b)=>a.route.localeCompare(b.route));
  const label=dimension[0].toUpperCase()+dimension.slice(1);
  const index={route:'/'+dimension+'/',h1:'Explore by '+({categories:'Category',platforms:'Platform',techniques:'Technique'}[dimension]),title:'Cybersecurity '+label+' | k41',description:'Explore published practical cybersecurity investigations by '+dimension+'.',schema:'CollectionPage',body:'<p>Browse the available '+dimension+' represented in published investigations.</p>'+list(hubs)};
  pages.push(index,...hubs);groups.push({index,hubs});
 }
 const discovery=groups.map(({index,hubs})=>'<section class="home-section"><h2>'+esc(index.h1)+'</h2><ul class="taxonomy-links">'+hubs.map(p=>'<li>'+link(p)+'</li>').join('')+'</ul><p>'+link(index)+'</p></section>').join('');
 return {pages,discovery,caseLinks:id=>{const links=memberships.get(id)||[];return links.length?'<section><h2>Explore related knowledge</h2><ul class="taxonomy-links">'+links.map(p=>'<li>'+link(p)+'</li>').join('')+'</ul></section>':'';}};
}
