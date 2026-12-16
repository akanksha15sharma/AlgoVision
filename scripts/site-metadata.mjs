import {readFileSync} from 'node:fs';
export const pageMetadata=JSON.parse(readFileSync(new URL('../src/app/page-metadata.json',import.meta.url),'utf8'));
export function deploymentMetadata(env){
 const explicit=env.SITE_URL?.trim(),domain=(env.VERCEL_PROJECT_PRODUCTION_URL||env.VITE_VERCEL_PROJECT_PRODUCTION_URL)?.trim();
 let origin='';
 if(explicit||domain){const url=new URL(explicit||`https://${domain}`);if(url.protocol!=='https:'||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('SITE_URL must be a public HTTPS origin without a path, credentials, query, or fragment.');origin=url.origin;}
 return {origin,indexable:Boolean(origin)&&(!env.VERCEL_ENV||env.VERCEL_ENV==='production')};
}
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function headMarkup(path,site){
 const page=pageMetadata[path]??{title:'Page not found — AlgoVision',description:'This page does not exist. Explore AlgoVision’s interactive DSA studios.',index:false};
 const url=site.origin?`${site.origin}${path==='/'?'/':path}`:'',image=site.origin?`${site.origin}/social-preview.png`:'/social-preview.png';
 return `<title>${escape(page.title)}</title>
<meta name="description" content="${escape(page.description)}" />
<meta name="robots" content="${site.indexable&&page.index?'index, follow':'noindex, nofollow'}" />
${url?`<link rel="canonical" href="${escape(url)}" />\n<meta property="og:url" content="${escape(url)}" />`:''}
<meta property="og:type" content="website" />
<meta property="og:site_name" content="AlgoVision" />
<meta property="og:locale" content="en_US" />
<meta property="og:title" content="${escape(page.title)}" />
<meta property="og:description" content="${escape(page.description)}" />
<meta property="og:image" content="${escape(image)}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="AlgoVision — interactive algorithms, data structures, and practice" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escape(page.title)}" />
<meta name="twitter:description" content="${escape(page.description)}" />
<meta name="twitter:image" content="${escape(image)}" />
<meta name="twitter:image:alt" content="AlgoVision — interactive algorithms, data structures, and practice" />
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'WebApplication',name:'AlgoVision',description:pageMetadata['/'].description,applicationCategory:'EducationalApplication',operatingSystem:'Web',isAccessibleForFree:true,...(site.origin?{url:`${site.origin}/`}:{})}).replace(/</g,'\\u003c')}</script>`;
}
export function metadataPlugin(site){return {
 name:'algovision-page-metadata',enforce:'post',
 transformIndexHtml(html){return html.replace('<!-- PAGE_METADATA -->',`<!-- SEO_START -->${headMarkup('/',site)}<!-- SEO_END -->`);},
 generateBundle(_options,bundle){
  const index=bundle['index.html'];if(index?.type!=='asset')throw Error('Missing built index.html for page metadata generation.');
  const template=String(index.source),replace=path=>template.replace(/<!-- SEO_START -->[\s\S]*?<!-- SEO_END -->/,`<!-- SEO_START -->${headMarkup(path,site)}<!-- SEO_END -->`);
  for(const path of Object.keys(pageMetadata).filter(p=>p!=='/'))this.emitFile({type:'asset',fileName:`${path.slice(1)}/index.html`,source:replace(path)});
  this.emitFile({type:'asset',fileName:'404.html',source:replace('/404')});
  const urls=Object.entries(pageMetadata).filter(([,p])=>p.index).map(([path])=>`<url><loc>${escape(site.origin+(path==='/'?'/':path))}</loc></url>`).join('');
  this.emitFile({type:'asset',fileName:'sitemap.xml',source:`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${site.origin?urls:''}</urlset>`});
  this.emitFile({type:'asset',fileName:'robots.txt',source:site.indexable?`User-agent: *\nAllow: /\nSitemap: ${site.origin}/sitemap.xml\n`:'User-agent: *\nDisallow: /\n'});
 }
};}

export function environmentMetadata(){return deploymentMetadata({SITE_URL:process.env.SITE_URL,VERCEL_PROJECT_PRODUCTION_URL:process.env.VERCEL_PROJECT_PRODUCTION_URL,VITE_VERCEL_PROJECT_PRODUCTION_URL:process.env.VITE_VERCEL_PROJECT_PRODUCTION_URL,VERCEL_ENV:process.env.VERCEL_ENV});}
