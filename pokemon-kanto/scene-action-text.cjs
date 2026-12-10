'use strict';
// Extract a present action for authored-scene matching. Quoted dialogue and
// negated/hypothetical clauses remain narration, never committed actions.
function currentActionText(input){
 const text=typeof input==='string'?input.trim():'';if(!text||text.length>500||/[，,]\s*(?:可以吗|行吗|好吗|好不好)/u.test(text))return '';
 return text.replace(/“[^”]*”|「[^」]*」|『[^』]*』|‘[^’]*’|"[^"\n]*"|'[^'\n]*'/gu,'')
  .split(/[，,。；;！!\n]/u)
  .filter(clause=>clause.trim()&&!/[?？]|如果|假如|要是|听说|据说|已经|刚才|昨天|曾经|上次|以后|下次|不要|不想|不准备|不打算|没有|没打算|没去|没动|别用|先别|取消|能不能|可不可以|会怎样|会怎么样|想知道/u.test(clause)&&!/^\s*(?:我|我们|咱们|请你?|你)?(?:(?:还是|决定|打算|准备|选择|现在|先|暂时|这次)\s*)*(?:不|别|没)/u.test(clause))
  .map(clause=>clause.trim()).join('，');
}
module.exports={currentActionText};
