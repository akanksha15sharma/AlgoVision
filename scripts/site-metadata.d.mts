import type {Plugin} from 'vite';
export type SiteMetadata={origin:string;indexable:boolean};
export const pageMetadata:Record<string,{title:string;description:string;index:boolean}>;
export function deploymentMetadata(env:Record<string,string|undefined>):SiteMetadata;
export function headMarkup(path:string,site:SiteMetadata):string;
export function metadataPlugin(site:SiteMetadata):Plugin;

export function environmentMetadata():SiteMetadata;
