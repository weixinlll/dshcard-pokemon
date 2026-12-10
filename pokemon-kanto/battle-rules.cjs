'use strict';

const GEN3_TYPES = {
  Normal: '一般', Fire: '火', Water: '水', Grass: '草', Electric: '电', Ice: '冰',
  Fighting: '格斗', Poison: '毒', Ground: '地面', Flying: '飞行', Psychic: '超能力',
  Bug: '虫', Rock: '岩石', Ghost: '幽灵', Dragon: '龙', Dark: '恶', Steel: '钢'
};

const BATTLE_RULES = Object.freeze([
  {
    id: 'standard', label: '旅程规则', itemLimit: null,
    description: '背包道具按原有规则使用。'
  },
  {
    id: 'one-item', label: '每方一件', itemLimit: 1,
    description: '训练家对战中，每方整场最多用一件背包道具，携带物照常生效。'
  },
  {
    id: 'no-items', label: '禁用背包', itemLimit: 0,
    description: '训练家对战中，双方都不能使用背包道具，携带物照常生效。'
  },
  {
    id: 'three-mon', label: '限三对战', itemLimit: null, teamLimit: 3,
    description: '训练家对战中，双方按队伍顺序各派最多三只仍能战斗的宝可梦。'
  },
  ...Object.entries(GEN3_TYPES).map(([monotype, typeName]) => ({
    id: 'mono-' + monotype.toLowerCase(),
    label: typeName + '属性队',
    group: '单属性挑战',
    itemLimit: null,
    monotype,
    typeName,
    description: `我方只能派出拥有${typeName}属性的宝可梦，双属性伙伴也可参赛。`
  }))
].map(Object.freeze));
const RULE_BY_ID = new Map(BATTLE_RULES.map(rule => [rule.id, rule]));
RULE_BY_ID.set('tournament-three', Object.freeze({
  id:'tournament-three', label:'大会 · 限三单打', itemLimit:0, teamLimit:3,
  description:'双方各派最多三只伙伴，禁用背包道具，携带物照常生效。'
}));
const BATTLE_RULE_CHOICES = Object.freeze([
  ...BATTLE_RULES.filter(rule => !rule.monotype),
  Object.freeze({id:'mono-random',label:'单属性挑战 · 随机抽取',description:'选择时随机抽取一种属性；双属性伙伴也可参赛。'})
]);

function resolveBattleRuleChoice(id, random = Math.random) {
  if (id === 'mono-random') {
    const choices = BATTLE_RULES.filter(rule => rule.monotype);
    return choices[Math.floor(random() * choices.length)].id;
  }
  if (!RULE_BY_ID.has(id)) throw Error('训练家战道具规则无效。');
  return id;
}

function getBattleRules(id) {
  return RULE_BY_ID.get(id) || BATTLE_RULES[0];
}

function selectBattleTeam(team, rule, {typeOf, isReady}) {
  if (!rule.teamLimit && !rule.monotype) return team;
  const eligible = team.filter(mon => isReady(mon) && (!rule.monotype || typeOf(mon).includes(rule.monotype)));
  return rule.teamLimit ? eligible.slice(0, rule.teamLimit) : eligible;
}

function battleTeamProblem(rule, count, minimum) {
  if (count >= minimum) return '';
  if (rule.monotype) {
    return `本场至少需要${minimum}只可出战的${rule.typeName}属性伙伴。请调整队伍或赛制。`;
  }
  if (rule.teamLimit) {
    return `本场至少需要${minimum}只可出战的伙伴。请先恢复体力或调整队伍。`;
  }
  return '';
}

module.exports = {BATTLE_RULES, BATTLE_RULE_CHOICES, resolveBattleRuleChoice, getBattleRules, selectBattleTeam, battleTeamProblem};
