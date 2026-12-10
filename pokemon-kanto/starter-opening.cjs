function starterOptions(){
    const starters = [
      [1, '妙蛙种子', '它先踩进窗边的光里，才转身看你。大木说，它喜欢在暖和的地方晒背。'],
      [4, '小火龙', '它收拢尾巴，给滚回盒里的球让出位置。大木说，听到脚步时，常先回头确认来的是谁。'],
      [7, '杰尼龟', '它在水碗里拨了两下，抬头等你伸手。大木说，它熟悉水边，刚见面时愿意先在原地看看。'],
    ];
    return starters.map(([id,name,inspection])=>({id:'starter',label:'选择'+name,enabled:true,payload:{id},inspection}));
}
function projectOpening(world,head){
    const creator=require('./creator.cjs'),profile=creator.readProfile(world);
    const freedom=require('./free-opening.cjs'), free=freedom.free(world)&&freedom.empty(world);
    const travelOpening=profile.已登记===true&&profile.锁定===true&&profile.路线==='travel'&&world.队伍?.length===0;
    const active=world?.地图?.节点==='pallet'&&world.剧情?.初始御三家已选===false&&
      (free||world.战斗?.状态==='pending'&&(travelOpening||profile.路线!=='special'));
    if(!active||profile.版本===3||free&&freedom.inLab(world))return null;
    const outdoors=world.剧情.开局地点==='pallet-outdoors';
    const status=world.战斗.状态;
    const options=free?[...freedom.options(world),...starterOptions(),...(outdoors?[{id:'travel',label:'前往1号道路',enabled:true,payload:{node:'route1'}}]:[])]:starterOptions();
    return {opening:true,turn:head.turn,textVersion:head.textVersion,status,
      writable:head.turn>0&&head.settled===true&&!head.busy&&!head.generating&&!head.settling,
      creator:require('./opening-profile.cjs').waiting(world)?{canDraft:true}:creator.view(world,head),
      world:{地图:world.地图,剧情:{初始御三家已选:false,开局地点:world.剧情.开局地点,...(free?{开局模式:world.剧情.开局模式}:{})},战斗:{状态:status},训练家:{姓名:world.训练家?.姓名},队伍:[],电脑:[],设置:world.设置},
      theater:{id:outdoors?'location-pallet':'oak-lab',options},
      ...(travelOpening&&!free?{firstPartner:{required:true,reason:'先旅行尚未获得首只伙伴；选择御三家后继续既有开局流程。',inputHint:'我选择小火龙作为最初的伙伴。'}}:{})};
}
module.exports={starterOptions,projectOpening};
