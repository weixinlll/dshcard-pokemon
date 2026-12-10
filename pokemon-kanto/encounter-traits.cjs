'use strict';

const KEYS=['hp','atk','def','spa','spd','spe'];
// Only the player's encounter clause supplies overrides. A shiny partner
// mentioned before “遇到” must not change the wild opponent.
function parse(text=''){
 const normalized=String(text).normalize('NFKC');
 const cues=[...normalized.matchAll(/遇到|遇见|遭遇|碰到|碰见|发现野生|寻找|搜寻|野生(?:宝可梦|精灵)?/gu)];
 const cue=cues[0];if(!cue)return {};
 const clause=normalized.slice(cue.index).split(/[。！？;；\n]/u)[0];
 const traits={};
 if(/(?:非闪光|不(?:是)?闪光|普通|non[- ]?shiny)/iu.test(clause))traits.shiny=false;
 else if(/闪光|异色|\bshiny\b/iu.test(clause))traits.shiny=true;
 if(/(?:6\s*[vV]|六\s*[vV]|(?:全|全部|六项)(?:个体值)?\s*(?:为|是|均为|都为)?\s*31|个体值\s*(?:全满|拉满))/u.test(clause))traits.ivs=Object.fromEntries(KEYS.map(key=>[key,31]));
 return traits;
}
function validate(value={}){
 const traits={};
 if(value.shiny!==undefined){if(typeof value.shiny!=='boolean')throw Error('闪光设定必须为是或否。');traits.shiny=value.shiny;}
 if(value.ivs!==undefined){
  if(!value.ivs||typeof value.ivs!=='object'||Array.isArray(value.ivs))throw Error('个体值设定无效。');
  traits.ivs={};for(const [key,n] of Object.entries(value.ivs)){
   if(!KEYS.includes(key)||!Number.isInteger(n)||n<0||n>31)throw Error('野生宝可梦个体值必须为0至31。');
   traits.ivs[key]=n;
  }
 }
 return traits;
}
module.exports={parse,validate};
