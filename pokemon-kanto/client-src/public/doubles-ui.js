(() => {
  'use strict';
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const drafts = new WeakMap();
  function tacticalHint(move, snapshot = {}) {
    if (!move) return '';
    const parts = [], weather = snapshot.weather, id = move.id;
    if (snapshot.doubleBattle && move.target === 'allAdjacent') parts.push('范围攻击：也会命中搭档；可用守住或免疫特性配合。');
    if (snapshot.doubleBattle && move.target === 'allAdjacentFoes') parts.push('同时攻击两位对手；第三世代双目标时伤害减半。');
    if (['protect','detect'].includes(id)) parts.push(snapshot.doubleBattle?'抢先防护本回合攻击，可掩护搭档群攻；连续使用容易失败。':'抢先防护本回合攻击；连续使用容易失败。');
    if (['explosion','selfdestruct'].includes(id)) parts.push('使用后自身倒下；请留意搭档的防护。');
    if (id === 'helpinghand') parts.push('优先支援搭档，本回合其攻击伤害提高50%；搭档需选择攻击。');
    if (id === 'followme') parts.push('引走多数单体攻击，为搭档争取行动机会；无法引走群攻。');
    if (id === 'raindance') parts.push('雨天持续5回合：水招增强、火招减弱，打雷必中。');
    if (id === 'sunnyday') parts.push('晴天持续5回合：火招增强、水招减弱，日光束无需蓄力。');
    if (weather === 'raindance' && move.category !== 'Status') {
      if (move.type === 'Water') parts.push('雨天：水招伤害×1.5。');
      if (move.type === 'Fire') parts.push('雨天：火招伤害×0.5。');
      if (id === 'thunder') parts.push('雨天：打雷必中。');
    }
    if (weather === 'sunnyday' && move.category !== 'Status') {
      if (move.type === 'Fire') parts.push('晴天：火招伤害×1.5。');
      if (move.type === 'Water') parts.push('晴天：水招伤害×0.5。');
      if (id === 'solarbeam') parts.push('晴天：本回合直接发射，无需蓄力。');
    }
    return parts.join(' ');
  }
  function fieldSummary(snapshot) {
    const weather = {raindance:'雨天 · 水招增强，火招减弱',sunnyday:'晴天 · 火招增强，水招减弱',sandstorm:'沙暴 · 回合末持续损伤',hail:'冰雹 · 回合末持续损伤'}[snapshot.weather];
    const names = {reflect:'反射壁',lightscreen:'光墙',safeguard:'神秘守护',mist:'白雾',spikes:'撒菱'};
    return [weather, ...(snapshot.sides || []).flatMap((side,index) => (side.conditions || []).map(id => (index?'对手':'我方')+'：'+(names[id] || id)))].filter(Boolean).join('；');
  }
  function render(commandsContainer,{snapshot,busy=false,onSubmit,typeName=type=>type,moveEffectiveness=()=>'',spriteUrl=()=>'',itemArt=()=>null}={}){
    if(!commandsContainer||!snapshot)return;
    const commands=snapshot.request?.activeCommands||[],switches=snapshot.request?.switches||[],forced=snapshot.request?.forceSwitchSlots||commands.map(c=>c.forceSwitch),party=snapshot.sides?.[0]?.team||[],battleItems=snapshot.battleItems||[];
    const rules = snapshot.rules;
    busy = busy || !!snapshot.request?.wait;
    const replacement = forced.some(Boolean);
    const draftKey = JSON.stringify([snapshot.id,snapshot.turn,forced,commands.map(actor=>actor.uid||actor.name)]);
    const draft = drafts.get(commandsContainer), saved = draft?.key === draftKey ? draft.actors : [];
    const field = fieldSummary(snapshot);
    const reserves = switches.filter(mon => !mon.active && !mon.fainted && mon.hp > 0);
    const arena = commandsContainer.closest('.main-column')?.querySelector('.arena');
    const bagNote = rules?.itemLimit === 0 ? '本场禁用背包。' :
      Number.isInteger(rules?.remainingItems) ? `本场剩余道具次数：${rules.remainingItems}` : '';
    const targetOptions=party.map((mon,index)=>`<option value="${index+1}">${esc(mon.name)} #${index+1} · ${esc(mon.hp)}/${esc(mon.maxhp)} HP${mon.fainted?' · 倒下':mon.active?' · 上场':''}</option>`).join('');
    commandsContainer.innerHTML=`<section class="doubles-commands" aria-label="双打指令"><header><h2>双打指令</h2><p>为两只上场伙伴选好行动，再一次提交。</p>${bagNote ? `<p>${esc(bagNote)}</p>` : ''}</header>${field ? `<p class="doubles-field" role="status">${esc(field)}</p>` : ''}<div class="doubles-actors">${commands.map((actor,index)=>{
      const mon=party.find(mon=>mon.uid===actor.uid),force=!!forced[actor.actorSlot]||!!actor.forceSwitch,moveOptions=actor.moves||[],waiting=!force&&(actor.fainted||mon?.fainted||mon?.hp===0||replacement||!moveOptions.length),validMoves=moveOptions.filter(m=>!m.disabled&&m.pp!==0),options=validMoves.length?validMoves:moveOptions.slice(0,1);
      return `<article class="doubles-actor" data-actor="${actor.actorSlot}" data-force="${force}" data-pass="${waiting}"><h3><span>${index+1}</span>${esc(actor.name||`上场伙伴${index+1}`)}</h3>${waiting?'<p>本次无需行动，请为另一位伙伴下令。</p>':force?'<p class="doubles-required">需要替换倒下的伙伴</p>':`<label>行动<select data-action ${busy?'disabled':''}><option value="move">使用招式</option><option value="switch">换下场</option>${battleItems.length?'<option value="item">使用战斗药品</option>':''}</select></label><label data-move-label>招式<select data-move-slot ${busy?'disabled':''}>${options.map(m=>`<option value="${m.slot}">${esc(m.name||m.id)} · PP ${m.pp??'?'}/${m.maxpp??'?'}</option>`).join('')||'<option value="1">挣扎</option>'}</select></label><label data-target-label>目标<select data-target ${busy?'disabled':''}></select></label><label data-item-label hidden>药品<select data-item ${busy?'disabled':''}>${battleItems.map(item=>`<option value="${esc(item.id)}">${esc(item.name)} ×${item.count}</option>`).join('')}</select></label><label data-item-target-label hidden>使用对象<select data-item-target ${busy?'disabled':''}>${targetOptions}</select></label><label data-item-move-label hidden>恢复招式<select data-item-move ${busy?'disabled':''}></select></label>`}<p class="doubles-advice" data-advice></p><label data-switch-label ${force?'':'hidden'}>换入伙伴<select data-switch ${busy?'disabled':''}><option value="">选择替补</option>${reserves.map(p=>`<option value="${p.slot}">${esc(p.name)} #${p.id} · ${esc(p.hp)}/${p.maxhp} HP</option>`).join('')}</select></label></article>`;
    }).join('')}</div><div class="doubles-plan" aria-label="本回合行动预览" aria-live="polite"></div><button type="button" data-submit ${busy||commands.length!==2?'disabled':''}>提交双打指令</button><p class="doubles-feedback" aria-live="polite"></p></section>`;
    const actors=[...commandsContainer.querySelectorAll('.doubles-actor')];
    const fields = ['action','move-slot','target','item','item-target','item-move','switch'];
    const read = card => Object.fromEntries(fields.map(key=>[key,card.querySelector('[data-'+key+']')?.value || '']));
    const restore = (card, values, keys) => {
      for (const key of keys) {
        const select=card.querySelector('[data-'+key+']');
        if (select && values?.[key] && [...select.options].some(option=>option.value===values[key]&&!option.disabled)) select.value=values[key];
      }
    };
    actors.forEach((card,index)=>restore(card,saved[index],fields));
    const forcedActors=actors.filter(card=>card.dataset.force==='true');
    // When both partners faint and only one reserve is left, fill the first
    // vacancy and pass the other slot. The engine accepts that joint command.
    if(replacement) for(const card of forcedActors.slice(reserves.length))card.dataset.pass='true';
    const actionable=actors.map((card,index)=>card.dataset.pass!=='true'?index:-1).filter(index=>index>=0);
    let selected=actionable.includes(draft?.selected)?draft.selected:actionable[0],phase=draft?.key===draftKey?draft.phase||'move':'move';
    const confirmed=new Set(draft?.key===draftKey?draft.confirmed||[]:[]);
    const controls=document.createElement('div');controls.className='doubles-game-controls';
    commandsContainer.querySelector('.doubles-actors').after(controls);
    const choose=(key,value)=>{
      const select=actors[selected]?.querySelector('[data-'+key+']');
      if(select)select.value=value;
    };
    const accept=()=>{
      confirmed.add(selected);
      const next=actionable.find(index=>!confirmed.has(index));
      if(next===undefined)phase='review';else{selected=next;phase=actors[next].dataset.force==='true'?'switch':'move';}
      sync();
      focusNextChoice();
    };
    function drawControls(){
      commandsContainer.querySelector('.doubles-commands').classList.toggle('is-review',phase==='review');
      const card=actors[selected],actor=commands[selected];
      const tabs=actionable.map(index=>`<button type="button" data-partner="${index}" aria-pressed="${index===selected&&phase!=='review'}" ${busy?'disabled':''}>${esc(commands[index]?.name)}${confirmed.has(index)?' ✓':''}</button>`).join('');
      let title='',choices='';
      if(phase==='review'){
        title=replacement?'确认换人':'确认本回合指令';
        choices='<button type="button" class="doubles-confirm" data-confirm>确认行动</button>';
      }else if(card){
        if(card.dataset.force==='true')phase='switch';
        title=phase==='target'?'选择'+actor.name+'的目标':phase==='switch'?'派谁上场？':phase==='item'?'选择战斗道具':phase==='item-target'?'对谁使用？':phase==='item-move'?'恢复哪一招？':actor.name+'要做什么？';
        const key=({move:'move-slot',target:'target',switch:'switch',item:'item','item-target':'item-target','item-move':'item-move'})[phase];
        const select=card.querySelector('[data-'+key+']');
        choices=Array.from(select?.options||[]).filter(option=>option.value).map(option=>{
          const move=phase==='move'?actor.moves.find(row=>String(row.slot)===option.value):null;
          const targetMove=phase==='target'?actor.moves.find(row=>String(row.slot)===card.querySelector('[data-move-slot]').value):null;
          const target=targetMove?.targets.find(row=>String(row.loc)===option.value);
          const targetFor=entry=>snapshot.sides[entry.side==='ally'?0:1].team.find(mon=>mon.uid===entry.uid);
          const targetMon=target&&targetFor(target);
          let detail='';
          if(move) {
            if(move.category==='Status')detail='变化招式';
            else if(move.targets?.length===1)detail=moveEffectiveness(move,targetFor(move.targets[0]));
            else if(move.targets?.length>1)detail='选择目标';
            else if(['allAdjacent','allAdjacentFoes'].includes(move.target))detail='范围招式';
          } else if(target) {
            detail=[target.side==='ally'?'我方搭档':'对手',moveEffectiveness(targetMove,targetMon)].filter(Boolean).join(' · ');
          }
          const type=move?`<span class="type-pill" role="img" aria-label="${esc(typeName(move.type))}" title="${esc(typeName(move.type))}"></span>`:'';
          const pp=move?`<span class="move-pp">${move.pp} / ${move.maxpp}</span>`:'';
          return `<button type="button" class="doubles-pick${move?' move-button':''}" data-pick="${esc(option.value)}" data-field="${key}" ${busy||option.disabled?'disabled':''} ${move?'data-type="'+esc(move.type?.toLowerCase())+'"':''} ${target?'data-target-uid="'+esc(target.uid)+'" data-camp="'+(target.side==='ally'?'ally':'foe')+'" data-position="'+Math.abs(target.loc)+'"':''} title="${esc(tacticalHint(move,snapshot))}">${type}<strong>${esc(move?.name||target?.name||option.textContent)}</strong>${detail?'<small>'+esc(detail)+'</small>':''}${pp}</button>`;
        }).join('')||'<p>没有可用的替补伙伴。</p>';
      }else title='等待回合结算…';
      controls.dataset.phase=phase;
      const backLabel=({target:'重选招式',review:'重选指令','item-target':'重选道具','item-move':'重选使用对象'})[phase]||'重选指令';
      controls.innerHTML=`<nav class="doubles-partner-tabs" aria-label="出场伙伴">${tabs}</nav><div class="doubles-command-heading"><strong>${esc(title)}</strong>${phase!=='move'&&(phase==='review'||card?.dataset.force!=='true')?`<button type="button" data-back data-kanto-sound="cancel">${backLabel}</button>`:''}</div><div class="doubles-picks">${choices}</div>`;
      for(const button of controls.querySelectorAll('[data-pick]')){
        const value=button.dataset.pick,field=button.dataset.field;
        const mon=field==='switch'?switches.find(row=>String(row.slot)===value):field==='item-target'?party[Number(value)-1]:field==='target'?(()=>{const move=actor?.moves?.find(row=>String(row.slot)===card.querySelector('[data-move-slot]')?.value),target=move?.targets?.find(row=>String(row.loc)===value);return target&&snapshot.sides[target.side==='ally'?0:1].team.find(row=>row.uid===target.uid);})():null;
        if(mon){const image=document.createElement('img');image.className='doubles-choice-art';image.src=spriteUrl(mon);image.alt='';image.width=40;image.height=40;button.prepend(image);const health=document.createElement('small');health.textContent=`${mon.hp} / ${mon.maxhp} HP`;button.append(health);}
        else if(field==='item'){const art=itemArt(value);if(art)button.prepend(art);}
      }
      const confirm=controls.querySelector('[data-confirm]');
      if(confirm)confirm.disabled=busy||commandsContainer.querySelector('[data-submit]').disabled;
      for(const model of arena?.querySelectorAll('.double-active-card')||[]){
        model.classList.toggle('is-commanding',phase!=='review'&&!busy&&model.dataset.side==='player'&&model.dataset.uid===actor?.uid);
        model.classList.remove('is-target');
      }
      drafts.set(commandsContainer,{key:draftKey,actors:actors.map(read),selected,phase,confirmed:[...confirmed]});
    }
    function focusNextChoice(){
      controls.querySelector('.doubles-picks button:not(:disabled)')?.focus({preventScroll:true});
    }
    function markTarget(uid){
      for(const model of arena?.querySelectorAll('.double-active-card')||[])model.classList.toggle('is-target',model.dataset.uid===uid);
    }
    controls.addEventListener('pointerover',event=>markTarget(event.target.closest('button')?.dataset.targetUid));
    controls.addEventListener('focusin',event=>markTarget(event.target.closest('button')?.dataset.targetUid));
    controls.addEventListener('pointerleave',()=>markTarget());
    controls.addEventListener('focusout',()=>markTarget());
    const sync=()=>{
      const picks=actors.filter(card=>card.dataset.pass!=='true'&&(card.dataset.force==='true'||card.querySelector('[data-action]')?.value==='switch')).map(card=>card.querySelector('[data-switch]').value).filter(Boolean);
      let valid=true, itemUsers=0; const plan=[];
      for(const card of actors){
        const actorSlot=Number(card.dataset.actor),actor=commands.find(entry=>entry.actorSlot===actorSlot),advice=card.querySelector('[data-advice]');
        advice.textContent='';
        if(card.dataset.pass==='true'){plan.push((actor?.name||'伙伴')+'：本次无需行动');continue;}
        const force=card.dataset.force==='true',action=card.querySelector('[data-action]')?.value||'move',switchLabel=card.querySelector('[data-switch-label]');
        if(force||action==='switch'){
          switchLabel.hidden=false;if(!force){card.querySelector('[data-move-label]').hidden=true;card.querySelector('[data-target-label]').hidden=true;}
          for(const label of card.querySelectorAll('[data-item-label],[data-item-target-label],[data-item-move-label]'))label.hidden=true;
          const pick=card.querySelector('[data-switch]'),slot=pick.value;pick.querySelectorAll('option').forEach(option=>{if(option.value)option.disabled=picks.some(value=>value===option.value&&value!==slot);});
          if(!slot||picks.filter(value=>value===slot).length>1)valid=false;
          plan.push((actor?.name||'伙伴')+'：换入'+(switches.find(mon=>String(mon.slot)===slot)?.name||'待选择'));
          if(!force&&actor?.trapped){valid=false;advice.textContent='当前受到束缚，无法换下场。';}
        }else if(action==='item'){
          itemUsers++;
          switchLabel.hidden=true;card.querySelector('[data-move-label]').hidden=true;card.querySelector('[data-target-label]').hidden=true;
          const itemSelect=card.querySelector('[data-item]'),targetSelect=card.querySelector('[data-item-target]'),moveSelect=card.querySelector('[data-item-move]'),item=battleItems.find(entry=>entry.id===itemSelect.value),target=party[Number(targetSelect.value)-1];
          card.querySelector('[data-item-label]').hidden=false;card.querySelector('[data-item-target-label]').hidden=false;
          const needsMove=!!item&&item.pp!==null&&!item.allMoves;card.querySelector('[data-item-move-label]').hidden=!needsMove;
          if(needsMove&&target){const previous=moveSelect.value;moveSelect.innerHTML=(target.moves||[]).map((move,index)=>`<option value="${index+1}" ${move.pp>=move.maxpp?'disabled':''}>${esc(move.id)} · PP ${move.pp}/${move.maxpp}</option>`).join('');if([...moveSelect.options].some(option=>option.value===previous&&!option.disabled))moveSelect.value=previous;}
          plan.push((actor?.name||'伙伴')+'：'+(item?.name||'药品')+' → '+(target?.name||'待选择'));
          if(!item||!target)valid=false;
          else{
            if(needsMove&&(!target.moves?.some(move=>move.pp<move.maxpp)||!moveSelect.value))valid=false;
            const curesStatus=item.status?.includes(target.status)||['fullheal','fullrestore','healpowder'].includes(item.id)&&target.volatiles?.includes('confusion');
            if(item.heal&&target.hp>=target.maxhp&&!curesStatus)valid=false;
            if(item.revive&&(!target.fainted||target.hp>0))valid=false;
            if(!item.revive&&target.fainted&&item.pp===null)valid=false;
            if(item.status?.length&&!curesStatus&&!item.heal)valid=false;
          }
        }else{
          switchLabel.hidden=true;card.querySelector('[data-move-label]').hidden=false;
          for(const label of card.querySelectorAll('[data-item-label],[data-item-target-label],[data-item-move-label]'))label.hidden=true;
          const moveSlot=Number(card.querySelector('[data-move-slot]').value),move=(commands.find(c=>c.actorSlot===actorSlot)?.moves||[]).find(m=>m.slot===moveSlot),targetSelect=card.querySelector('[data-target]'),targetLabel=card.querySelector('[data-target-label]'),targets=[...(move?.targets||[])].sort((a,b)=>Number(a.side==='ally')-Number(b.side==='ally'));
          targetLabel.hidden=!targets.length;const previous=targetSelect.dataset.move===String(moveSlot)?targetSelect.value:'';targetSelect.dataset.move=String(moveSlot);targetSelect.innerHTML=targets.map(t=>`<option value="${t.loc}">${t.side==='ally'?'伙伴':'对手'} · ${esc(t.name)}</option>`).join('');if(targets.some(t=>String(t.loc)===previous))targetSelect.value=previous;
          if(!move||move.disabled||move.pp===0||targets.length&&!targetSelect.value)valid=false;
          advice.textContent=tacticalHint(move,snapshot);
          const target=targets.find(entry=>String(entry.loc)===targetSelect.value);
          if(target?.side==='ally'&&move?.category!=='Status')advice.textContent+=' 当前目标是伙伴，请确认是否要攻击搭档。';
          plan.push((actor?.name||'伙伴')+'：'+(move?.name||'待选择')+(target?' → '+target.name:move?.target==='allAdjacent'?' → 对手与搭档':move?.target==='allAdjacentFoes'?' → 两位对手':''));
        }
      }
      if(itemUsers>1)valid=false;
      commandsContainer.querySelector('.doubles-feedback').textContent=itemUsers>1?'每回合只能由一位伙伴使用背包道具。':picks.some(value=>picks.filter(other=>other===value).length>1)?'两位伙伴不能换入同一位替补。':'';
      const review=commandsContainer.querySelector('.doubles-plan');
      review.replaceChildren(...plan.map(text=>{
        const line=document.createElement('div');line.textContent=text;return line;
      }));
      commandsContainer.querySelector('[data-submit]').disabled=busy||!valid||commands.length!==2;
      drawControls();
    };
    controls.onclick=event=>{
      const button=event.target.closest('button');if(!button||button.disabled||busy)return;
      if(button.hasAttribute('data-partner')){selected=Number(button.dataset.partner);phase=actors[selected].dataset.force==='true'?'switch':'move';sync();focusNextChoice();return;}
      if(button.hasAttribute('data-back')){
        const forced=actors[selected].dataset.force==='true';
        phase=forced?'switch':({'item-target':'item','item-move':'item-target'})[phase]||'move';
        if(phase==='move')choose('action','move');
        confirmed.delete(selected);sync();focusNextChoice();return;
      }
      if(button.hasAttribute('data-confirm')){commandsContainer.querySelector('[data-submit]').click();return;}
      if(!button.hasAttribute('data-pick'))return;
      const field=button.dataset.field;choose(field,button.dataset.pick);
      confirmed.delete(selected);
      if(field==='move-slot'){choose('action','move');sync();if(!actors[selected].querySelector('[data-target-label]').hidden)phase='target';else{accept();return;}}
      else if(field==='item'){choose('action','item');phase='item-target';}
      else if(field==='item-target'){sync();if(!actors[selected].querySelector('[data-item-move-label]').hidden)phase='item-move';else{accept();return;}}
      else{accept();return;}
      sync();
      focusNextChoice();
    };
    commandsContainer.refreshItemArt=()=>{if(phase==='item')drawControls();};
    commandsContainer.chooseAction=action=>{
      if(busy||!actors[selected]||actors[selected].dataset.force==='true')return;
      choose('action',action);phase=action==='switch'?'switch':action==='item'?'item':'move';confirmed.delete(selected);sync();
    };
    commandsContainer.onchange=sync;sync();
    actors.forEach((card,index)=>restore(card,saved[index],['target','item-move']));sync();
    commandsContainer.querySelector('[data-submit]')?.addEventListener('click',()=>{
      if(busy||commandsContainer.querySelector('[data-submit]').disabled||typeof onSubmit!=='function')return;const parts=[];
      for(const card of actors){
        if(card.dataset.pass==='true'){parts.push('pass');continue;}
        const force=card.dataset.force==='true',action=card.querySelector('[data-action]')?.value||'move';
        if(force||action==='switch')parts.push(`switch ${card.querySelector('[data-switch]').value}`);
        else if(action==='item'){const target=card.querySelector('[data-item-target]').value,move=card.querySelector('[data-item-move-label]').hidden?'':` ${card.querySelector('[data-item-move]').value}`;parts.push(`item ${card.querySelector('[data-item]').value} ${target}${move}`);}
        else{const slot=Number(card.querySelector('[data-move-slot]').value),target=card.querySelector('[data-target]')?.value;parts.push(`move ${slot}${target?` ${Number(target)>0?'+':''}${target}`:''}`);}
      }
      if(parts.length!==2||parts.some(part=>part.endsWith('undefined')))return;
      commandsContainer.querySelector('.doubles-feedback').textContent='正在提交两位伙伴的行动…';commandsContainer.querySelector('[data-submit]').disabled=true;onSubmit(parts.join(', '));
    });
  }
  globalThis.KantoDoubles={render,tacticalHint,fieldSummary};
})();
