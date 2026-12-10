'use strict';

const cast = require('./public/data/cast-voices.json');
const actors = new Map(cast.people.map(actor => [actor.name, actor]));
for(const actor of cast.people)for(const alias of actor.aliases)if(!actors.has(alias))actors.set(alias,actor);
const lines = {
  渡: ['让你的伙伴先站稳。接下来，是龙的回合。','翅膀收回来。贴近我，重整阵形！','就是现在，顺着它让开的空隙！','这一招，我的龙记住了。路在你面前。'],
  小茂: ['终于来了！我刚想到个对付你的办法。','喂，看着我！咱们还有一招没试呢。','这下你也得换个主意了吧？','我还以为这次算得够准……下次可别迟到！'],
  小霞: ['站稳啦！我这边的水花可不会绕着你走。','别跟浪头硬顶，潜下去！','好，借这股浪冲上去！','呼，你把我的节奏全打乱了。打得漂亮！'],
  小刚: ['手贴在地上。感觉到了吗？它已经准备好了。','慢慢呼吸。我在这儿，脚下也还稳。','它的重心移了。就是这一步！','能让岩石挪开一步，你们确实有本事。'],
  莉佳: ['闻得见花香吗？我的伙伴已经醒了。','靠我近些。叶子伤到了，也别慌。','风向变了，让花粉跟着它走。','原来花叶之间，还藏着这样一条路。'],
  娜姿: ['我看见了几种结局。你会走向哪一个？','未来……刚才有一瞬间变了。','别出声。我听见它要转身了。','刚才那一步，我没能预见。谢谢你。'],
  科拿: ['听冰面。最细的那道裂响，也可能决定胜负。','退半步，别踩裂缝。我们还有立足之处。','冰封住了它的退路。轮到我们了。','你听见了连我都错过的那声冰裂。'],
  坂木: ['先出手吧。让我看看你肯为伙伴赌多少。','回来。这笔账，由我接下。','退路已经封好，收尾。','到此为止。你赢下的这一步，我承认。'],
  夏伯: ['来道实战题！火焰逼近时，你打算往哪儿走？','哎呀，这温度！先缓口气，别烧着自己。','答对了！趁热再来一招！','哈哈，这一题倒是你给我上了课！'],
  菊子: ['看我这把老骨头做什么？小心你脚边的影子。','回来歇会儿。让他们再猜一次。','看错方向啦，小家伙！','好久没人让我握紧这根拐杖了。'],
  希巴: ['摆好架势！让我看看你们一同练过的那一招！','收住步子！一口气慢慢吐完。','抓住这一步，向前！','这一战够痛快。伙伴，咱们回去再练。'],
  马志士: ['站到线里来！听见那阵电流了吗？','接地！先把这股劲卸下去！','电压上来了。出击！','好小子，居然顶着电光走到了这里！'],
  阿桔: ['风过树梢，只会响一次。听好了。','收势入影，等下一口气。','它追的是残影。动手。','藏得再深，也让你找到了。领教。']
};
const fallback = ['准备好了。伙伴，跟我一起上！','辛苦了！先稳住，我们还有机会。','抓住机会，轮到我们了！','回来歇一会儿。刚刚那一招，我们得记住。'];
function battleVoice(world, encounter=world.遭遇) {
  if (!encounter || encounter.类型==='wild') return null;
  const raw=encounter.训练家||'';
  const name=raw==='武藏与小次郎'?'武藏':raw.replace(/^冠军|^火箭队干部/,'');
  const actor=actors.get(name);
  if (!actor) return null;
  const script=lines[actor.name]||fallback;
  const english=world.设置?.voiceLanguage==='en';
  const role=english?cast.englishRoles[actor.englishRole]:null;
  const sample=cast.fishVoices[actor.fishVoice];
  const audition=actor.auditions;
  const opening=encounter.openingLines?.[0];
  const intro=role?role.cues.line:{
    text:opening?.text||audition?.line.text||script[0],
    emotion:opening?.emotion||audition?.line.emotion,
  };
  const faces={[actor.name]:actor.faces}, portraits={[actor.name]:actor.portraits}, roles={[actor.name]:role?.cues};
  if(raw==='武藏与小次郎'){
    const partner=actors.get('小次郎');
    faces[partner.name]=partner.faces;portraits[partner.name]=partner.portraits;
    if(english)roles[partner.name]=cast.englishRoles[partner.englishRole].cues;
  }
  return {name:actor.name,aliases:actor.aliases,faces,portraits,roles,line:intro,preview:role?intro:{text:name+' · '+sample.name+'（Fish Audio 音色试听）',sample:sample.sample},
    captions:{
      pressure:audition?.pressure?.text||script[1],
      turnaround:audition?.turnaround?.text||script[2],
      loss:audition?.loss?.text||script[3],
    }};
}
const facesFor = name => actors.get(name)?.faces;
module.exports={battleVoice,facesFor};
