import pages from './page-metadata.json';
declare const __SITE_ORIGIN__:string;
declare const __SITE_INDEXABLE__:boolean;
export function applyPageMetadata(path:string,origin=typeof __SITE_ORIGIN__==='string'?__SITE_ORIGIN__:'',indexable=typeof __SITE_INDEXABLE__==='boolean'?__SITE_INDEXABLE__:false){
 const page=pages[path as keyof typeof pages]??{title:'Page not found — AlgoVision',description:'This page does not exist. Explore AlgoVision’s interactive DSA studios.',index:false};
 document.title=page.title;
 const meta=(attribute:'name'|'property',key:string,value:string)=>{let node=document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);if(!node){node=document.createElement('meta');node.setAttribute(attribute,key);document.head.appendChild(node);}node.content=value;};
 meta('name','description',page.description);meta('name','robots',indexable&&page.index?'index, follow':'noindex, nofollow');
 for(const [key,value] of [['og:title',page.title],['og:description',page.description]])meta('property',key,value);
 meta('name','twitter:title',page.title);meta('name','twitter:description',page.description);
 if(origin){const url=origin+(path==='/'?'/':path);let canonical=document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical);}canonical.href=url;meta('property','og:url',url);}else{document.head.querySelector('link[rel="canonical"]')?.remove();document.head.querySelector('meta[property="og:url"]')?.remove();}
}
/** Preserve bookmarked hash routes while moving hosting to clean Vercel URLs. */
export function legacyLocation(pathname:string,hash:string):string|null{
 if((pathname==='/'||pathname==='/index.html')&&hash.startsWith('#/')){const base='https://algovision.invalid';try{const target=new URL(hash.slice(1),base);if(target.origin===base)return target.pathname+target.search+target.hash;}catch{/* Keep invalid fragments on the current page. */}}
 return null;
}
