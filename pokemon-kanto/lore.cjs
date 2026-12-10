'use strict';

const fs = require('node:fs');
const path = require('node:path');
const kinds = Object.freeze({species:'图鉴', item:'道具', move:'招式', person:'人物', location:'地点', quest:'委托', event:'剧情'});
const PAGE_SIZE = 16;
const normalize = value => String(value ?? '').normalize('NFKC').trim().toLowerCase().replace(/[\s｜|·]+/gu, '');
let index;
const payloads = new Map();

function contentOf(row) {
  if (row.content !== undefined) return row.content;
  if (!payloads.has(row.file)) {
    const file = path.resolve(__dirname, row.file);
    if (path.dirname(file) !== path.join(__dirname,'lore')) throw Error('百科正文路径无效。');
    payloads.set(row.file, JSON.parse(fs.readFileSync(file, 'utf8')));
  }
  const content = payloads.get(row.file)[row.offset];
  if (typeof content !== 'string') throw Error('百科正文位置不匹配：' + row.title);
  return content;
}

function load() {
  const raw = require('./lore-index.json');
  if (raw.format !== 'dsh-kanto-lore-index/1') throw Error('百科索引格式无效。');
  const byKind = new Map(Object.keys(kinds).map(kind => [kind, []]));
  const titles = new Map(), aliases = new Map(), places = new Map(), byPlace=new Map(), numbers = new Map();
  const rows = [...raw.rows,...require('./lore/journey.cjs').journeyRows()];
  const add = (map,key,row) => {
    if (!key) return;
    if (!map.has(key)) map.set(key,new Set());
    map.get(key).add(row);
  };
  rows.forEach((row,i)=>{
    const group = byKind.get(row.kind);
    row.offset = group.length;
    row.index = i;
    row.aliasKeys = [...new Set(row.aliases.map(normalize))];
    row.keyword = normalize([row.title,row.summary,row.actor,...(row.related||[])].filter(Boolean).join('｜'));
    group.push(row);
    add(titles,normalize(row.title),row);
    add(aliases,normalize(row.title.split('｜').slice(1).join('｜')),row);
    add(aliases,normalize(row.id),row);
    for (const key of row.aliasKeys) add(aliases,key,row);
    if (row.kind==='location') for (const key of row.aliasKeys) add(places,key,row);
    for(const place of row.places||[]){
      if(!byPlace.has(place))byPlace.set(place,[]);
      byPlace.get(place).push(row);
    }
    if (row.kind==='species'||row.kind==='move') {
      for (const key of row.aliasKeys) if (/^#\d+$/u.test(key)) add(numbers,String(Number(key.slice(1))),row);
    }
  });
  for(const row of raw.rows)add(aliases,normalize(row.title),row);
  return {rows,byKind,titles,aliases,places,byPlace,numbers};
}

function locationFilter(index,location) {
  if (!location) return null;
  return new Set([...(index.places.get(normalize(location))||[])].flatMap(row=>row.places));
}

function scope(index,args) {
  const local=locationFilter(index,args.location);
  const ids=Array.isArray(args.focusIds)?args.focusIds.slice(0,12).map(normalize):[];
  const focused=row=>ids.length>0&&(ids.includes(normalize(row.id))||ids.some(id=>row.aliasKeys.includes(id)));
  const matches=row=> (!args.kind||row.kind===args.kind)&&
    (!local||row.places?.some(id=>local.has(id))||focused(row));
  let rows=args.kind?index.byKind.get(args.kind):index.rows;
  if(local&&!ids.length){
    const groups=[...local].map(place=>index.byPlace.get(place)||[]);
    rows=groups.length<=1?groups[0]||[]:
      [...new Set(groups.flat())].sort((a,b)=>a.index-b.index);
  }
  return {matches,rows,visible:row=>matches(row)&&(!row.locked||focused(row)),focused};
}

function numericKey(key) {
  return /^#?\d{1,4}$/u.test(key)?String(Number(key.replace(/^#/u,''))):null;
}

function search(index,key,filter,signal) {
  const exact = index.aliases.get(key);
  const numbered=index.numbers.get(numericKey(key));
  const titled=index.titles.get(key);
  const ranks = new Map();
  for (const row of filter.rows) {
    if (!filter.visible(row)) continue;
    if (exact?.has(row)||numbered?.has(row)||titled?.has(row)) ranks.set(row,0);
    else if(row.aliasKeys.some(alias=>alias.startsWith(key))) ranks.set(row,1);
    else if(row.aliasKeys.some(alias=>alias.includes(key))) ranks.set(row,2);
    else if(row.keyword.includes(key)) ranks.set(row,3);
    else {
      signal?.throwIfAborted?.();
      row.bodyKey ??= normalize(contentOf(row));
      if(row.bodyKey.includes(key))ranks.set(row,4);
    }
  }
  return [...ranks.keys()].sort((a,b)=>ranks.get(a)-ranks.get(b)||Number(filter.focused(b))-Number(filter.focused(a))||a.index-b.index);
}

function result(row,includeBody=false) {
  return {id:row.id,title:row.title,kind:row.kind,summary:row.summary,sources:row.sources,
    ...(row.places ? {location:row.places[0],actor:row.actor,related:row.related} : {}),
    ...(includeBody?{content:contentOf(row)}:{index:row.index})};
}

async function lookup(args = {}, signal) {
  if (!args || typeof args !== 'object' || Array.isArray(args)) throw Error('百科参数须为对象。');
  const action = args.action ?? 'read';
  if (!['read','search','list'].includes(action)) throw Error('action须为read、search或list。');
  if (args.kind !== undefined && !Object.hasOwn(kinds,args.kind)) throw Error('kind不在百科分类中。');
  const page = args.page ?? 1;
  if (!Number.isSafeInteger(page) || page < 1) throw Error('页码须为从1开始的正整数。');
  const key = typeof args.query === 'string' ? normalize(args.query) : '';
  if (action !== 'list' && (!key || args.query.length > 100)) throw Error('请输入不超过100字的查询。');
  signal?.throwIfAborted?.();
  index ??= load();
  const filter = scope(index,args);
  if (action === 'read') {
    let matches = [];
    const title=index.titles.get(key),alias=index.aliases.get(key);
    for (const backed of [[...(title||[])].some(row=>row.kind==='person')?alias:title,alias,index.numbers.get(numericKey(key))]) {
      matches = [...(backed||[])].filter(filter.matches);
      if (matches.length) break;
    }
    if (!matches.length) matches = search(index,key,filter,signal);
    if (matches.length === 1) return {status:'found',total:1,results:[result(matches[0],true)]};
    return {status:matches.length?'ambiguous':'missing',total:matches.length,results:matches.slice(0,12).map(row=>result(row))};
  }
  const matches = action === 'search' ? search(index,key,filter,signal) : filter.rows.filter(filter.visible);
  return {status:matches.length?'found':'missing',total:matches.length,page,pageSize:PAGE_SIZE,
    results:matches.slice((page-1)*PAGE_SIZE,page*PAGE_SIZE).map(row=>result(row))};
}

function attachLoreTool(ctx) {
  return require('./lore-tool.cjs').attachLoreTool(ctx);
}

module.exports = {lookup, attachLoreTool, kinds};
