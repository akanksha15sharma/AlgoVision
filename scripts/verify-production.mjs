import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {pageMetadata} from './site-metadata.mjs';
const root=resolve(import.meta.dirname,'..'),dist=resolve(root,'dist'),read=name=>readFileSync(resolve(dist,name),'utf8');
assert(existsSync(resolve(dist,'index.html')),'Run npm run build before production verification.');
const index=read('index.html'),canonical=index.match(/<link rel="canonical" href="([^"]+)"/),origin=canonical?new URL(canonical[1]).origin:'',indexable=index.includes('content="index, follow"'),config=JSON.parse(readFileSync(resolve(root,'vercel.json'),'utf8'));
assert.equal(config.framework,'vite');assert.equal(config.outputDirectory,'dist');assert.equal(config.trailingSlash,false);
assert(config.installCommand.includes('--include=optional'),'Vercel must install the enhanced graphics packages.');
for(const [path,page] of Object.entries(pageMetadata)){
 const file=path==='/'?'index.html':`${path.slice(1)}/index.html`,html=read(file);
 assert(html.includes(`<title>${page.title.replaceAll('&','&amp;')}</title>`),`Incorrect static title: ${path}`);
 assert(html.includes('name="description"'),'Missing description');assert(html.includes('property="og:image"'),'Missing social preview');assert(html.includes('application/ld+json'),'Missing structured data');assert(!html.includes('PAGE_METADATA'),'Unexpanded metadata template');
 assert(html.includes(`content="${indexable&&page.index?'index, follow':'noindex, nofollow'}"`),`Incorrect robots metadata: ${path}`);
 if(origin)assert(html.includes(`rel="canonical" href="${origin}${path==='/'?'/':path}"`),`Incorrect canonical: ${path}`);
 assert(config.rewrites.some(r=>r.source===path&&r.destination==='/'+file),`Missing route rewrite: ${path}`);
 for(const [,asset] of html.matchAll(/(?:src|href)="(\/assets\/[^\"]+)"/g))assert(existsSync(resolve(dist,asset.slice(1))),`Missing route asset: ${asset}`);
}
assert(config.rewrites.at(-1).source==='/(.*)'&&config.rewrites.at(-1).destination==='/404.html','Unknown routes must use the not-found shell.');
assert(read('404.html').includes('noindex, nofollow'));
for(const file of ['social-preview.png','favicon-32.png','apple-touch-icon.png']){const png=readFileSync(resolve(dist,file));assert.equal(png.subarray(1,4).toString(),'PNG');const expected=file==='social-preview.png'?[1200,630]:file==='favicon-32.png'?[32,32]:[180,180];assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],expected);}
assert(read('favicon.svg').includes('AlgoVision'));
const sitemap=read('sitemap.xml'),robots=read('robots.txt');assert(!sitemap.includes('/dashboard'));
if(origin){for(const [path,page] of Object.entries(pageMetadata))if(page.index)assert(sitemap.includes(`<loc>${origin}${path==='/'?'/':path}</loc>`));}
if(indexable)assert(robots.includes(`Sitemap: ${origin}/sitemap.xml`));else assert(robots.includes('Disallow: /'));
const prohibited=[];function scan(dir){for(const entry of readdirSync(dir,{withFileTypes:true})){if(/^(\.env|node_modules|\.git|credentials|secrets)/.test(entry.name))prohibited.push(entry.name);if(entry.isDirectory())scan(resolve(dir,entry.name));}}scan(dist);assert.deepEqual(prohibited,[]);
console.log(`Production artifacts verified: ${Object.keys(pageMetadata).length} routes, 404 shell, assets, image sizes, metadata, robots, sitemap, and Vercel rewrites. ${origin?'Canonical origin configured.':'No production origin set; indexing is intentionally disabled.'}`);
