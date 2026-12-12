/* Field studies for Kanto. Coordinates are in pixels on a 240 × 136 cel.
   Draw each study on a transparent cel so the same art works on a receipt,
   around a battle sprite, and against the workbench's painted backdrop. */
(function (root) {
  'use strict';
  const studies = [
    // key, collectible, scene, ink, body, light, accent, setting, chapter reward
    ['press','旅行植物压册','press','#424f4a','#779b78','#f8edbd','#dc8c8a','woods','oak-open-field'],
    ['pulley','山口救援滑轮','pulley','#404a51','#7c9496','#ffe5ac','#ea986e','cave','victoryroad-safety-rope'],
    ['flag','码头双旗语','flag','#3d5061','#6993a8','#fff0c2','#ea916c','coast','vermilion-harbor-triage'],
    ['parcel','带错的行李箱','parcel','#58424b','#b78c70','#f6dfb2','#80aaa0','coast','rocket-cargo-ledger'],
    ['meter','红莲指针表','meter','#43445a','#839998','#ffe4b0','#e89972','cave','scientist-cinnabar-recovery'],
    ['boot','桥边的小脚印','boot','#48535b','#b28c6d','#ffe6bd','#94b6aa','woods','sevii-second-step'],
    ['compass','晨星航标','compass','#293f67','#629eb9','#fff3bb','#eaa956','coast',''],
    ['herb','解毒草的夜露','fern','#214a51','#54af87','#e8ffd4','#f4b16f','woods','viridian-poison-study'],
    ['tide','白浪里的救生结','breaker','#234572','#378eab','#e6fff2','#ff9874','coast','route19-tide-rescue'],
    ['helix','岩层里的螺旋','fossil','#584257','#ba8362','#fff1c0','#66c5be','cave','mtmoon-fossil-witness'],
    ['lamp','借火的引魂灯','lantern','#423859','#916ab8','#ffebba','#ff996c','night','lavender-tower-lanterns'],
    ['switch','失而复明的电路','circuit','#273955','#539da5','#fff6af','#ff9965','cave','powerplant-grid-witness'],
    ['lotus','种子醒来那天','lotus','#315858','#6cae84','#fff1c6','#ff96a1','woods','erika-seed-bank'],
    ['bells','窗外第三声','bells','#474678','#9290c1','#ffedb0','#e59678','night','sevii-windows'],
    ['frost','冰窟留声','frost','#334575','#69b6d3','#efffff','#c6a3ec','cave','sevii-ice-names'],
    ['lock','西尔佛的黄铜钥匙','clock','#423854','#aa7247','#ffe3a2','#77c9bc','cave','ash-silph-rescue'],
    ['tracks','月下寻踪','tracks','#403d65','#9582ad','#ffedbb','#79c6bd','night','hiker-mtmoon-footprints'],
    ['beacon','炉心试火','flame','#56354e','#e16c44','#fff5b7','#f6b254','cave','blaine-community-lab'],
    ['silk','花圃的搬运队','moth','#444368','#81bcb3','#ffedca','#df8da9','woods','gentleman-garden-ecology'],
    ['echo','桥墩下的回音','sonar','#254a60','#55a8ae','#e9ffd7','#efbb70','coast','cerulean-waterline-test'],
    ['flying','顺风的路标','feather','#334d68','#6da7b0','#f9f1c6','#e59c70','coast','ash-path-notes'],
    ['embers','熬过火候的晚餐','hearth','#513647','#c46745','#ffefaf','#9bc389','woods','cinnabar-fire'],
    ['veil','替身藏进叶丛','veil','#3b405c','#7487aa','#dcf7de','#cfa1cf','woods','koga-no-trace-camp'],
    ['koi','镜湖双鲤','koi','#284d69','#4d96a0','#fef1d4','#ee906a','coast','misty-water-memory'],
    ['whale','雾灯星鲸','whale','#313c6a','#78a1c0','#fff2c6','#91dbd5','night',''],
    ['wings','双羽同行','wings','#514466','#b388a4','#fff0d5','#83c7bf','night','']
  ];
  const profiles = Object.fromEntries(studies.map(([key,name,scene,ink,body,light,accent,setting,quest]) =>
    [key,{key,name,scene,ink,colors:[body,light,accent],setting,quest}]));
  const legacy = {'journey-firstlight':'compass','journey-forestcare':'herb','original-koi':'koi','original-starsea':'whale','bond-canopy':'wings'};
  const existing = {compass:'journey-firstlight',herb:'journey-forestcare',koi:'original-koi',whale:'original-starsea',wings:'kfx-160'};
  const local = new Set(['viridian-poison-study','cinnabar-fire']);
  // Small, transparent 7×7 stamps. The digits select body, highlight and accent.
  const stamps = {
    leaf:  ['0000111','0011221','0112210','0121100','0213100','2100000','3000000'],
    paw:   ['0010100','1010101','1000001','0002000','0012100','0111110','0010100'],
    ball:  ['0011100','0121110','1111111','3302033','2222222','0222220','0033300'],
    moon:  ['0011100','0120000','1200030','1200323','1220030','0122210','0011100'],
    drop:  ['0001000','0011100','0011100','0121110','0121130','0111330','0013300'],
    star:  ['0001000','0011100','1112111','0122210','0012100','0110110','0300030'],
    ember: ['0000100','0011100','1011100','1113110','1132311','0132310','0011100'],
    bud:   ['0001000','0311130','0312130','0011100','0003000','0333030','0003300'],
    stone: ['0011100','0121210','1211121','3112113','0311130','0031300','0003000'],
    wave:  ['0000000','0002220','0021102','0211000','2111202','1311121','0033300'],
    note:  ['0001120','0112210','0100010','0100010','1100110','2100210','3000000'],
    heart: ['0110110','1211121','1111111','3111113','0311130','0031300','0003000'],
    bell:  ['0003000','0011100','0121110','0121110','0111110','2222222','0003000'],
    mail:  ['0000000','1111111','1211121','1123211','1221221','1111111','0000000'],
    bolt:  ['0000110','0001200','0012000','0122210','0002100','0021000','0110000'],
    wing:  ['0000012','0001122','0012210','0122220','1121100','1222000','3000000'],
    crown: ['0002000','2011102','1111111','0131310','0112110','0222220','0000000']
  };
  // One small bitmap per collectible, even while the player drags the color picker.
  const stampCache=new Map();
  function pixelStamp(p,colors){
    const palette=colors.join('');
    const cached=stampCache.get(p.key);
    if(cached?.palette===palette)return cached.image;
    const image=cached?.image||root.document.createElement('canvas');
    image.width=image.height=7;
    const ctx=image.getContext('2d');
    stamps[p.shape].forEach((row,y)=>{
      for(let x=0;x<7;x++){
        const index=Number(row[x]);
        if(!index)continue;
        ctx.fillStyle=colors[index-1];
        ctx.fillRect(x,y,1,1);
      }
    });
    stampCache.set(p.key,{palette,image});
    return image;
  }
  const palettes = {
    fern:['#50cc82','#ebffad','#218e8b'], sea:['#49bfee','#d1ffff','#4670cc'],
    sun:['#ffbe3f','#fff7ae','#f17736'], rose:['#f56787','#fff1c4','#af4479'],
    dusk:['#a485fb','#ffedf9','#6952bd'], ice:['#84e1da','#ffffff','#60a4d4']
  };
  const localPixels = [
    ['hello','新朋友的爪印','oak-field-notes','paw','rose','rise'],
    ['breeze','路牌上的风','oak-route1-survey','leaf','fern','drift'],
    ['trio','三颗球的旅行','viridian-ball-delivery','ball','rose','orbit'],
    ['moonmap','折进地图的月牙','pewter-mt-moon-map','moon','sun','drift'],
    ['footbridge','桥尽头的水声','cerulean-visit-route24','drop','sea','fall'],
    ['supper','锅边留一盏火','vermilion-camp','ember','sun','rise'],
    ['burrow','地底的碎岩','vermilion-diglett','stone','sun','fall'],
    ['doorstep','门槛前的耐心','lavender-care','heart','dusk','rise'],
    ['twopages','翻页时的星点','lavender-dex','star','dusk','drift'],
    ['wrapped','礼纸下的火光','celadon-stone-delivery','stone','rose','orbit'],
    ['bush','草丛屏住呼吸','fuchsia-safari','leaf','fern','rise'],
    ['newfaces','初遇的弧线','fuchsia-catch-three','ball','sea','rise'],
    ['twin','并肩的徽章','saffron-badge','star','sun','orbit'],
    ['call','皮卡丘的拍子','ash-between-commands','bolt','sun','orbit'],
    ['spots','双人聚光灯','jessie-two-spotlights','star','rose','fall'],
    ['pause','无声的第七拍','red-seventh-island-pause','ball','rose','drift'],
    ['dusksea','港湾映晚霞','nessa-harbor-afterglow','wave','rose','drift'],
    ['cipher','残碑上的月光','cynthia-sevii-reading','moon','dusk','orbit'],
    ['rehearsal','彩排的飞羽','diantha-island-rehearsal','wing','ice','rise'],
    ['rookie','喊出第一声','route1-youngster-first-call','note','sun','rise'],
    ['hush','只说给你听','marnie-fuchsia-quiet-call','heart','rose','orbit'],
    ['favorite','偏爱的夜色','karen-lavender-favorite-partner','moon','dusk','rise']
  ];
  const deepPixels = [
    ['bed','岩石的落点','brock-stone-practice','stone','ice','fall'],
    ['garden','花房午后','erika-garden-rest','bud','rose','drift'],
    ['chime','屏息听铃','sabrina-focus-ledger','bell','dusk','orbit'],
    ['shadow','墙角的叶影','koga-safari-watch','leaf','dusk','drift'],
    ['weather','翻面是晴天','blaine-move-records','ember','rose','orbit'],
    ['ace','王牌的空位','blue-league-ledger','crown','sea','orbit'],
    ['relief','第二包药','joy-triage-ledger','heart','rose','rise'],
    ['undertow','潮汐的缺口','swimmer-fuchsia-tide','wave','sea','drift'],
    ['signal','窗边的电波','sabrina-signal-map','bolt','dusk','rise'],
    ['rematch','新人加冕','blue-champion-rematch','crown','sun','rise'],
    ['album','照片里的春天','oak-custodian-protocol','bud','fern','rise'],
    ['traces','路口两行印','viridian-crossing-log','paw','fern','drift'],
    ['moonstone','背包中的月色','route3-moonstone-ledger','stone','dusk','orbit'],
    ['afterbeat','落后半拍','sevii-afterbeat','note','ice','drift'],
    ['post','无名的寄件人','sevii-unsealed','mail','sun','fall'],
    ['runes','石缝中的星图','sevii-unread','star','ice','orbit'],
    ['reunion','第一位旅伴','sevii-last-round','wing','sun','drift']
  ];
  for (const row of localPixels) local.add(row[2]);
  for (const [key,name,quest,shape,palette,motion] of [...localPixels,...deepPixels]) {
    profiles[key]={key,name,quest,shape,motion,colors:palettes[palette],setting:'night',scene:'pixel',ink:'#24325c'};
  }

  const rewards = [];
  for(const [index,p] of Object.values(profiles).entries()){
    const key=p.key;
    if(!p.quest || existing[key]) continue;
    rewards.push({id:'atelier-'+key,name:p.name,slot:'entry',slotName:'登场',slotChoices:['entry','move','outcome','aura'],rarity:'华彩',
      unlock:{kind:local.has(p.quest)?'local-quest':'quest',id:p.quest,count:1,exact:true},cost:{money:0},
      effect:{particleId:'atelier-'+key,cosmeticSlot:'entry',colors:p.colors,scale:1,speed:1,particleCount:32,seed:index+51,layer:'auto'}});
  }
  const questProfiles = Object.fromEntries(Object.values(profiles).filter(p=>p.quest).map(p=>[p.quest,p]));
  profiles.starfall={key:'starfall',name:'星落山径 · 彗星罗盘',mode:'starfall',setting:'night',
    ink:'#1b2352',colors:['#46cfff','#fff4bf','#ff9367']};
  const profile = id => profiles[legacy[id] || String(id||'').replace(/^atelier-/,'')];
  const TAU=Math.PI*2, limit=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), frac=v=>v-Math.floor(v);
  const ease=v=>1-Math.pow(1-limit(v),3);
  const noise=(seed,i)=>{let a=Math.imul(i+1,0x9e3779b1)^Math.imul(seed,0x85ebca6b);a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b);return ((a^(a>>>16))>>>0)/4294967296;};
  const P=Path2DCache();
  function Path2DCache(){const paths=new Map();return path=>{if(!paths.has(path))paths.set(path,new root.Path2D(path));return paths.get(path);};}
  function brush(ctx,p){
    const [body,light,accent]=p.colors,ink=p.ink;
    const shape=(d,color,edge)=>{const path=P(d);ctx.fillStyle=color;ctx.fill(path);if(edge){ctx.lineWidth=1;ctx.strokeStyle=edge;ctx.stroke(path);}};
    const line=(points,color,width=1)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();};
    const oval=(x,y,rx,ry,color,stroke=false)=>{ctx.beginPath();ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);if(stroke){ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke();}else{ctx.fillStyle=color;ctx.fill();}};
    const dot=(x,y,c,s=1)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),s,s);};
    const star=(x,y,r,c=light)=>{if(r<1.2){dot(x,y,c);return;}ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(r/6,r/6);shape('M0 -7 L1.5 -1.5 6 0 1.5 1.5 0 7 -1.5 1.5 -6 0 -1.5 -1.5Z',c);ctx.restore();};
    const place=(x,y,rotation,scale,paint)=>{ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(scale,scale);paint();ctx.restore();};
    return {ctx,body,light,accent,ink,shape,line,oval,dot,star,place};
  }
  function feather(b,x,y,a,s){
    b.place(x,y,a,s,()=>{
      b.shape('M-15 4 Q-10 -5 -4 -7 L-5 -4 Q2 -10 14 -8 Q11 -2 6 0 L8 0 Q3 5 -5 5 L-3 3Z',b.body,b.ink);
      b.shape('M-12 4 Q0 -1 12 -7 Q5 -2 -1 1 L1 2Z',b.light);
      b.line([[-14,5],[4,-2]],b.accent);
    });
  }
  function fish(b,x,y,a,s,t,whale=false){
    b.place(x,y,a,s,()=>{
      b.ctx.save();b.ctx.rotate(Math.sin(t*6)*.23);
      b.shape('M-10 0 Q-18 -1 -21 -8 Q-22 -1 -18 3 Q-21 5 -22 9 Q-14 7 -10 1Z',b.accent,b.ink);b.ctx.restore();
      b.shape(whale?'M-17 1 Q-8 -12 12 -10 Q22 -10 26 -3 Q28 4 19 8 Q8 13 -5 7 L-16 3Z':'M-14 1 Q-5 -8 7 -6 Q15 -5 17 0 Q13 7 4 7 Q-5 7 -14 2Z',whale?b.body:b.light,b.ink);
      if(whale){b.shape('M-4 4 Q8 9 25 0 Q20 12 4 9Z',b.light);b.shape('M1 3 Q-1 11 -9 13 L-5 4Z',b.accent,b.ink);}
      else{b.shape('M-8 0 Q-6 -5 -1 -4 L2 -1 -1 3 -6 4Z M6 -4 Q12 -5 15 -1 L10 1Z',b.accent);b.shape('M1 4 L-3 10 5 5Z',b.body,b.ink);}
      b.dot(whale?19:12,-2,b.ink,2);b.dot(whale?19:12,-2,b.light);
    });
  }
  function leaf(b,x,y,a,s){b.place(x,y,a,s,()=>{
    b.shape('M0 0 Q-4 -5 0 -11 Q6 -7 0 0Z',b.body,b.ink);b.line([[0,0],[1,-8]],b.light);
  });}
  function fern(b,t,g){
    for(const sign of [-1,1])for(let j=0;j<2;j++){
      const base=sign*(38+j*24),pts=[];
      for(let i=0;i<=12;i++){
        const v=i/12*g,x=base+sign*(v*(28-j*9)+Math.sin(t*2+v*4)*3*v),y=25-v*(48+j*12)+v*v*10;
        pts.push([x,y]);
        if(i>1 && i%2===0){leaf(b,x,y,sign*.82+.42,(1-v*.5)*g);leaf(b,x,y,-1.04+sign*.18,(1-v*.36)*g);}
      }
      b.line(pts,b.body,1.4);b.star(...pts.at(-1),2.7+Math.sin(t*3+j));
    }
  }
  function petals(b,t,g){
    for(const [x,y,size] of [[-69,19,.84],[62,20,1],[-30,30,.48]]){
      b.oval(x,y+2,22*g*size,3,b.body);
      for(let i=-2;i<=2;i++) b.place(x+i*2,y,(i*.35)*(g+.15),size*g,()=>{
        b.shape('M0 0 Q-10 -3 -5 -12 L-1 -22 Q8 -16 8 -7 Q6 -1 0 0Z',i%2?b.accent:b.light,b.ink);
        b.line([[0,-1],[1,-8],[-1,-17]],i%2?b.light:b.accent);
      });
      for(let i=0;i<4;i++)b.dot(x-3+i*2,y-3-Math.sin(i)*2,b.accent,2);
    }
  }
  function surf(b,t,g){
    for(const [side,s,y] of [[-1,1,26],[1,.73,18]]){
      b.ctx.save();b.ctx.translate(side*(60+7*Math.sin(t*3)),y);b.ctx.scale(-side*s*g,s*g);
      b.shape('M-39 4 Q-23 -3 -18 -27 Q-11 -54 10 -48 Q20 -47 23 -33 Q17 -39 12 -35 Q17 -32 14 -24 Q10 -32 5 -29 Q-7 -19 6 -10 Q13 -4 38 2 Q13 8 -8 4 Q-24 8 -39 4Z',b.body,b.ink);
      b.shape('M-21 -19 Q-12 -53 10 -48 Q21 -45 23 -33 L17 -38 13 -35 16 -30 13 -25 8 -31 4 -28 4 -33 -3 -27 -2 -33 -8 -29 -9 -32 -16 -22Z',b.light);
      b.shape('M-32 3 Q-17 -4 -12 -21 Q-9 -28 -4 -28 Q-14 -12 -4 -6 Q0 -2 15 1 Q-3 1 -10 -4 Q-19 1 -32 3Z',b.accent);
      for(let i=0;i<4;i++)b.line([[-26+i*6,2],[-17+i*6,-2],[-12+i*4,-7]],b.light);
      b.ctx.restore();
    }
  }
  function lantern(b,t,g){
    for(const [x0,y0,s] of [[-72,9,.66],[61,-7,1],[-41,-29,.45]]){
      const sway=t*2+x0,x=x0+4*Math.sin(sway),y=y0+(1-g)*26+6*Math.cos(t*2+x0)-7*Math.sin(t*1.4);
      b.place(x,y,.08*Math.sin(t*3+x),s,()=>{
        b.shape('M-10 -12 Q-12 -5 -11 3 L-7 10 7 10 11 4 Q12 -4 9 -12Z',b.accent,b.ink);
        b.shape('M-4 -12 Q-7 0 -4 9 L3 9 Q6 -1 3 -12Z',b.light);
        for(const yy of [-13,-10,8,11])b.line([[-9,yy],[8,yy]],b.ink,2);
        b.line([[-5,-14],[0,-19],[5,-14]],b.body);
        b.line([[0,11],[1,17],[Math.sin(t*3)*3,22]],b.accent,2);b.star(0,-2,3,b.light);
      });
    }
  }
  function fossil(b,t,g){
    b.place(-59,5,-.32,g,()=>{
      b.shape('M-23 7 Q-27 -8 -16 -18 Q-4 -29 12 -22 Q26 -14 24 0 Q21 15 3 18 L-8 20 -7 13 Q-18 15 -23 7Z',b.body,b.ink);
      const pts=[];for(let i=0;i<=62;i++){const a=i*.153,r=.4+i*.34;pts.push([r*Math.cos(a),r*.88*Math.sin(a)]);if(i>26&&i%3===0)b.line([[Math.cos(a-.19)*r*.67,Math.sin(a-.19)*r*.64],pts.at(-1)],b.accent,1.5);}
      b.line(pts,b.ink,2.4);b.line(pts.slice(38,52),b.light,2);
    });
    for(let i=0;i<4;i++){const x=33+i*9,y=17-i*4+Math.sin(t+i)*1.5;b.line([[x,y],[x+7,y-4],[x+12,y-3]],i%2?b.light:b.body,2);}
  }
  function circuit(b,t,g){
    for(const sign of [-1,1]){
      const pts=[[sign*94,20],[sign*78,20],[sign*64,6],[sign*53,6],[sign*47,0],[sign*47,-19],[sign*62,-33],[sign*79,-33]];
      for(let j=0;j<3;j++){const p=pts.map(([x,y])=>[x+j*3,y-j*3]);b.line(p,b.ink,3);b.line(p.slice(0,Math.max(2,Math.ceil(g*p.length))),j===1?b.light:b.body);const f=frac(t*(.65+j*.1)+j/3)*(p.length-1),k=Math.floor(f),q=f-k;b.star(p[k][0]*(1-q)+p[k+1][0]*q,p[k][1]*(1-q)+p[k+1][1]*q,3,b.accent);}
      b.oval(sign*80,-37,4,4,b.accent);b.oval(sign*80,-37,2,2,b.light);
    }
  }
  function clockwork(b,t,g){
    for(const [x,y,r,dir] of [[-63,0,18,1],[-42,14,10,-1],[67,-12,12,-1]]){
      const pts=[];for(let i=0;i<=48;i++){const a=i*TAU/48+dir*t*.8,rad=r*(i%4<2?1:.81)*g;pts.push([x+Math.cos(a)*rad,y+Math.sin(a)*rad]);}
      b.line(pts,b.ink,4);b.line(pts,b.accent,2);b.oval(x,y,r*.59*g,r*.59*g,b.body,true);
      for(let i=0;i<5;i++){const a=t*.8*dir+i*TAU/5;b.line([[x,y],[x+Math.cos(a)*r*.63*g,y+Math.sin(a)*r*.63*g]],b.body,2);}
      b.oval(x,y,2,2,b.light);
    }
    b.place(48,13,-.6+.28*Math.sin(t*3),g,()=>{b.oval(-10,0,5,5,b.light,true);b.line([[-5,0],[16,0],[16,4],[12,4],[12,1]],b.light,2.5);});
  }
  function bells(b,t,g){
    for(const [x,y,s] of [[-65,-18,1],[58,-30,.85],[78,-12,.47]]){
      b.place(x,y,Math.sin(t*4+x)*.23,s*g,()=>{
        b.line([[0,-10],[0,1]],b.accent);b.shape('M-12 11 L-9 7 Q-9 -5 -2 -6 Q4 -9 7 -4 L9 6 13 10 Q2 15 -12 11Z',b.body,b.ink);
        b.shape('M-7 6 Q-6 -4 -2 -4 L-3 5Z',b.light);b.line([[-11,10],[0,12],[11,9]],b.light,2);
        b.line([[1,13],[2,20]],b.accent);b.shape('M1 18 L6 19 7 31 2 29Z',b.accent);
      });
      for(let i=0;i<2;i++){const r=7+frac(t*.65+i*.5)*14;b.line([[x+r,y-1],[x+r+2,y+3],[x+r,y+7]],b.light);}
    }
  }
  function frost(b,t,g){
    for(const [x,y,r] of [[-66,-7,20],[62,-22,15],[81,9,9]]){
      for(let j=0;j<6;j++){const a=j*TAU/6+t*.17;b.place(x,y,a,g,()=>{
        b.line([[0,0],[0,-r]],b.body,3);b.line([[0,-1],[0,-r]],b.light);
        for(const v of [.42,.7])b.line([[-r*.23,-r*(v+.12)],[0,-r*v],[r*.23,-r*(v+.12)]],b.accent,1.7);
      });}b.star(x,y,3.3);
    }
  }
  function compass(b,t,g){
    b.place(-58,-15,.16*Math.sin(t*1.5),g,()=>{
      b.oval(0,0,17,17,b.body,true);b.oval(0,0,13,13,b.accent,true);
      for(let i=0;i<8;i++){b.ctx.save();b.ctx.rotate(i*TAU/8);const len=i%2?12:23;
        b.shape(i%2?'M0 -12 L3 0 0 4 -3 0Z':'M0 -23 L4 -3 0 4 -4 -3Z',b.light,b.ink);b.line([[0,-len],[1,0]],b.accent);b.ctx.restore();}
      b.oval(0,0,3,3,b.ink);b.star(0,0,2);
    });
    const pts=[[26,5],[44,-9],[55,-6],[66,-26],[86,-33]];
    b.line(pts.slice(0,Math.max(2,Math.ceil(5*g))),b.body);pts.forEach(([x,y],i)=>b.star(x,y,(2+i%3)*g));
  }
  function printTrail(b,t,g){
    for(let i=0;i<9;i++){const v=frac(t*.28+i/9),x=-86+v*173,y=6+Math.cos(v*6)*17+(i%2)*6;
      b.ctx.save();b.ctx.globalAlpha=Math.min(1,Math.sin(v*Math.PI)*1.5)*g;
      b.place(x,y,Math.sin(v*6)*.6,.65+(i%2)*.1,()=>{b.oval(0,1,4,4,b.body);for(const [dx,dy] of [[-4,-3],[0,-5],[4,-3]])b.oval(dx,dy,1.6,2,b.light);});b.ctx.restore();}
  }
  function blaze(b,t,g,hearth){
    for(const side of [-1,1])b.place(side*59,24,0,g*(side<0?1:.75),()=>{
      if(hearth){b.oval(0,3,18,4,b.ink);b.line([[-13,5],[12,0]],b.body,4);}
      for(let j=0;j<5;j++){const x=j*5-10,f=Math.sin(t*7+j*1.7),h=(hearth?18:36)*(1-Math.abs(j-2)*.15)+f*5;
        b.ctx.save();b.ctx.translate(x,0);b.ctx.scale((j%2?-1:1)*.7,h/37);
        b.shape('M0 1 Q-12 -5 -5 -18 Q-1 -24 -5 -37 Q10 -27 6 -17 Q12 -19 11 -24 Q17 -9 6 -1Z',j%2?b.body:b.accent,b.ink);
        b.shape('M0 0 Q-4 -5 2 -13 L3 -22 Q9 -12 5 -8 Q11 -9 9 -12 Q10 -3 5 0Z',b.light);b.ctx.restore();}
      if(hearth){b.line([[-15,-13],[13,-13]],b.accent,2);b.shape('M-11 -13 L11 -13 Q10 -3 1 -3 Q-8 -3 -11 -13Z',b.ink);b.line([[-8,-11],[8,-11]],b.light);}
    });
  }
  function moth(b,t,g){
    for(const [x,y,s] of [[-62,-13,1],[59,-21,.77],[78,11,.46]]){
      b.place(x+Math.sin(t*2+x)*6,y+Math.cos(t*3+x)*4,-.18,s*g,()=>{
        for(const sign of [-1,1]){b.ctx.save();b.ctx.scale(sign*(.46+.54*Math.abs(Math.cos(t*6+x))),1);
          b.shape('M0 0 Q-8 -12 -20 -15 Q-28 -16 -22 -3 Q-20 2 -12 3 Q-18 7 -14 12 Q-6 17 -1 3Z',b.accent,b.ink);
          b.shape('M-3 0 Q-14 -12 -21 -12 Q-20 -4 -14 -2Z',b.body);b.oval(-16,-7,2.7,2,b.light);b.oval(-10,8,2,2,b.light);b.ctx.restore();}
        b.line([[0,6],[0,-4],[-3,-7]],b.ink,2);b.line([[0,-4],[3,-7]],b.light);
      });
    }
  }
  function ripples(b,t,g){
    for(const s of [-1,1])for(let i=0;i<4;i++){const v=frac(t*.67+i*.25),r=(5+v*25)*g;
      b.ctx.save();b.ctx.globalAlpha=(1-v)*.9;b.oval(s*59,13,r,r*.28,i%2?b.light:b.body,true);b.ctx.restore();}
    for(const s of [-1,1]){b.place(s*59,7-Math.abs(Math.sin(t*3+s))*12,0,g,()=>{
      b.shape('M0 -9 Q7 -1 5 3 Q2 8 -3 5 Q-8 2 0 -9Z',b.body,b.ink);b.dot(-2,0,b.light,2);});}
  }
  function plumage(b,t,g,wings){
    for(const s of [-1,1])for(let i=0;i<6;i++){
      const v=i/5,a=s*(wings?-.75:1)*v,x=s*(33+v*49),y=(wings?14-v*32:17-v*24)+Math.sin(t*2.5+v*4+s)*5;
      feather(b,x*g,y*g,a+(s<0?Math.PI:0),(.53+v*.32)*g);
    }
  }
  function shoal(b,t,g,whale){
    if(whale){fish(b,-52+Math.sin(t*1.8)*7,-11+Math.sin(t*2)*5,-.27,1.05*g,t,true);
      const pts=[[24,6],[37,-8],[54,-7],[64,-20],[83,-18]];b.line(pts,b.body);pts.forEach(([x,y],i)=>b.star(x,y,2+i%3));}
    else for(const s of [-1,1]){const a=t*1.6+s*1.57;
      const x=s*(52+Math.sin(a)*15),y=Math.cos(a)*17;
      for(let i=1;i<=3;i++)b.line([[x-s*(15+i*3),y+i],[x-s*(25+i*2),y+i+2]],i===1?b.light:b.body);
      fish(b,x,y,(s<0?Math.PI:0)+Math.sin(a)*.32,.95*g,t+s);}
  }
  function bedrock(b,t,g){
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const x=side*(44+i*14),y=25+i*2,h=(29+12*Math.sin(i+1))*ease((g-i*.14)/.72);
      b.place(x,y,side*.08,1,()=>{
        b.ctx.scale(1,Math.max(.01,h/36));
        b.shape('M-9 1 L-8 -26 -3 -36 7 -33 10 -22 9 0Z',b.body,b.ink);
        b.shape('M-8 -26 L-3 -36 2 -32 -1 0 -8 1Z',b.light);
        b.line([[-6,-19],[2,-22],[8,-20]],b.accent,2);b.line([[-4,-10],[1,-14],[4,-12],[7,-15]],b.ink);
      });
    }
  }
  function chargeMine(b,t,g){
    const pulse=frac(t*.78);
    for(let i=0;i<16;i++){
      const a=i*2.4,r=(9+pulse*26)*(i%3===0?1.3:1),x=-56+Math.cos(a)*r,y=5+Math.sin(a)*r-pulse*8;
      b.place(x,y,t+i,(1-pulse*.8)*g,()=>b.shape('M-4 -2 L0 -6 5 -2 3 3 -3 4Z',i%3?b.body:b.light,b.ink));
    }
    for(const [x,y,s] of [[-56,5,1],[60,-4,.68]])b.place(x,y,0,g*s,()=>{
      const k=.85+.15*Math.sin(t*7);b.ctx.scale(k,k);b.shape('M0 -20 L3 -7 10 -12 8 -4 23 -2 10 2 14 10 4 6 1 17 -3 5 -14 13 -9 3 -23 2 -9 -3 -14 -12 -4 -7Z',b.accent,b.ink);b.star(0,0,12);});
  }
  function storm(b,t,g){
    surf(b,t,g*.75);
    for(const side of [-1,1]){
      const f=frac(t*.8+(side+1)*.22),x=side*(50+f*16);
      b.line([[x-9,-42],[x+3,-38],[x-4,-25],[x+4,-26],[x-6,-7]],b.ink,3);
      b.line([[x+3,-38],[x-4,-25],[x+4,-26],[x-6,-7]],b.light,1.6);
      for(let i=0;i<6;i++){const y=frac(f+i/6)*42-38,xx=side*(40+i*7);b.line([[xx,y],[xx-2,y+5]],b.body);}
    }
  }
  function caldera(b,t,g){
    for(const [x,s] of [[-63,1],[62,.77]])b.place(x,25,0,s*g,()=>{
      b.shape('M-28 3 L-14 -5 -7 -15 3 -12 10 -14 18 -3 27 3Z',b.ink);
      b.line([[-8,-14],[2,-10],[-1,-6],[8,2]],b.accent,2);
      for(let j=0;j<10;j++){const f=frac(t*.85+j*.13),v=j/9-.5;
        const xx=v*f*53,yy=-13-Math.sin(f*Math.PI)*(18+(j%4)*5);b.line([[xx-v*3,yy-2],[xx,yy]],b.body,2);b.dot(xx,yy,b.light,2);}
    });
  }
  function sail(b,t,g){
    ripples(b,t,g);
    for(const [x,y,s] of [[-62,4,1],[60,-10,.65]])b.place(x,y+Math.sin(t*3+x)*3,.09*Math.sin(t*3+x),s*g,()=>{
      b.shape('M-15 3 Q-2 6 16 0 L11 7 -7 10Z',b.body,b.ink);
      b.line([[1,5],[1,-22]],b.light,1.4);
      b.shape('M-1 -22 Q-4 -12 -13 -1 L-1 -2Z',b.light,b.ink);
      b.shape('M4 -16 Q10 -11 14 -3 L4 -2Z',b.accent,b.ink);
    });
  }
  function canopy(b,t,g){
    for(const sign of [-1,1]){
      const path=[];for(let i=0;i<=17;i++){const v=i/17,x=sign*(77-26*v),y=25-g*(19+31*v)+Math.sin(v*5+t*2)*2;
        path.push([x,y]);if(i%2===0){leaf(b,x,y,-sign*.86,(.8+.3*v)*g);leaf(b,x,y,sign*1.2,.88*g);}}
      b.line(path,b.body,2);for(let j=0;j<4;j++){const v=frac(t*.46+j*.25);leaf(b,sign*(43+v*27),-15+38*v,3*v+sign,.45*g);}
    }
  }
  function silver(b,t,g){
    bells(b,t,g);
    for(const side of [-1,1])for(let i=0;i<3;i++){const v=frac(t*.66+i/3),px=side*(42+29*v),py=12+Math.sin(v*4)*8;
      b.place(px,py,-.4,g*(1-v*.65),()=>{b.oval(-2,2,3,1.8,b.light);b.line([[0,2],[0,-7],[5,-5]],b.accent,1.5);});}
  }

  // A second object answers the main prop across the partner.
  function fieldDetail(b,form,t,g){
    const bob=Math.sin(t*2)*2;
    b.place(57,-5+bob,0,g,()=>{
      if(form==='press'){
        for(let i=0;i<3;i++){
          const x=(i-1)*7,y=(i-1)*(i-1)*4;
          b.line([[0,13],[x,y-6]],b.body,1.5);
          for(let j=0;j<5;j++){const a=j*TAU/5+t*.2;b.oval(x+3*Math.cos(a),y-7+3*Math.sin(a),2,2,b.accent);}
          b.dot(x-1,y-8,b.light,2);
        }
        leaf(b,-2,9,-1,.78);leaf(b,2,6,.94,.6);
      }else if(form==='pulley'){
        b.line([[-8,-19],[7,-25],[10,-28]],b.body,2);
        b.shape('M-11 -15 Q-4 -25 1 -16 L6 -4 Q8 3 2 8 Q-4 13 -9 6 L-15 -6Z',b.light,b.ink);
        b.shape('M-9 -12 Q-5 -20 -3 -14 L2 -4 Q4 2 -1 5 Q-5 6 -6 2 L-11 -7Z',b.body);
        b.line([[-11,-3],[-7,3]],b.accent,3);
      }else if(form==='flag'){
        b.place(1,3,Math.sin(t*4)*.17,.86,()=>{
          b.line([[-5,16],[3,-22]],b.light,2);
          b.shape('M3 -20 Q10 -18 17 -11 L8 -8 13 -3 0 -6Z',b.light,b.ink);
          b.shape('M3 -20 L14 -13 7 -11 1 -13Z',b.accent);
        });
        for(let i=0;i<3;i++){const phase=frac(t*.7+i/3);b.line([[-12-phase*8,5+i*2],[-17-phase*8,5+i*2]],b.body);}
      }else if(form==='parcel'){
        b.place(0,0,-.35+.18*Math.sin(t*3),1,()=>{
          b.shape('M-9 -13 L4 -13 11 -6 11 13 -9 13Z',b.light,b.ink);
          b.oval(3,-7,2,2,b.ink);b.line([[3,-8],[6,-17],[16,-19]],b.body);
          b.line([[-6,1],[6,1]],b.accent,2);b.line([[-6,5],[1,5]],b.ink);b.line([[-6,8],[4,8]],b.ink);
        });
      }else if(form==='meter'){
        b.line([[-14,7],[-9,7],[-6,3],[-2,12],[3,-7],[6,6],[13,6]],b.light,1.6);
        b.line([[-14,14],[16,14]],b.body);b.dot(13,5,b.accent,2);
        for(let i=0;i<4;i++){const phase=frac(t*.54+i/4);b.oval(-9+i*5+Math.sin(phase*5+i)*2,-4-phase*10,1+phase*1.8,2.4,b.body,true);}
      }else{
        for(let i=0;i<4;i++){const step=frac(t*.36+i*.25),x=-18+30*step,y=14-24*step+3*(i%2);
          b.place(x,y,.38,.5+step*.3,()=>{b.oval(0,0,2.3,3.5,b.accent);b.oval(-1,4.6,2,1.6,b.light);});}
      }
    });
  }
  function fieldTools(b,t,g,form){
    const bob=Math.sin(t*2.4)*2;
    fieldDetail(b,form,t,g);
    const s=-1;
    b.place(-56,3-bob,-Math.sin(t)*.09,g,()=>{
        if(form==='press'){
          b.shape('M-17 -12 L11 -16 17 -12 17 13 -12 17 -18 13Z',b.body,b.ink);
          b.shape('M-13 -10 L10 -13 12 9 -11 12Z',b.light,b.ink);
          leaf(b,-4,7,-.4,1.3);leaf(b,3,1,.7,.95);b.line([[-13,13],[14,9]],b.accent,2);
        }else if(form==='pulley'){
          b.line([[0,-20],[0,-8]],b.light,2);b.oval(0,0,10,10,b.body);b.oval(0,0,7,7,b.light,true);
          for(let i=0;i<4;i++){const a=i*TAU/4+t;b.line([[0,0],[6*Math.cos(a),6*Math.sin(a)]],b.accent,2);}
          b.line([[-10,0],[-10,20],[-14,24]],b.ink,3);b.line([[10,-1],[10,14],[6,18],[4,16]],b.light,2);
        }else if(form==='flag'){
          b.line([[-5,19],[-5,-18]],b.ink,3);b.line([[-6,19],[-6,-17]],b.light);
          const sway=Math.sin(t*4+s)*2;
          b.shape('M-4 -16 Q3 -20 11 -13 L21 -14 14 -7 19 -2 Q11 0 3 -6 L-4 -5Z',b.accent,b.ink);
          b.line([[-1,-13],[6,-12],[12,-9+sway]],b.light);
        }else if(form==='parcel'){
          b.shape('M-15 -8 L1 -14 16 -7 16 9 0 15 -15 8Z',b.body,b.ink);
          b.shape('M-15 -8 L1 -14 16 -7 1 0Z',b.light,b.ink);
          b.line([[-8,-11],[8,-4],[8,12]],b.accent,3);b.line([[-7,11],[-7,-4],[8,-11]],b.accent,2);
        }else if(form==='meter'){
          b.shape('M-16 6 Q-18 -15 0 -17 Q18 -16 17 6 L11 12 -12 12Z',b.body,b.ink);
          b.oval(0,-3,12,9,b.light);for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6;b.dot(10*Math.cos(a),-2+7*Math.sin(a),b.ink);}
          const a=3.35+(Math.sin(t*3+s)+1)*1.18;b.line([[0,1],[10*Math.cos(a),1+9*Math.sin(a)]],b.accent,2);b.dot(-1,0,b.ink,2);
        }else{
          b.shape('M-14 2 Q-8 -6 -8 -13 L7 -15 8 -6 Q6 0 12 2 L18 4 18 8 -14 9Z',b.body,b.ink);
          b.line([[-15,9],[3,10],[18,7]],b.light,2);
          for(let i=0;i<3;i++)b.line([[-6,-8+i*3],[3,-10+i*3]],b.accent);
          for(let i=0;i<4;i++)b.dot(-18+i*8,13+Math.sin(i+t)*2,b.light);
        }
    });
  }

  const painters={press:(b,t,g)=>fieldTools(b,t,g,'press'),pulley:(b,t,g)=>fieldTools(b,t,g,'pulley'),flag:(b,t,g)=>fieldTools(b,t,g,'flag'),parcel:(b,t,g)=>fieldTools(b,t,g,'parcel'),meter:(b,t,g)=>fieldTools(b,t,g,'meter'),boot:(b,t,g)=>fieldTools(b,t,g,'boot'),bedrock,mine:chargeMine,storm,caldera,sail,canopy,silver,compass,fern,lotus:petals,breaker:surf,lantern,fossil,circuit,clock:clockwork,bells,frost,tracks:printTrail,
    flame:(b,t,g)=>blaze(b,t,g,false),hearth:(b,t,g)=>blaze(b,t,g,true),moth,sonar:ripples,
    feather:(b,t,g)=>plumage(b,t,g,false),wings:(b,t,g)=>plumage(b,t,g,true),koi:(b,t,g)=>shoal(b,t,g,false),
    whale:(b,t,g)=>shoal(b,t,g,true),veil:(b,t,g)=>{for(let i=0;i<3;i++){const s=i%2?1:-1;
      for(let j=0;j<12;j++){const v=j/11;leaf(b,s*(32+v*54),8-i*9+Math.sin(t*2+v*5+i)*10,v*3+s*t,.4+g*.38);}}}};
  const emberScenes=new Set(['lantern','flame','hearth','bells']),waterScenes=new Set(['breaker','sonar','koi']);
  const gardenScenes=new Set(['fern','lotus','veil','moth','wings','feather']);
  function motes(b,scene,time,g,options){
    const count=options.particleCount||32,seed=options.seed||1,wind=options.wind||0;
    for(let i=0;i<count;i++){
      const u=noise(seed,i),v=noise(seed+77,i),age=frac(time*(.32+v*.32)+u),side=i%2?1:-1;
      let x=side*(31+v*55),y=27-52*age;
      const size=(.8+v*1.6)*Math.sin(age*Math.PI)*g;
      if(waterScenes.has(scene)){x=side*(46+age*32+v*12);y=21-Math.sin(age*Math.PI)*(23+v*30);}
      else if(gardenScenes.has(scene)){x=side*(30+age*51)+8*Math.sin(age*7+u*6);y=20-age*43+7*Math.sin(v*6+age*8);}
      else if(emberScenes.has(scene)){x+=Math.sin(age*9+u*5)*4;y-=age*9;}
      else{x+=Math.sin(age*6+v*5)*7;y-=u*7;}
      x+=wind*age*17;
      if(size<.48)continue;
      if(gardenScenes.has(scene)&&i%4===0)b.place(x,y,age*5,.22+size*.13,()=>b.shape('M-5 0 Q-3 -6 4 -5 Q5 0 -5 0Z',b.accent));
      else if(waterScenes.has(scene)&&i%3===0)b.oval(x,y,size,size*1.42,b.light,true);
      else if(i%5===0)b.star(x,y,size*1.9,b.light);
      else b.dot(x,y,i%3?b.body:b.accent,size>1.3?2:1);
    }
  }
  function wake(b,scene,t,g){
    const c=b.ctx;
    c.save();
    if(waterScenes.has(scene)){
      for(let j=0;j<3;j++){
        const points=[];for(let i=0;i<=62;i++){const v=i/62;points.push([(v-.5)*184*g,24+j*3+Math.sin(v*13-t*4+j*.8)*(2+j*.58)+Math.cos(v*22+t*2)*1.4]);}
        b.line(points,b.ink,2);b.line(points.slice(4+j*5,27+j*7),j===1?b.light:b.body,1.3);b.line(points.slice(45-j*2,59),b.light);
      }
    }else if(scene==='fossil'||scene==='clock'||scene==='tracks'){
      for(let j=0;j<3;j++){const s=j%2?-1:1,x=s*(35+j*14);b.line([[x-15,26+j],[x-4,24+j],[x+5,18+j],[x+21,16+j]],j%2?b.accent:b.body,1.3);}
    }else if(scene==='frost'||scene==='whale'||scene==='compass'){
      for(const side of [-1,1]){const pts=[];for(let i=0;i<34;i++){const v=i/33,a=v*1.5+t*.28;pts.push([side*(24+v*62),-17+Math.sin(a*2+side)*11-v*16]);}
        c.globalAlpha=.48;b.line(pts,b.body,2.5);c.globalAlpha=.83;b.line(pts.slice(10,24),b.light);}
    }else if(gardenScenes.has(scene)){
      for(const side of [-1,1]){const pts=[];for(let j=0;j<=24;j++){const v=j/24;pts.push([side*(23+v*60),18+Math.sin(v*6-t*2.5)*6-v*16]);}
        c.globalAlpha=.58;b.line(pts,b.body);c.globalAlpha=1;b.star(...pts[18],2);}
    }
    c.restore();
  }
  function ribbon(b,points,halfWidth,color){
    const ctx=b.ctx;ctx.beginPath();points.forEach(([x,y],i)=>{const w=halfWidth*Math.sin(Math.PI*i/(points.length-1));if(i)ctx.lineTo(x,y-w);else ctx.moveTo(x,y);});
    for(let i=points.length-1;i>=0;i--){const [x,y]=points[i];ctx.lineTo(x,y+halfWidth*Math.sin(Math.PI*i/(points.length-1)));}
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function rescueLine(b,t,g){
    const u=ease((t-.16)/.64),head=-77+150*u,y=23-Math.sin(u*Math.PI)*23+Math.sin(t*4)*1.6;
    const pts=[];for(let i=0;i<=42;i++){const v=i/42,x=-80+(head+80)*v;
      pts.push([x,24+(y-24)*v+Math.sin(v*6-t*4)*3+5*Math.sin(v*Math.PI)]);}
    b.line(pts,b.ink,2.4);for(let i=0;i<40;i+=4)b.line(pts.slice(i,i+3),b.accent,1.4);
    b.place(head,y,-.5+.25*Math.sin(t*4),g,()=>{
      for(const [r,c] of [[7,b.ink],[6,b.accent],[4,b.light]])b.oval(0,0,r,r*.6,c,true);
      b.line([[-6,0],[-4,-2]],b.light,2);b.line([[5,0],[3,2]],b.light,2);
    });
  }
  function accents(b,scene,t,g,age,aura){
    if(scene==='breaker'){rescueLine(b,t,g);return;}
    if(scene==='fossil'){
      const reveal=frac(t*.74);
      for(let j=0;j<3;j++){
        const pts=[];for(let i=0;i<=25;i++){const f=i/25,a=.8+f*2.3+reveal*.64;pts.push([-59+Math.cos(a)*(26+j*3),6+Math.sin(a)*(16+j*2)]);}
        ribbon(b,pts,1.1-j*.22,j===1?b.light:b.accent);
      }
      const a=t*3;b.star(-59+Math.cos(a)*22,3+Math.sin(a)*19,4,b.light);
    }else if(scene==='lantern'||scene==='bells'){
      const x=scene==='lantern'?61:-65,y=scene==='lantern'?-7:-8;
      for(let j=0;j<2;j++){
        const f=frac(t*.84+j*.5),pts=[];for(let i=0;i<=30;i++){const a=i/30*4.2+.22;pts.push([x+Math.cos(a)*(11+f*26),y+9+Math.sin(a)*(3+f*9)]);}
        b.ctx.save();b.ctx.globalAlpha=(1-f)*.8;ribbon(b,pts,1.1,scene==='bells'?b.light:b.accent);b.ctx.restore();
      }
    }else if(scene==='circuit'){
      const pulse=aura?Math.pow(Math.max(0,Math.cos(t*3)),5):Math.sin(limit((age-.24)/.42)*Math.PI);
      if(pulse>.08){
        const pts=[[-79,-32],[-66,-25],[-57,-30],[-47,-20],[-50,-27],[-30,-15],[-22,-19],[-8,-12]];
        for(const sign of [-1,1]){const path=pts.map(([x,y],i)=>[x*sign,y+Math.sin(t*21+i)*2]);b.ctx.save();b.ctx.globalAlpha=pulse*.7;b.line(path,b.accent,3);b.line(path,b.light,1);b.star(sign*78,-34,4+pulse*3);b.ctx.restore();}
      }
    }else if(scene==='frost'){
      const burst=frac(t*.75);
      for(let j=0;j<9;j++){const a=j*2.4,r=10+burst*22;b.place(-66+Math.cos(a)*r,-7+Math.sin(a)*r,a,1-burst*.65,()=>{
        b.shape('M0 -4 L1.5 0 0 3 -1.5 0Z',j%2?b.light:b.accent);});}
    }else if(scene==='whale'){
      for(let j=0;j<3;j++){const f=frac(t*.75+j*.25);b.oval(-43+f*(j-1)*14,-22-Math.sin(f*Math.PI)*16,1.3,2.6,b.light);}
    }
  }
  function rimLight(b,scene,t,g){
    for(const side of [-1,1]){
      const x=side*(scene==='lotus'?65:61),y=scene==='lotus'?13:-4;
      const glow=b.ctx.createRadialGradient(x,y,0,x,y,32);
      glow.addColorStop(0,b.accent+'54');glow.addColorStop(.44,b.body+'32');glow.addColorStop(1,b.body+'00');
      b.ctx.fillStyle=glow;b.ctx.fillRect(x-33,y-33,66,66);
    }
  }

  // The first motif establishes the horizon; the second appears when the seal opens.
  // An overture, a crest and a settling trail share the same cel as the field studies.
  const seals=[
    ['brock','山脊开卷','bedrock','fossil','fault','cave','6e847f fde7ad d98964',3],
    ['misty','白鲸翻潮','breaker','whale','tide','coast','419ba9 fff1c5 f19288',3],
    ['lt-surge','雷池换相','circuit','clock','spark','cave','507ca3 fff6b0 ff9e63',4],
    ['erika','重瓣日轮','lotus','canopy','bloom','woods','679676 fff1bb e898b1',5],
    ['koga','影蝶脱壳','veil','moth','eclipse','night','817aaa d5efcc b7c681',3],
    ['sabrina','镜中第七月','lantern','silver','prism','night','8c83ba f3edd2 80d3cc',6],
    ['blaine','七孔琉璃炉','caldera','flame','furnace','cave','d87555 ffeaa5 82c9bb',4],
    ['giovanni','断层王座','bedrock','clock','fault','cave','846757 f8dfac cf8565',5],
    ['lorelei','流冰教堂','frost','sail','prism','coast','68a8bb f1fffc bea5d4',4],
    ['bruno','落掌裂峰','tracks','bedrock','fault','cave','9c806b ffedbd 69b9ae',2],
    ['agatha','百灯过桥','lantern','bells','eclipse','night','8278ab ffe4bc c3b3d6',5],
    ['lance','云海龙脊','wings','storm','wyrm','night','488d96 ffe4a9 e99573',4],
    ['champion','石英加冕','compass','wings','regalia','night','7487b3 fff2bc f3ac76',6],
    ['rival','风切起跑线','feather','tracks','comet','woods','5888a3 fbe8bd f29e73',2],
    ['rival-route22','岔路双彗','tracks','feather','comet','coast','689b99 fdecc6 e2a460',4],
    ['silph-showdown','升降星盘','clock','circuit','prism','night','678aab fae9bb eb9cad',4],
    ['rocket-bridge','金珠落水','sonar','compass','tide','coast','387f93 ffe7a6 e9a357',2],
    ['rocket-moon','月壳崩落','fossil','mine','fault','cave','a68c9b f9eac0 db9672',4],
    ['ash-cerulean','逆雨电脉','storm','breaker','spark','coast','508ba7 fff6ac ebad70',3],
    ['ash-cinnabar','赤翼上升流','caldera','wings','furnace','cave','ca7150 ffeba7 d99786',5],
    ['brock-tunnel','回廊承拱','bedrock','lantern','fault','cave','8b9580 ffdda8 c6896c',4],
    ['misty-cape','潮门双帆','sail','koi','tide','coast','509fba ffeec1 f1a996',4],
    ['erika-road','千叶漏光','canopy','lotus','bloom','woods','809f77 fcf0bd f3b097',3],
    ['sabrina-focus','七弦银铃','bells','silver','prism','night','8488b4 ffedcc 8bcfcd',5],
    ['apollo','黑翼蚀日','veil','feather','eclipse','night','7178a7 f7e5ba d7887b',4],
    ['athena','绯蝶换影','moth','veil','bloom','night','b17797 fce5c7 93d1c8',4],
    ['lance-rocket','双闸过载','circuit','mine','spark','cave','5f91ae f7f1bb f7986e',5],
    ['lambda','回廊假面','clock','lantern','eclipse','night','788d97 f6e2ae c997b4',3],
    ['rocket-viridian','最后一道地锁','bedrock','circuit','furnace','cave','9b716a ffdda3 b0c5a6',3],
    ['rocket-celadon','密库鸢尾','clock','moth','regalia','cave','9082a2 f7e7b8 d59586',3],
    ['first-win','初次越冕','compass','flame','regalia','night','ae7b66 ffe9a8 dca577',4]
  ];
  for(const [id,name,scene,crest,mode,setting,palette,voices] of seals){
    const key='hell-'+id;
    profiles[key]={key,name,scene,crest,mode,setting,voices,ink:'#33334b',colors:palette.split(' ').map(v=>'#'+v)};
  }
  function diamond(b,x,y,r,angle){
    b.place(x,y,angle,r,()=>{
      b.shape('M0 -7 L4 -1 0 7 -4 1Z',b.body,b.ink);
      b.shape('M0 -7 L1 1 -4 1Z',b.light);
      b.line([[0,7],[1,1],[4,-1]],b.accent);
    });
  }
  function sealTraces(b,p,t,beat,front,aura){
    const count=p.voices,open=ease(beat/.34),strike=Math.sin(Math.PI*limit((beat-.32)/.65));
    const tint=front?b.accent:b.body;
    for(let j=0;j<count;j++){
      const sign=j%2?1:-1,lane=Math.floor(j/2),a=j*TAU/count+t*.75;
      const point=k=>{
        const u=k/24,theta=a+u*1.9;
        let x,y;
        switch(p.mode){
          case 'fault':
            x=sign*(21+u*(51+lane*6));y=21-9*Math.sin(u*Math.PI)-Math.floor(u*5)*3+((k%6===0)?-4:0)-strike*(lane+1)*4;break;
          case 'tide':
            x=sign*(28+44*u+8*Math.sin(theta));y=19-(17+8*lane)*Math.sin(Math.PI*u)+7*Math.sin(u*6+t*2);break;
          case 'spark':
            x=sign*(24+53*u);y=6-23*u-lane*6+Math.sin(u*15+.7*j)*4+(k%4===2?7:0);break;
          case 'bloom':
            x=sign*(32+28*u+14*Math.sin(theta));y=20-47*u+7*Math.cos(theta*2);break;
          case 'prism':
            x=sign*(30+28*Math.abs(2*u-1)+lane*9);y=-37+62*u-strike*4;break;
          case 'furnace':
            x=sign*(39+lane*8+20*u*Math.sin(theta*2));y=24-68*u+8*u*u;break;
          case 'eclipse':
            x=sign*(47+lane*4)+Math.cos(theta)*24;y=-7+Math.sin(theta)*23;break;
          case 'wyrm':
            x=sign*(24+53*u);y=10-44*u+10*Math.sin(u*7-t*2+j);break;
          case 'comet':
            x=sign*(24+60*u);y=21-29*u-lane*9+8*Math.sin(u*Math.PI);break;
          default:
            x=sign*(27+51*u);y=18-48*Math.sin(u*Math.PI*.83)+lane*5;break;
        }
        return [x*open,y];
      };
      if(front){
        const tracer=Math.floor(frac((aura?t*.38:beat*1.2)+j/count)*24);
        const [x,y]=point(tracer);
        if(p.mode==='bloom')leaf(b,x,y,a,.42+.47*strike);
        else if(p.mode==='wyrm')feather(b,x,y,sign*.65,.36+.36*strike);
        else if(p.mode==='tide'){b.oval(x,y,4,1.5,b.light,true);b.dot(x+1,y-3,tint);}
        else if(p.mode==='fault')b.place(x,y,a,.45+.4*strike,()=>{
          b.shape('M-6 2 L-2 -5 5 -3 4 3 -2 6Z',b.body,b.ink);b.line([[-5,1],[-2,-3],[2,-2]],b.light);
        });
        else if(p.mode==='furnace')b.place(x,y,a*.18,.48+.5*strike,()=>{
          b.shape('M-3 2 Q-5 -1 -1 -6 L1 -11 2 -5 Q7 0 3 4 Q-1 7 -3 2Z',b.accent,b.ink);b.dot(-1,0,b.light,2);
        });
        else if(p.mode==='spark'){b.line([[x-sign*7,y+3],[x-sign*3,y],[x-sign*4,y+3],[x,y-2]],b.light,1.5);}
        else if(p.mode==='comet'){b.line([[x-sign*10,y+5],[x,y]],b.accent,1.6);b.star(x,y,1.8+strike);}
        else diamond(b,x,y,.32+strike*.53,a);
        if(strike>.28)b.star(...point(24),strike*(2+lane));
      }else{
        const trail=Array.from({length:25},(_,k)=>point(k));
        ribbon(b,trail,1.3+strike*1.5,tint);
        ribbon(b,trail.slice(2,23),.62,b.light);
      }
    }
    if(p.mode==='regalia'&&!front){
      b.place(0,-34-Math.sin(beat*Math.PI)*5,0,open,()=>{
        b.shape('M-20 3 L-23 -9 -13 -3 -8 -13 -2 -5 0 -18 5 -6 13 -13 12 -3 23 -8 18 5 Q0 10 -20 3Z',b.body,b.ink);
        b.line([[-20,1],[-10,4],[2,5],[17,2]],b.light,2);diamond(b,0,0,.68,0);
      });
    }
  }
  // A dragon shares its track across both cels. Each section, including the head,
  // changes layer at the horizon so the partner sits inside the coil.
  function dragonFlight(b,t,g,front,style,surge){
    const sweep=(style==='aura'?t*1.46-1.12:t*4.18-2.2)+surge*.55;
    const radius=(style==='move'?71:64)*(.72+.28*g)*(1+.16*surge);
    const pos=u=>{
      const a=sweep-u*3.95,depth=Math.sin(a);
      return {x:radius*Math.cos(a),y:-3+depth*24+Math.sin(a*2+.3)*7-5*u+5*u*Math.sin(t*3-u*9),z:depth};
    };
    const visible=z=>(z>=0)===front;
    const points=Array.from({length:31},(_,i)=>pos(i/30));
    for(let i=30;i>0;i--){
      const tail=points[i],neck=points[i-1],u=i/30;
      if(!visible((tail.z+neck.z)*.5))continue;
      const r=(.8+5.8*Math.sin(Math.PI*(1-u)*.59))*g*(.84+.13*neck.z);
      const angle=Math.atan2(neck.y-tail.y,neck.x-tail.x),len=Math.hypot(neck.x-tail.x,neck.y-tail.y);
      b.place(tail.x,tail.y,angle,1,()=>{
        b.line([[0,0],[len,0]],b.ink,r*2+1.3);
        b.line([[0,0],[len+.55,0]],b.body,r*2);
        b.line([[0,r*.42],[len+.3,r*.43]],b.light,r*.62);
        if(i===7||i===20){
          b.line([[1,0],[-2,r+3],[-7,r+5],[-8,r+9]],b.ink,2.4);
          b.line([[1,-1],[-2,r+2],[-7,r+4]],b.body,2.1);
          b.line([[-7,r+4],[-11,r+6]],b.light);b.line([[-7,r+4],[-8,r+8]],b.light);
        }
        if(i%2===0){
          const h=r*(.68+.24*Math.cos(u*6));
          b.line([[0,-r*.7],[len*.24,-r-h],[len,-r*.64]],b.accent,1.5);
          b.line([[0,-r*.7],[len*.46,.2],[len*.14,r*.54]],b.ink,.72);
        }
      });
    }
    const head=points[0],below=visible(head.z);
    if(below){
      const guide=pos(-.045),vx=guide.x-head.x,vy=guide.y-head.y,side=vx<0?-1:1;
      const tilt=Math.atan2(vy,Math.max(3,Math.abs(vx)))*.64;
      b.ctx.save();b.ctx.translate(head.x,head.y);b.ctx.scale(side,1);b.ctx.rotate(tilt);const size=(1.12+.13*head.z)*g;b.ctx.scale(size,size);
      b.shape('M-12 -1 Q-18 0 -24 -7 L-20 -6 -25 -12 -16 -8 -18 -13 -8 -8Z',b.body,b.ink);
      b.shape('M-7 -1 L-18 -11 -10 -9 -14 -16 -3 -9 -2 -4Z',b.accent,b.ink);
      b.shape('M-6 -5 L-10 -15 -11 -19 -7 -14 -4 -14 -6 -23 -2 -16 0 -9Z',b.light,b.ink);
      b.shape('M-12 1 Q-11 -8 -5 -10 L4 -9 8 -5 17 -5 21 -2 19 1 8 2 4 5 -4 6Z',b.body,b.ink);
      b.shape('M2 2 L11 0 20 -1 16 4 9 6 4 8 -4 7Z',b.ink);
      b.shape('M7 3 L17 1 13 4 7 6Z',b.accent);
      b.shape('M8 1 L11 1 9 4Z M15 0 L17 0 16 2Z',b.light);
      b.shape('M-8 4 L-2 5 3 6 13 4 17 2 16 5 6 8 1 10 -5 8Z',b.light,b.ink);
      b.shape('M-7 -5 L-1 -8 6 -6 2 -3 -2 -3Z',b.accent,b.ink);
      b.oval(2,-4.2,2.7,1.65,b.light);b.dot(2,-5,b.ink,1.5);b.dot(16,-3,b.ink);
      b.line([[5,2],[10,1],[16,1]],b.ink,1);
      b.line([[11,1],[16,5],[23,7],[29,4+Math.sin(t*5)*2],[31,-1]],b.light,1);
      b.line([[-6,3],[-12,10],[-19,9+Math.sin(t*5)*2]],b.light,1);b.ctx.restore();
    }
    for(let i=0;i<7;i++){
      const a=sweep-.24-i*.38,z=Math.sin(a);if(!visible(z))continue;
      const x=(radius+6+i%3*2)*Math.cos(a),y=-4+29*z+5*Math.sin(a*2+.3);
      b.star(x,y,1+1.55*Math.pow(.5+.5*Math.sin(t*4+i*1.8),2),i%3?b.light:b.accent);
    }
  }

  // Every preset uses a prop from its battle. Its foreground pass follows the
  // beat of the event, independent of the ambient study behind the partner.
  function signature(b,p,t,age,front,aura){
    const beat=aura?frac(t/(3.3+p.voices*.21)):age;
    const angle=beat*TAU;
    const count=p.voices+2;
    for(let i=0;i<count;i++){
      const step=frac(beat+i/count),a=step*TAU,depth=Math.sin(a),side=i%2?1:-1;
      const x=Math.cos(a)*59,y=depth*19+4;
      if((depth>=0)!==front)continue;
      switch(p.mode){
        case 'fault':{
          const lift=Math.sin(Math.PI*step),xx=side*(29+(i>>1)*15),yy=22-lift*lift*11;
          b.place(xx,yy,side*(1-lift)*.28,.56+lift*.45,()=>{
            b.shape('M-5 4 L-6 -3 -2 -12 3 -15 7 -6 6 5Z',b.body,b.ink);
            b.shape('M-2 -12 L3 -15 1 -4 -4 2Z',b.light);
            b.line([[-5,4],[0,1],[2,-4],[5,-5]],b.accent);
          });break;}
        case 'tide':{
          if(i>1){b.oval(x,y+4,2+4*step,1.2,b.light,true);break;}
          const up=Math.sin(a),xx=side*(45+18*Math.cos(a)),yy=13-Math.max(0,up)*39+Math.min(0,up)*3;
          b.ctx.save();b.ctx.translate(xx,yy);b.ctx.scale(side,1);
          fish(b,0,0,.78*Math.cos(a),p.key==='hell-misty'?.62:.45,t+i,p.key==='hell-misty');b.ctx.restore();break;}
        case 'spark':{
          const xx=side*(34+(i>>1)*13),yy=-17+8*Math.sin(angle+i);
          b.oval(xx,yy,3.4,3.4,b.body);b.star(xx,yy,3.5,b.light);
          if(step<.42){const dx=side*13;b.line([[xx,yy],[xx+dx*.44,yy-8],[xx+dx*.3,yy-2],[xx+dx,yy-13]],b.light,1.8);}break;}
        case 'bloom':{
          const k=.4+.44*(.5+.5*Math.sin(a));
          for(let n=0;n<5;n++)b.place(x,y,n*TAU/5+angle,k,()=>{
            b.shape('M0 0 Q-8 -6 -3 -11 L0 -9 2 -12 Q8 -6 0 0Z',i%2?b.accent:b.light,b.ink);
          });b.dot(x-1,y-1,b.light,2);break;}
        case 'prism':{
          const scale=.43+.33*(1+depth)/2;
          b.place(x,y-3,a*.15,scale,()=>{
            b.shape('M0 -15 L8 -4 6 11 -2 16 -7 6 -7 -8Z',b.body,b.ink);
            b.shape('M0 -15 L2 2 -2 16 -5 3Z',b.light);
            b.line([[-7,-8],[2,2],[8,-4]],b.accent,1.5);
          });if(i===0)b.star(x+3,y-6,2+2*Math.pow(Math.cos(angle),8));break;}
        case 'furnace':{
          const xx=side*(38+(i>>1)*10)+5*Math.sin(a),yy=24-step*55;
          b.place(xx,yy,.32*side,.48+.6*Math.sin(Math.PI*step),()=>{
            b.shape('M0 6 Q-8 2 -4 -5 L-2 -3 2 -14 Q1 -6 6 -4 Q9 1 3 5Z',b.accent,b.ink);
            b.shape('M-1 4 Q-3 0 2 -5 Q2 -1 4 1 L1 4Z',b.light);
          });break;}
        case 'eclipse':{
          const xx=x,yy=y-5,flare=.5+.5*Math.cos(a);
          b.oval(xx,yy,3.2+flare*1.8,4.3+flare,b.accent);b.oval(xx+1.7,yy-1.3,3.5,4.2,b.ink);
          b.line([[xx,yy+4],[xx-3,yy+8],[xx-2,yy+12]],b.body);break;}
        case 'regalia':{
          const xx=x*.86,yy=y-9;b.place(xx,yy,Math.sin(a)*.35,.53,()=>{
            b.shape('M0 -9 L5 -3 4 5 0 8 -5 3 -4 -4Z',b.accent,b.ink);
            b.line([[-4,-4],[0,-1],[4,-3]],b.light,2);
          });if(i===0)b.star(xx-2,yy-4,3.5);break;}
        case 'comet':{
          const trail=[];for(let k=0;k<7;k++){const u=a-k*.056;trail.push([Math.cos(u)*59,4+Math.sin(u)*19]);}
          ribbon(b,trail,1.8,b.accent);b.star(x,y,3.8,b.light);break;}
      }
    }
  }

  // The signature beat resolves at the edge of the field, leaving the active
  // Pokémon's face and the opponent's target marker readable.
  const finales={
    brock:['arch',-1,4], 'brock-tunnel':['arch',1,6], giovanni:['faultline',1,5],
    bruno:['faultline',-1,3], 'rocket-moon':['meteor',-1,3], 'rocket-viridian':['gate',1,3],
    misty:['spray',-1,5], 'misty-cape':['sails',1,2], 'rocket-bridge':['coins',1,4],
    'lt-surge':['coil',1,4],'ash-cerulean':['fork',-1,3],'lance-rocket':['gate',-1,2],
    erika:['corolla',-1,8], 'erika-road':['seeds',1,5],athena:['butterfly',1,3],
    sabrina:['mirrors',-1,7],lorelei:['icefall',1,4],'sabrina-focus':['chime',1,7],
    blaine:['kiln',1,7],'ash-cinnabar':['plume',-1,3],koga:['butterfly',-1,5],
    agatha:['lanterns',1,5],apollo:['eclipse',-1,2],lambda:['masks',1,2],
    champion:['laurel',1,6],'rocket-celadon':['corolla',1,4],'first-win':['laurel',-1,3],
    rival:['pennant',1,3],'rival-route22':['twinstar',-1,2],'silph-showdown':['gears',1,3]
  };
  function finale(b,p,t,phase,front){
    const spec=finales[p.key.slice(5)];if(!spec)return;
    const [kind,side,count]=spec;
    const pulse=Math.sin(Math.PI*limit((phase-.18)/.72));
    if(pulse<.035)return;
    const c=b.ctx;c.save();c.globalAlpha*=pulse;
    for(let i=0;i<count;i++){
      const u=i/Math.max(count-1,1),delay=limit((phase-.18-u*.22)/.33),lift=ease(delay);
      if(!lift)continue;
      const x=side*(28+u*44),y=22-42*Math.sin(u*Math.PI*.8)*lift;
      if(front!==(i%3===1))continue;
      switch(kind){
        case 'arch':b.line([[x,23],[x,23-26*lift],[x-side*9,21-31*lift]],b.light,1.5);break;
        case 'faultline':{
          const h=lift*(8+(1-u)*12);
          b.line([[x-side*9,24],[x,22-h],[x+side*4,27-h],[x+side*10,21]],b.ink,4);
          b.line([[x-side*9,23],[x,21-h],[x+side*4,26-h]],b.accent,1.6);
          b.dot(x+side*5,13-h,b.light,2);break;}
        case 'spray':{const a=.3+u*2.45;b.line([[side*53,9],[side*(53+Math.cos(a)*13*lift),8-Math.sin(a)*18*lift]],b.light);break;}
        case 'sails':b.place(x,2+u*10,side*.14,.66*lift,()=>{b.shape('M0 -20 L-12 1 0 -2Z',b.light,b.ink);b.shape('M2 -14 L10 -1 2 -2Z',b.accent,b.ink);});break;
        case 'coins':b.oval(x,24-Math.sin(phase*Math.PI+u*.8)*27,1+3*Math.abs(Math.cos(t*5+i)),4,b.light);break;
        case 'fork':case 'coil':case 'gate':{
          const yy=kind==='gate'?-14:y,xx=kind==='gate'?side*(32+i*15):x;
          if(kind==='gate'){b.line([[xx,24],[xx,24-42*lift]],b.body,2);b.dot(xx-2,yy-2,b.accent,4);}
          else if(kind==='coil')b.oval(xx,yy,5,2+lift*3,b.accent,true);
          else b.line([[xx-7,yy-5],[xx+1,yy],[xx-2,yy+5],[xx+9,yy+9]],b.light,2);break;}
        case 'corolla':case 'seeds':{const a=u*TAU+t*.35,xx=side*52+Math.cos(a)*14*lift,yy=-12+Math.sin(a)*12*lift;
          leaf(b,xx,yy,a+1,.84);if(kind==='seeds')b.star(xx,yy-5,1.8);break;}
        case 'butterfly':{
          const yy=y+Math.sin(t*3+i)*3;b.place(x,yy,side*.26,.42*lift,()=>{
            const k=.28+.72*Math.abs(Math.cos(t*4+i));c.scale(k,1);
            b.shape('M0 0 Q-15 -17 -17 -8 Q-19 1 -8 3 Q-13 10 -8 12 Q-4 13 0 2 Q4 13 8 12 Q13 10 8 3 Q19 1 17 -8 Q15 -17 0 0Z',b.accent,b.ink);b.dot(-9,-4,b.light,2);b.dot(7,-4,b.light,2);
          });break;}
        case 'mirrors':case 'icefall':{const xx=side*(25+u*50),yy=kind==='icefall'?-36+delay*48:-28+Math.sin(u*Math.PI)*8;
          b.place(xx,yy,u*.42-.25,.48+.26*lift,()=>{b.shape('M0 -10 L4 -5 2 8 -2 12 -4 2Z',b.light,b.body);});break;}
        case 'chime':case 'lanterns':{const xx=side*(27+u*44),yy=y-4+Math.sin(t*2+i)*3;
          if(kind==='chime'){b.line([[xx,-32],[xx,yy]],b.body);b.oval(xx,yy,2,3,b.light);}
          else{b.oval(xx,yy,3,4,b.accent);b.star(xx,yy,2.5);b.dot(xx-1,yy-5,b.ink,2);}break;}
        case 'kiln':case 'plume':{const a=(u-.5)*2.5,xx=side*50+Math.sin(a)*17*lift,yy=12-Math.cos(a)*32*lift;
          b.line([[side*50+(xx-side*50)*.65,12+(yy-12)*.65],[xx,yy]],b.accent,1.4);b.star(xx,yy,2.5);break;}
        case 'eclipse':case 'masks':{b.place(side*(42+u*17),-15+u*6,.12*side, .65*lift,()=>{b.oval(0,0,7,8,b.light);b.oval(3,-2,6,7,b.ink);if(kind==='masks')b.line([[-4,-1],[-1,0],[1,-1]],b.accent);});break;}
        case 'laurel':{for(const s of [-1,1])leaf(b,s*(25+17*Math.sin(u*2.4)),14-u*39,s*(1.05-u*.5),.65*lift);break;}
        case 'pennant':case 'twinstar':case 'meteor':{const xx=x,yy=19-delay*(17+12*u);b.line([[xx-side*10,yy+8],[xx,yy]],b.accent,2);b.star(xx,yy,(kind==='twinstar'?4.5:2.7)*lift);break;}
        case 'gears':{b.oval(x,y,5,5,b.light,true);for(let j=0;j<4;j++){const a=t*2+j*Math.PI/2;b.dot(x+5*Math.cos(a),y+5*Math.sin(a),b.accent,2);}break;}
      }
    }c.restore();
  }

  function fieldCrescendo(b,p,t,phase,power,front){
    if(power<=.01)return;
    const c=b.ctx;c.save();c.globalAlpha*=power;
    // The arc crosses the floor in front and the far horizon behind the actor.
    const arch=(color,weight,span,high,offset=0)=>{
      const points=[];for(let j=0;j<=24;j++){
        const v=j/24;points.push([(v*2-1)*span,(front?19:6)+(front?1:-1)*Math.sin(v*Math.PI)*high+offset]);
      }ribbon(b,points,weight,color);
    };
    if(p.mode==='fault'){
      if(!front){
        const crown=p.key==='hell-brock-tunnel'||p.key==='hell-brock';
        for(let i=-3;i<=3;i++){
          const x=i*13,y=(crown?-34:22)+Math.abs(i)*(crown?4:-2)+(1-power)*14;
          b.place(x,y,i*.16,.82,()=>{
            b.shape('M-7 -4 L5 -7 8 2 3 7 -6 5Z',b.body,b.ink);
            b.shape('M-7 -4 L5 -7 3 -3 -4 0Z',b.light);b.line([[2,-2],[0,2],[4,4]],b.accent);
          });
        }
      }else arch(b.accent,1.1,68,6,-2);
    }else if(p.mode==='tide'){
      if(front){for(let j=0;j<2;j++)arch(j?b.light:b.body,1.7-j*.55,69-j*8,6+j*3,j*3);}
      else if(p.key==='hell-misty'){
        const a=phase*Math.PI, x=-68+136*phase,y=12-46*Math.sin(a);
        fish(b,x,y,-.48*Math.cos(a),.98,t,true);
        for(let j=0;j<4;j++)b.dot(x-12-j*3,y+4+j*j*.7,b.light,2);
      }
    }else if(p.mode==='prism'){
      if(!front){const crown=p.key==='hell-lorelei';
        for(let j=-3;j<=3;j++){
          const x=j*16,y=-32+Math.abs(j)*2,h=crown?10+4*Math.cos(j*1.4):6;
          b.place(x,y,j*.09,.84*power,()=>{
            b.shape(crown?'M-4 0 L-2 -8 3 -13 6 -5 3 3 0 12Z':'M0 -9 L7 -1 0 8 -7 -1Z',b.body,b.ink);
            b.line([[0,-h],[2,-2],[-1,5]],b.light,1.6);
          });
        }
      }else arch(b.light,1.2,60,7);
    }else if(p.mode==='spark'||p.mode==='furnace'){
      if(front){arch(b.accent,1.6,67,7);return c.restore();}
      for(let s of [-1,1]){
        const coords=[];for(let j=0;j<=10;j++){const u=j/10;coords.push([s*(67-44*u),7-36*Math.sin(u*1.62)+(p.mode==='spark'?(j%2?4:-3):Math.sin(t*4+u*9)*4)]);}
        b.line(coords,b.ink,3.5);b.line(coords,b.accent,2.1);ribbon(b,coords,1,b.light);b.star(...coords[10],3.5);
      }
    }else if(p.mode==='eclipse'){
      if(!front){
        const x=13*Math.cos(t*.7),y=-30;c.save();c.translate(x,y);
        b.oval(0,0,13,13,b.light);b.oval(3+3*Math.cos(phase*Math.PI),-2,12,12,b.ink);
        for(let j=0;j<8;j++){const a=j*TAU/8+t*.18;b.dot(17*Math.cos(a),17*Math.sin(a),b.accent,1.6);}c.restore();
      }else arch(b.body,1.7,53,8);
    }else if(p.mode==='bloom'){
      if(!front){for(let j=0;j<9;j++){
        const u=j/8,x=(2*u-1)*53,y=-8-22*Math.sin(u*Math.PI);
        leaf(b,x,y,u*2.15-1.05,1.05);
        if(j%2===0)b.place(x,y-4,t*.45+j,.53,()=>{for(let n=0;n<5;n++){const a=n*TAU/5;b.oval(5*Math.cos(a),5*Math.sin(a),3.3,3.3,b.accent);}b.dot(-1,-1,b.light,2);});
      }}else arch(b.body,1.3,60,6);
    }else if(p.mode==='regalia'){
      if(!front){arch(b.light,1.7,59,38);for(let j=0;j<5;j++){const u=(j+1)/6;b.star((u*2-1)*59,6-38*Math.sin(u*Math.PI),2.8);}}
      else arch(b.accent,1.45,62,9);
    }else if(p.mode==='comet'){
      const sign=p.key==='hell-rival'?-1:1,coords=[];
      for(let j=0;j<18;j++){const u=j/17;coords.push([sign*(2*u-1)*68,(front?18:-6)-17*Math.sin(u*Math.PI)-5*u]);}
      ribbon(b,coords,2.5,b.body);ribbon(b,coords,1.05,b.light);const n=Math.floor(phase*16);b.star(...coords[n],4);
    }
    c.restore();
  }

  function sealScene(b,p,t,g,age,aura,pass,effect,style){
    const impact=effect.impactPhase;
    const surge=impact==null?0:Math.sin(Math.PI*impact)*(effect.impactKind==='guard'?-.55:1);
    const phase=impact??(aura?frac(t/(4.4+p.voices*.21)):age);
    const power=Math.sin(Math.PI*limit((phase-.15)/.79))*(impact==null?.82:1);
    if(p.mode==='wyrm'){
      if(pass!=='front'){
        wake(b,'storm',t,g);
        for(let i=0;i<3;i++){
          const a=t*1.46-i*1.8;const path=[];
          for(let j=0;j<12;j++){const v=a-j*.035;path.push([71*Math.cos(v),-2+27*Math.sin(v)+6*Math.sin(2*v)]);}
          ribbon(b,path,.8,b.body);
        }
        dragonFlight(b,t,g,false,style,surge);
      }
      if(pass!=='back')dragonFlight(b,t,g,true,style,surge);
      return;
    }
    const beat=aura?.23+.72*(.5-.5*Math.cos(t*TAU/3.2)):age;
    const bloom=ease((beat-.22)/.34);
    if(pass!=='front'){
      rimLight(b,p.scene,t,g);wake(b,p.scene,t,g);
      painters[p.scene](b,t,g);
      b.ctx.save();b.ctx.globalAlpha*=.55*bloom;
      b.ctx.translate(0,-9*bloom);b.ctx.scale(.78,.78);painters[p.crest](b,t+.7,g*bloom);b.ctx.restore();
      sealTraces(b,p,t,beat,false,aura);
      signature(b,p,t,age,false,aura);
      finale(b,p,t,phase,false);
      fieldCrescendo(b,p,t,phase,power,false);
      motes(b,p.scene,t,g,effect);
    }
    if(pass!=='back'){
      sealTraces(b,p,t,beat,true,aura);
      signature(b,p,t,age,true,aura);
      finale(b,p,t,phase,true);
      fieldCrescendo(b,p,t,phase,power,true);
      accents(b,p.crest,t,g,age,aura);
    }
  }

  // Scene ids stay independent of the translated titles and line pagination.
  const sceneStudies = {
    'pewter-afterglow':'bed','cerulean-crossing':'undertow','vermilion-current':'call','celadon-greenhouse':'garden',
    'fuchsia-traces':'traces','saffron-reflection':'signal','cinnabar-records':'weather','viridian-cedar':'breeze',
    'forest-pikachu-grove':'call','bill-cottage-ticket':'post','vermilion-bike-voucher':'rookie','celadon-bike-exchange':'chime',
    'ss-anne-captain':'undertow','route16-fly-house':'reunion','safari-secret-house-surf':'footbridge','safari-gold-teeth-strength':'twin',
    'lavender-fuji-rescue':'doorstep','cinnabar-mansion-key':'post','route3-partner-camp':'supper','vermilion-rocket-promise':'shadow',
    'saffron-manga-evidence':'post','seafoam-autonomous-rescue':'snowfall','yellow-forest-listening':'bush','bill-lighthouse-unknown':'runes',
    'celadon-rocket-trio-ledger':'post','saffron-viridian-rocket-ledger':'traces','route24-abandoned-partner':'weather',
    'vermilion-butterfree-migration':'rehearsal','celadon-jessie-exit-rehearsal':'spots','fuchsia-blue-empty-crate':'hello',
    'five-meadow-jessie-houndour':'supper','outcast-tidal-shells':'undertow','ember-quiet-perch':'weather','water-path-drift-branch':'breeze',
    'power-plant-paired-signal':'signal','zangoose-seviper-boundary-survey':'traces','lost-cave-lantern-escrow':'moonmap',
    'water-labyrinth-feebas-log':'footbridge','sevault-canyon-medicine-track':'relief','rock-tunnel-retired-lure-coil':'call',
    'cape-brink-two-weather-logs':'dusksea','green-path-moving-tree':'bush','mother-window-light':'hush'
  };
  const castStudies = {
    大木博士:'album',妈妈:'hush',小茂:'ace',小智:'call',皮卡丘:'call',小刚:'bed',小霞:'footbridge',马志士:'call',
    莉佳:'garden',阿桔:'shadow',娜姿:'chime',夏伯:'weather',坂木:'burrow',乔伊:'relief',正辉:'signal',科拿:'snowfall',
    希巴:'bed',菊子:'cipher',渡:'reunion',武藏:'spots',小次郎:'garden',喵喵:'hello',露璃娜:'dusksea',希罗娜:'cipher',竹兰:'cipher','短裤少女·阿枚':'rookie',
    卡露妮:'rehearsal',赤红:'pause',玛俐:'hush',梨花:'favorite',小蓝:'twopages',小黄:'bush',兰斯:'signal'
  };
  // Pair a moving foreground prop with a second illustration across the partner.
  const pairs = {
    hello:['camera','tracks'], breeze:['sign','fern'], trio:['case','parcel'], moonmap:['map','compass'],
    footbridge:['tower','sonar'], supper:['pot','hearth'], burrow:['cart','fossil'], doorstep:['tonic','lantern'],
    twopages:['book','moth'], wrapped:['case','flame'], bush:['scope','veil'], newfaces:['camera','canopy'],
    twin:['medal','silver'], call:['radio','circuit'], spots:['stage','wings'], pause:['case','whale'],
    dusksea:['tower','sail'], cipher:['map','clock'], rehearsal:['stage','moth'], rookie:['radio','flag'],
    hush:['music','bells'], favorite:['book','lantern'], bed:['cart','bedrock'], garden:['pot','press'],
    chime:['chime','silver'], shadow:['scope','tracks'], weather:['map','storm'], ace:['medal','feather'],
    relief:['tonic','press'], undertow:['tower','breaker'], signal:['radio','mine'], rematch:['cup','wings'],
    album:['camera','press'], traces:['sign','boot'], moonstone:['cart','frost'], afterbeat:['music','sonar'],
    post:['letter','parcel'], runes:['book','fossil'], reunion:['letter','feather']
  };

  function keepsake(b,p,t,g,stamp) {
    const {ctx,ink,body,light,accent,shape,line,oval,star,dot,place}=b;
    const metal='#d1e4ef', paper='#fff0bc', shade='#765267', wood='#b97b46';
    const sway=Math.sin(t*4), beat=frac(t*.72), pulse=Math.sin(beat*Math.PI);
    const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
    const emblem=(x,y,size=1)=>ctx.drawImage(stamp,x-3*size,y-3*size,7*size,7*size);
    const prop=pairs[p.key][0];
    place(-54,prop==='tower'||prop==='sign'?0:-6+sway*2,0,g,()=>{
      switch(prop){
        case 'sign':
          place(0,26,(1-g)*.75+.036*sway,1,()=>{
            rect(-4,-52,8,54,ink);rect(-3,-51,5,53,wood);rect(-2,-51,1,49,paper);
            for(const side of [1,-1])place(0,-28-side*8,side*.085,1,()=>{
              ctx.scale(side,1);
              shape('M-18 -6H13L21 0 13 6H-18Z',side===1?paper:body,ink);
              line([[-18,-4],[12,-4],[17,0]],light);
              rect(-17,3,30,2,side===1?wood:accent);
              line([[3,0],[14,0],[11,-2]],ink,1.5);
              dot(-14,-2,shade,2);dot(-2,-2,ink,2);
            });
          });
          for(let j=0;j<5;j++)leaf(b,-10+j*4,26,sway*.24+(j-2)*.4,.65+j%2*.5);
          break;
        case 'camera':
          place(-6,-8,-.23,.88,()=>{
            rect(-17,-20,27,32,ink);rect(-16,-19,25,30,paper);rect(-14,-17,21,21,accent);
            emblem(-6,-8,2);
          });
          shape('M-20 -8H-7L-4 -13H6L9 -8H20V12H-20Z',body,ink);
          rect(-19,-7,38,5,metal);rect(-19,1,38,9,shade);rect(-15,-11,6,3,accent);
          for(const [r,c] of [[11,ink],[9,metal],[8,accent],[6,ink]])oval(3,2,r,r,c);
          oval(1,0,2,2,light);rect(12,-6,5,3,light);star(15,-5,2+10*pulse**12);
          break;
        case 'case':
          rect(-20,-5,40,20,ink);rect(-19,-4,38,18,body);
          rect(-18,11,36,3,accent);rect(-17,0,34,2,light);
          place(0,-4,0,1,()=>{
            ctx.scale(1,.3+g*.65+sway*.05);
            shape('M-20 0V-14H-16V-17H16V-14H20V0Z',body,ink);
            rect(-17,-13,34,12,shade);rect(-15,-11,30,9,ink);
          });
          if(p.key==='wrapped'){
            place(0,-8-pulse*5,sway*.18,1,()=>{
              shape('M-10 -4L-3 -11 7 -9 11 0 3 8 -7 6Z',accent,ink);
              shape('M-9 -4L-3 -10 6 -8 1 -2Z',light);
              shape('M1 -2L7 -8 10 0 3 7Z',body);
              star(-4,-7,3+pulse*3);
            });
          }else if(p.key==='pause'){
            oval(0,-7,10,10,ink);oval(0,-7,9,9,paper);
            shape('M-9 -7A9 9 0 0 1 9 -7Z',body);
            rect(-9,-8,18,2,ink);oval(0,-7,3,3,ink);oval(0,-7,2,2,light);
            star(-4,-12,2+3*pulse);
          }else for(let j=-1;j<=1;j++)place(j*11,-5-4*Math.abs(Math.sin(t*3+j)),0,1,()=>{
            oval(0,0,6,6,ink);oval(0,0,5,5,paper);
            shape('M-5 0A5 5 0 0 1 5 0Z',j===0?body:accent);
            rect(-5,-1,10,2,ink);rect(-1,-1,2,2,light);dot(-3,-4,light,2);
          });
          rect(-3,3,6,5,paper);rect(-1,4,2,2,shade);
          break;
        case 'map':
          shape('M-20 -15L-7 -19 7 -14 20 -18V14L7 18 -7 14 -20 18Z',paper,ink);
          shape('M-7 -18L7 -13V17L-7 13Z','#dfb47a');
          line([[-17,12],[-11,7],[-10,-2],[-2,-5],[3,1],[8,2],[14,-6]],body,2);
          for(let j=0;j<7;j++)dot(-15+4*j,10-j*2+Math.sin(j*2)*2,shade);
          place(-14+27*beat,8-13*beat,0,.85,()=>{oval(0,0,4,4,accent);star(0,-1,3);});
          emblem(11,-9,2);
          break;
        case 'tower':
          place(0,-13,0,1,()=>{
            ctx.save();ctx.globalAlpha*=.25+.14*pulse;
            ctx.scale(Math.cos(t*4),1);shape('M0 -3L33 -16V6L0 2Z',light);ctx.restore();
          });
          shape('M-11 23L-6 -10H6L11 23Z',paper,ink);
          shape('M-7 -7L7 -3 8 4 -8 0ZM-9 8L9 13 10 20 -10 15Z',body);
          rect(-9,-18,18,10,ink);rect(-7,-16,14,6,light);rect(-1,-16,2,6,wood);
          shape('M-12 -17L0 -26 12 -17Z',accent,ink);rect(-12,-10,24,3,ink);rect(-3,15,6,8,ink);
          star(4*Math.sin(t*4),-13,3+4*pulse);
          for(let j=0;j<3;j++)oval(0,24+j*3,12+j*4+sway*3,1.5,j===1?light:body,true);
          break;
        case 'pot':
          shape('M-17 -6H17L15 6 9 11H-9L-15 6Z',body,ink);
          oval(0,-6,17,5,ink);oval(0,-5,15,3,accent);
          rect(-21,-5,6,3,metal);rect(15,-5,6,3,metal);rect(-11,-1,3,6,light);
          if(p.shape==='bud'){
            for(let j=-1;j<=1;j++){
              line([[0,-5],[j*10,-16+j*j*4]],'#5fca8a',2);
              leaf(b,0,-6,j+sway*.1,1.2);emblem(j*11,-18+j*j*5,2);
            }
          }else{
            for(let j=0;j<4;j++){
              const v=frac(beat+j/4);oval((j-2)*5+sway*3,-8-17*v,1.2+v,1.2+v,light,true);
              place(j*7-11,20+sway,Math.sin(t*6+j)*.25,1,()=>star(0,-3,5+j%2*2,light));
            }
            line([[-15,24],[14,20]],wood,4);line([[-15,20],[14,24]],shade,4);
          }
          break;
        case 'cart':
          for(const j of [-1,0,1])place(j*9,-5+(j?2:-5),j*.43,1,()=>{
            shape('M-7 2L-5 -10 0 -15 6 -9 6 3Z',body,ink);
            shape('M-5 0L-4 -9 0 -13 1 -5Z',light);
            shape('M0 -5L5 -9 5 0 1 1Z',accent);star(1,-12,3+sway);
          });
          shape('M-20 -5H20L15 10H-15Z',shade,ink);rect(-21,-6,42,3,metal);
          rect(-15,0,30,2,body);rect(-13,5,26,2,accent);
          for(const x of [-10,10])place(x,13,t*5,1,()=>{
            oval(0,0,6,6,ink);oval(0,0,4,4,metal);rect(-3,-1,6,2,shade);dot(-1,-1,light,2);
          });
          rect(-23,19,46,2,ink);rect(-22,19,44,1,metal);
          break;
        case 'tonic':
          for(let j=0;j<2;j++)place(j*19-11,j?0:5,j?.15:-.2,j?1:.7,()=>{
            shape('M-6 -14H6V-6L11 -2V14L7 18H-7L-11 14V-2L-6 -6Z',metal,ink);
            rect(-6,-19,12,7,wood);rect(-7,-18,14,3,paper);
            rect(-10,-2,20,16,body);rect(-7,14,14,3,accent);rect(-9,-3,18,2,light);
            rect(-8,-1,2,9,light);emblem(0,6);
            for(let n=0;n<3;n++)dot(n*4-3,12-frac(beat+n/3)*13,light,2);
          });
          break;
        case 'book':
          shape('M-21 -13L-2 -11 0 -8 2 -11 21 -13V15L2 17 0 20 -2 17 -21 15Z',body,ink);
          for(const side of [-1,1]){
            ctx.save();ctx.scale(side,1);
            shape('M0 -10Q7 -15 19 -15V12Q6 12 0 16Z',paper,ink);
            if(side===1)emblem(9,-2,2);
            else for(let j=0;j<4;j++)line([[3,j*4-6],[9,j*4-8],[16,j*4-8]],shade);
            ctx.restore();
          }
          place(0,0,0,1,()=>{
            ctx.scale(Math.cos(beat*Math.PI),1);
            shape('M0 -10Q10 -18 18 -14V10L0 15Z',light,shade);
            rect(4,-5,10,2,accent);rect(4,0,7,1,body);
          });
          line([[-4,12],[-5,22]],accent,3);
          break;
        case 'scope':
          shape('M-4 -12H4L8 3H-8Z',accent,ink);
          for(const x of [-9,9]){
            place(x,0,0,1,()=>{
              rect(-6,-15,12,7,ink);rect(-5,-14,10,3,metal);
              shape('M-6 -10H6L10 7H-10Z',body,ink);
              for(const [r,c] of [[10,ink],[8,metal],[7,accent],[5,ink]])oval(0,7,r,r,c);
              oval(2*sway-1,5,2,2,light);star(-3,3,3);
            });
          }
          break;
        case 'medal':
        case 'cup':
          for(const side of [-1,1])place(side*11,-6,side*.35,1,()=>{
            oval(0,0,8,10,wood,true);oval(0,-1,7,9,paper,true);
          });
          if(prop==='cup'){
            shape('M-15 -16H15L11 -1 4 5 2 15 10 17V20H-10V17L-2 15 -4 5 -11 -1Z',body,ink);
            rect(-16,-16,32,3,paper);rect(-9,-11,3,8,light);rect(-12,20,24,3,wood);
            emblem(0,-5);
          }else{
            shape('M-12 4L-15 24 -6 19 -2 26 2 4ZM2 4L4 24 9 18 16 22 11 3Z',accent,ink);
            for(const [r,c] of [[16,ink],[15,paper],[13,wood],[11,ink]])oval(0,-4,r,r,c);
            emblem(-1,-5,2);
          }
          star(-12,-14,2+5*pulse**4);
          break;
        case 'radio':
          line([[-11,-7],[-17,-25]],ink,3);line([[-11,-7],[-17,-25]],metal);
          oval(-17,-25,2,2,light);
          shape('M-18 -11H16L20 -7V12L17 15H-16L-20 11V-9Z',body,ink);
          rect(-17,-8,34,11,ink);rect(-16,-7,32,9,accent);
          for(let j=0;j<7;j++){
            const height=2+Math.round(5*Math.abs(Math.sin(j*2+t*6)));
            rect(-14+j*4,1-height,2,height,light);
          }
          for(let j=0;j<3;j++)rect(-15,5+j*3,16,1,ink);
          oval(11,9,5,5,ink);oval(11,9,3,3,metal);
          for(let j=0;j<3;j++){
            const r=4+frac(beat+j/3)*12;
            line([[-17+r*.6,-25-r*.8],[-17+r,-25-r*.4],[-17+r,-25+r*.2]],light,1.4);
          }
          break;
        case 'stage':
          rect(-22,-20,44,4,wood);rect(-22,17,44,4,accent);
          for(const side of [-1,1]){
            ctx.save();ctx.scale(side,1);
            ctx.translate(-2*(1-g)+sway,0);
            shape('M1 -18H20V17H11L15 4Q6 -4 1 -18Z',body,ink);
            shape('M6 -17H11L16 3Z',accent);
            rect(14,3,6,3,paper);rect(1,-18,19,2,light);
            ctx.restore();
          }
          star(0,-1,7+2*sway,accent);star(0,-1,4+2*sway);
          for(const x of [-17,-9,0,9,17])dot(x,17,light,2);
          break;
        case 'music':
          shape('M-18 3H17V17H-18Z',body,ink);
          rect(-18,3,35,3,light);rect(-16,14,31,3,accent);rect(-5,7,10,4,ink);
          line([[-15,3],[-14,-7],[-7,-11]],paper,3);
          shape('M-10 -7Q1 -12 3 -23L18 -7Q6 -10 -7 -3Z',body,ink);
          oval(11,-16,9,9,paper);oval(11,-16,7,7,accent);oval(11,-16,4,4,ink);
          line([[17,8],[23,8],[23,12+sway*4]],paper,2);
          oval(23,12+sway*4,2,2,wood);emblem(-8,-19+sway*3);
          break;
        case 'chime':
          rect(-20,-26,40,3,wood);
          for(let j=-1;j<=1;j++)place(j*13,-23,Math.sin(t*4+j)*.26,j?.72:1,()=>{
            rect(-1,0,2,12,metal);
            shape('M-7 23L-6 15 -2 10H2L6 15 7 23Z',body,ink);
            rect(-6,21,12,2,light);rect(-4,15,2,5,light);
            rect(0,23,1,8,metal);rect(-3,31,7,13,paper);rect(-2,32,4,6,accent);
            star(0,26,2+pulse);
          });
          break;
        case 'letter':
          shape('M-19 -6L0 -21 19 -6V15H-19Z',accent,ink);
          place(0,-5-8*pulse,.14,1,()=>{
            rect(-13,-12,26,23,shade);rect(-12,-11,24,21,paper);
            for(let j=0;j<3;j++)rect(-8,-7+4*j,13-j*2,1,wood);
            emblem(5,-4);
          });
          shape('M-19 -6L0 5 19 -6V15H-19Z',paper,ink);
          line([[-19,14],[0,3],[19,14]],wood);
          oval(0,6,5,5,body);star(0,5,3,light);
          break;
      }
    });
  }

  function miniature(b,p,t,g,effect) {
    const pass=effect.depthPass, companion=pairs[p.key][1], ctx=b.ctx;
    const colors=effect.inkColors||p.colors,stamp=pixelStamp(p,colors);
    ctx.imageSmoothingEnabled=false;
    if(pass!=='front'){
      rimLight(b,companion,t,g);
      ctx.save();
      ctx.beginPath();ctx.rect(10,-65,108,119);ctx.clip();
      painters[companion](b,t,g);
      ctx.restore();
      keepsake(b,p,t,g,stamp);
    }
    if(pass!=='back'){
      // The glint runs along the lower rim, clear of the sprite's face.
      const phase=frac(t*.82), points=[];
      for(let j=0;j<=24;j++){
        const x=j/12-1;
        points.push([x*59*g,27-13*x*x+2*Math.sin(t*5+x*6)]);
      }
      ctx.save();ctx.globalAlpha*=.48;
      b.line(points,b.body,2);
      b.line(points.slice(0,1+Math.ceil(phase*24)),b.light);
      ctx.restore();
      b.star(...points[Math.floor(phase*24)],2+2*Math.sin(phase*Math.PI));
      if(effect.impactPhase!=null)respondToHit(b,stamp,effect);
    }
    drawParticles(ctx,p,t,effect,stamp,colors);
  }

  // A hit sends the quest emblem along three trails. Incoming hits draw it inward.
  function respondToHit(b,stamp,effect){
    const phase=effect.impactPhase,guard=effect.impactKind==='guard';
    const pulse=Math.sin(Math.PI*phase),travel=ease(phase);
    const ctx=b.ctx;
    ctx.save();
    ctx.globalAlpha*=pulse;
    for(let i=-1;i<=1;i++){
      const x=Math.round(guard?72-travel*38:28+travel*54);
      const y=Math.round(-8+i*(guard?20+12*travel:6+25*travel)-pulse*7);
      const trail=guard?4:-5;
      b.dot(x+trail*3,y+2,b.accent,2);
      b.dot(x+trail*2,y+1,b.light,2);
      ctx.drawImage(stamp,x-3,y-3);
      if(guard)ctx.drawImage(stamp,-x-3,y-3);
    }
    ctx.restore();
  }

  // Five waypoints trace the climb above the partner, clear of its face.
  const summits=[[-66,-28],[-38,-42],[-9,-36],[29,-46],[59,-28]];
  function starTrail(b,t,g,effect){
    const {ctx,body,light,accent,ink,shape,dot,place}=b;
    const phase=effect.impactPhase??0,pulse=Math.sin(phase*Math.PI);
    const guard=effect.impactKind==='guard',seed=effect.seed||1;
    function meteor(x,y,angle,size){
      place(Math.round(x),Math.round(y),angle,size,()=>{
        shape('M-29 -3H-10V-5H-4V-3H1V3H-7V5H-18V3H-11V1H-23V-1H-29Z',body);
        shape('M-20 -2H-8V-3H1V2H-11V0H-20Z',accent);
        shape('M-1 -6H1V-3H3V-1H6V1H3V3H1V6H-1V3H-3V1H-14V-1H-3V-3H-1Z',light);
        dot(-26,3,light,2);dot(-14,-7,body,2);
      });
    }
    if(effect.depthPass!=='front'){
      const count=limit(effect.particleCount||32,8,64);
      for(let i=0;i<count;i++){
        const x=(noise(seed,i)-.5)*163+(effect.wind||0)*8*Math.sin(t);
        const y=noise(seed+1,i)*56-51;
        dot(x,y,i%2?light:body,Math.sin(4*t+i)>.55?2:1);
      }
      ctx.save();ctx.globalAlpha*=.56;
      b.line(summits,ink,3);b.line(summits,body);
      ctx.restore();
      for(let i=0;i<summits.length;i++){
        const [x,y]=summits[i],glint=frac(t*.53-i/5);
        b.star(x,y,3+4*(1-glint)**6+pulse*2,i===4?accent:light);
      }
      place(55,14,0,g,()=>{
        shape('M-24 3L-9 -15 -5 -11 4 -29 14 -9 18 -13 29 3 4 9Z',ink);
        shape('M-21 2L-9 -12 -12 -4 4 -25 1 -5 9 -10 3 2 -3 6Z',body);
        shape('M-5 -12L4 -25 10 -12 5 -15 2 -12 2 -17Z',light);
        shape('M10 1L18 -10 26 2 19 -3Z',accent);
        b.star(4,-29,4+2*Math.sin(t*4));
      });
      const fall=frac(t*.64);
      ctx.save();ctx.globalAlpha*=Math.sin(fall*Math.PI);
      meteor(12+fall*47,-48+fall*32,.6,.88);
      ctx.restore();
      place(-55,-2+Math.round(2*Math.sin(t*3)),0,g,()=>{
        shape('M-4 -17V-24H4V-17ZM-2 -19H2V-22H-2Z',accent,ink);
        shape('M-8 -18H8L18 -8V8L8 18H-8L-18 8V-8Z',accent,ink);
        shape('M-7 -15H7L15 -7V7L7 15H-7L-15 7V-7Z',ink,light);
        shape('M-9 -9L0 -4 9 -9 4 0 9 9 0 4 -9 9 -4 0Z',body);
        for(let i=0;i<8;i++)dot(13*Math.cos(i*TAU/8)-1,13*Math.sin(i*TAU/8)-1,light,2);
        place(0,0,.8+.46*Math.sin(t*3)+pulse*(guard?-1:1),1,()=>{
          shape('M0 -16L5 0 0 16 -5 0Z',light,ink);
          shape('M0 -16L5 0 -5 0Z',accent);
          shape('M0 -16L0 0 -5 0Z',light);
          dot(-2,-2,ink,4);dot(-1,-1,body,2);
        });
      });
    }
    if(effect.depthPass==='back')return;
    const orbit=frac(t*.47),span=(guard?68-pulse*24:68+pulse*12)*g;
    for(let i=0;i<25;i++){
      const u=i/24,x=(2*u-1)*span,y=16+Math.sin(Math.PI*u)*12;
      dot(x,y,frac(orbit-u)<.22?light:body,i%4===0?2:1);
    }
    b.star((2*orbit-1)*span,16+Math.sin(Math.PI*orbit)*12,4);
    if(!pulse)return;
    ctx.save();ctx.globalAlpha*=pulse;
    const travel=ease(phase);
    if(guard){
      for(const side of [-1,1])meteor(side*(84-48*travel),4+18*travel,side===1?2.78:.36,1);
    }else{
      for(let i=-1;i<=1;i++)meteor(21+61*travel,-6+24*i*travel,.36*i,1);
    }
    ctx.restore();
  }

  function sceneProfile(questId,sceneId,speaker) {
    const quest = questProfiles[questId];
    if (quest) return quest;
    const id = String(sceneId || '').replace(/^(?:campaign|kanto-story-event):/,'');
    const key = sceneStudies[id] || castStudies[speaker];
    return profiles[key === 'snowfall' ? 'frost' : key];
  }

  function drawParticles(ctx,p,time,effect,stamp,colors) {
    const count = limit(effect.particleCount || 24,8,64), seed = effect.seed || 1;
    const alpha = ctx.globalAlpha;
    for (let i=0; i<count; i++) {
      const phase = noise(seed,i), cycle = frac(phase + time * .42);
      const angle = TAU * cycle, offset = noise(seed+1,i);
      const front = p.motion==='orbit' ? Math.sin(angle)>0 : i%3===0;
      if (effect.depthPass && front !== (effect.depthPass==='front')) continue;
      const sign = i%2 ? 1 : -1;
      let x = sign*(22+offset*52), y;
      if (p.motion==='orbit') {
        x = Math.cos(angle)*(43+offset*31);
        y = Math.sin(angle)*(16+offset*15)-12;
      } else if (p.motion==='drift') {
        x = 178*cycle-89;
        y = 60*offset-45+Math.sin(angle+phase*6)*9;
      } else {
        x += Math.sin(angle*2+offset*6)*7;
        y = 95*(p.motion==='fall' ? cycle : 1-cycle)-54;
      }
      x = Math.round(x+(effect.wind || 0)*cycle*18);
      y = Math.round(y);
      ctx.globalAlpha = alpha*(front ? 1 : .74)*(p.motion==='orbit' ? 1 : limit(Math.min(cycle,1-cycle)*6));
      if (i%4 || (Math.abs(x)>35 && Math.abs(y+5)<19)) {
        ctx.fillStyle=colors[i%3];
        ctx.fillRect(x,y,2,2);
        ctx.fillRect(x-sign*3,y+3,1,1);
      } else {
        ctx.drawImage(stamp,x-3,y-3);
      }
    }
    ctx.globalAlpha = alpha;
  }

  function sceneSpark(stage,p) {
    if (!stage || !p || root.document.hidden || root.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const canvas=root.document.createElement('canvas'), ctx=canvas.getContext('2d');
    if (!ctx) return;
    canvas.width=240;
    canvas.height=136;
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='position:absolute;inset:7% 0 auto;margin:auto;width:min(100%,86vh);height:auto;pointer-events:none;image-rendering:pixelated;z-index:5';
    stage.appendChild(canvas);
    const effect={particleId:'atelier-'+p.key,particleCount:16,scale:.84,seed:41};
    const start=root.performance.now();
    let frame, last=-50;
    function stop() {
      root.cancelAnimationFrame(frame);
      root.document.removeEventListener('visibilitychange',stop);
      canvas.remove();
    }
    function paint(now) {
      const elapsed=now-start;
      if (elapsed>=1650 || !canvas.isConnected) return stop();
      if (elapsed-last>=49) {
        last=elapsed;
        ctx.clearRect(0,0,240,136);
        ctx.globalAlpha=.87;
        draw(ctx,effect,elapsed/1650*1.55,240,136,'entry');
      }
      frame=root.requestAnimationFrame(paint);
    }
    root.document.addEventListener('visibilitychange',stop);
    frame=root.requestAnimationFrame(paint);
    return stop;
  }

  let cel,ctx;
  function draw(target,effect,time,width,height,style='entry'){
    const p=profile(effect.particleId);if(!p)return false;
    if(!cel){cel=root.document.createElement('canvas');cel.width=240;cel.height=136;ctx=cel.getContext('2d');}
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,240,136);
    const aura=style==='aura',age=limit(time/1.55),tempo=effect.speed||1;
    const g=aura?.86+.09*Math.sin(time*tempo*2):ease(age*(style==='move'?6:4)*tempo);
    const value=aura?1:limit(age*10)*limit((1-age)*5);
    const t=time*tempo;
    const custom=effect.inkColors||p.colors;
    const b=brush(ctx,{...p,colors:custom});
    ctx.save();ctx.translate(120,75);
    const mirror=effect.mirror?-1:1,zoom=style==='outcome'?1.07:style==='aura'?.83:1;
    ctx.scale(mirror*zoom,zoom);
    if(style==='move')ctx.translate((1-g)*-26,0);
    if(p.mode==='starfall')starTrail(b,t,g,effect);
    else if(p.shape)miniature(b,p,t,g,effect);
    else if(p.mode){sealScene(b,p,t,g,age,aura,effect.depthPass,effect,style);}else if(effect.depthPass!=='front'){
      rimLight(b,p.scene,t,g);wake(b,p.scene,t,g);painters[p.scene](b,t,g);motes(b,p.scene,t,g,effect);
    }
    if(!p.shape&&!p.mode&&effect.depthPass!=='back')accents(b,p.scene,t,g,age,aura);
    ctx.restore();
    const ratio=Math.min(width/170,height/94)*(effect.scale||1);
    target.save();target.imageSmoothingEnabled=false;target.globalAlpha*=value;
    target.drawImage(cel,(width-cel.width*ratio)/2,(height-cel.height*ratio)/2,cel.width*ratio,cel.height*ratio);
    target.restore();return true;
  }
  function medal(effect){return profile(effect.particleId);}
  function details(target,effect,time,width,height,style){
    const p=medal(effect)||profiles.compass;
    const b=brush(target,{...p,colors:effect.inkColors||effect.colors||p.colors});
    const k=Math.min(width/151,height/91)*(effect.scale||1);
    target.save();target.translate(width/2,height*.52);target.scale(k,k);
    target.globalAlpha*=style==='aura'?.72:limit(time*6)*limit((1.55-time)*4);
    motes(b,p.scene,time*(effect.speed||1),1,effect);
    target.restore();
  }
  const api={profiles,profile,medal,rewards,questProfiles,sceneProfile,sceneSpark,draw,details};
  if(!root.document&&typeof module==='object'&&module.exports)module.exports=api;
  if(root.document)root.KantoAtelier=api;
})(typeof window!=='undefined'?window:globalThis);
