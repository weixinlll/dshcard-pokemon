'use strict';
const species=require('./public/data/locales.json').species;
const normalize=value=>String(value||'').normalize('NFKC').toLocaleLowerCase();

// Keep complete names: 小波波 must not also name another partner called 波波.
// Separate mentions remain separate, so naming two partners never picks one
// merely because its name is longer.
function mentionedPartners(mons,text,{includeUid=false}={}) {
 const source=normalize(text),hits=[];
 for(const mon of mons){
  const names=new Set([mon.昵称,species[mon.图鉴编号],...(includeUid?[mon.uid]:[])].filter(Boolean).map(normalize));
  for(const name of names)for(let start=source.indexOf(name);start>=0;start=source.indexOf(name,start+name.length))hits.push({mon,start,end:start+name.length});
 }
 const complete=hits.filter(hit=>!hits.some(other=>other.start<=hit.start&&other.end>=hit.end&&other.end-other.start>hit.end-hit.start));
 return mons.filter(mon=>complete.some(hit=>hit.mon===mon));
}
function appearancePreference(text) {
 if(/非闪光|非异色|普通/u.test(text))return false;
 if(/闪光|异色/u.test(text))return true;
 return undefined;
}
module.exports={mentionedPartners,appearancePreference};
