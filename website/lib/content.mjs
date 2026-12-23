import fs from 'node:fs/promises';
import path from 'node:path';
import {unified} from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
export const render=async text=>String(await unified().use(remarkParse).use(remarkGfm).use(remarkRehype).use(rehypeSlug).use(rehypeStringify).process(text));
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export async function discover(dir){
 const result=[];
 async function walk(d){for(const e of (await fs.readdir(d,{withFileTypes:true})).sort((a,b)=>a.name.localeCompare(b.name))){
 const f=path.join(d,e.name);if(e.isSymbolicLink())throw Error('Symlink forbidden: '+f);if(e.isDirectory())await walk(f);else if(e.name.endsWith('.md')){
 const text=await fs.readFile(f,'utf8');const m=text.match(/^---\n([\s\S]*?)\n---\n([\s\S]+)$/);if(!m)throw Error('JSON frontmatter required: '+f);const x=JSON.parse(m[1]);
 for(const k of ['id','title','description','slug','platform','category','activity_type','author','language','verification_status','publication_status'])if(typeof x[k]!=='string'||!x[k].trim())throw Error('Missing '+k+' in '+f);
 if(!/^ctf-[0-9]{6,}$/.test(x.id)||![x.slug,x.platform,x.category].every(v=>slug.test(v))||x.language!=='en'||x.publication_status!=='published'||x.verification_status!=='verified'||x.type!=='writeup')throw Error('Invalid publication metadata: '+f);
 for(const k of ['techniques','concepts','cwe','related_cves','tools'])if(!Array.isArray(x[k])||x[k].some(v=>typeof v!=='string'||!v.trim()))throw Error('Invalid '+k);
 for(const k of ['published_at','verified_at','modified_at'])if((k!=='modified_at'||x[k]!=null)&&(!/^\d{4}-\d{2}-\d{2}$/.test(x[k])||!Number.isFinite(Date.parse(x[k]))||new Date(x[k]).toISOString().slice(0,10)!==x[k]))throw Error('Invalid date '+k);
 if(/^# /m.test(m[2]))throw Error('Body must not contain H1');
 result.push({...x,route:'/writeups/'+x.platform+'/'+x.slug+'/',h1:x.title,body:await render(m[2])});
 }else if(e.name!=='.gitkeep')throw Error('Unsupported corpus asset: '+f);}}
 await walk(dir);for(const k of ['id','route'])if(new Set(result.map(x=>x[k])).size!==result.length)throw Error('Duplicate '+k);return result;
}
