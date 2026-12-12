const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const bundle = JSON.parse(fs.readFileSync(path.join(__dirname, '../update.json'), 'utf8'));
const context = { module: { exports: {} }, require(id) {
  assert.equal(id, 'obsidian');
  return { Plugin: class {}, Modal: class {}, ItemView: class {} };
} };
vm.runInNewContext(bundle.files['main.js'] + '\nmodule.exports.fixture = {RUNNER_TEMPLATE, traitSeed, playerTraitTemplate, playerTraitCatalogue, applyPlayerTraitRequest, atlasPilotFormula, nativeWounds, woundAdd, woundCounters, clearLightCondition, changeStim, stimActive, advantageBalance, overlayModel, validate};', context);
const m = context.module.exports.fixture;
const template = m.playerTraitTemplate(structuredClone(m.RUNNER_TEMPLATE));
assert.deepEqual(m.playerTraitTemplate(template),template);
const nativeRolls = [
  ['anarchyAtlasPilotRoll', 'Influence automatique (pilote sans dés de risque)', '6d6cs>=5'],
  ['testInfluenceNormal', 'Influence normale (test, sans dés de risque)', '6d6cs>=5'],
  ['testInfluenceDis', 'Influence désavantagée (test, sans dés de risque)', '6d6cs>=6'],
  ['testInfluenceRisk', 'Influence normale (test, dés de risque visibles)', '2*2d6cs>=5[Risque]+4d6cs>=5'],
];
// These read-only prototype controls are deliberately separate from the actual skills.
template.players = {...template.players};
for (const [index,[key,label]] of nativeRolls.entries()) {
  template.fields.push({key,label,type:'text'});
  template.layout.blocks.push({id:'echo000'+(index+1),type:'stat',field:key,look:'stacked'});
  template.players[key] = 'read';
}
const runner = {
  statblock: true,
  anarchyAtlasPilot: true,
  'atlas-template': template.id,
  name: 'Écho — test Anarchy',
  type: 'Runner de test',
  description: 'Personnage fictif. Aucune donnée de campagne.',
  strength: 2, agility: 3, willpower: 3, logic: 3, charisma: 3,
  anarchy: 2, armor: 0, mentalProtection: 0,
  skills: [{ name: 'Influence', desc: '3' }],
  equipment: [{ name: 'Stim patch', desc: 'Accessoire fictif de test' }],
  woundCounters: m.woundCounters(m.nativeWounds({})),
  ...Object.fromEntries(nativeRolls.map(([key,,formula]) => [key,formula])),
};
assert.ok(template.fields.some(f => f.key === 'skills'));
assert.ok(template.fields.some(f => f.key === 'woundCounters'));
const roundTrip = d => JSON.parse(JSON.stringify(d));
const cards = roundTrip(m.traitSeed());
cards[0].rules='GM_SENTINEL'; cards[0].description='GM_SENTINEL'; cards[0].image='09 - Médias/GM_SENTINEL.png';
const publicTraits=roundTrip(m.playerTraitCatalogue(cards));
assert.equal(publicTraits.length,32);
assert.match(publicTraits[0].desc,/15000/);
const publicList=publicTraits.map(({name,desc})=>({name,desc}));
assert.ok(!JSON.stringify(publicList).includes('GM_SENTINEL'));
Object.assign(runner,{anarchyTraitCatalogueReady:'actif',anarchyTraitCatalogue:publicList,
  anarchyTraitFeedback:'Choisissez le nom exact du trait.'});
const refRunner=roundTrip(runner);
assert.equal(m.applyPlayerTraitRequest({...refRunner,anarchyTraitCatalogueReady:false,anarchyTraitChoice:cards[0].name},cards),false);
refRunner.anarchyTraitChoice=cards[0].name.replaceAll('’',"'");
assert.equal(m.applyPlayerTraitRequest(refRunner,cards),true);
assert.equal(refRunner.traits.length,1);
assert.equal(refRunner.traits[0].masterCardId,cards[0].id);
assert.equal(refRunner.traits[0].active,false);
assert.ok(!JSON.stringify(refRunner).includes('GM_SENTINEL'));
assert.equal(refRunner.anarchyTraitChoice,undefined);
refRunner.anarchyTraitChoice=cards[0].name;
m.applyPlayerTraitRequest(refRunner,cards);
assert.equal(refRunner.traits.length,1);
assert.match(refRunner.anarchyTraitFeedback,/déjà/);
refRunner.anarchyTraitChoice='trait.privé';
m.applyPlayerTraitRequest(refRunner,cards);
assert.equal(refRunner.traits.length,1);
assert.match(refRunner.anarchyTraitFeedback,/non disponible/);
assert.equal(refRunner.anarchy,runner.anarchy);

function record(d, level) {
  const w = m.woundAdd(m.nativeWounds(d), level);
  assert.ok(w);
  Object.assign(d, {anarchyWounds: w, woundLight: w.light,
    woundGrave: w.grave, woundIncap: w.incap, woundCounters: m.woundCounters(w)});
}
function roll(d) {
  const w = { ...m.nativeWounds(d), stim: m.stimActive(d) };
  const mode = m.advantageBalance(w, 'normal').mode;
  // Same six dice on both passes; only the threshold should change.
  const result = m.overlayModel([2, 5, 6, 5, 3, 4], 0, mode, 0, 'simple', 1);
  return [result.threshold, result.score.hits];
}
let d = roundTrip(runner);
assert.deepEqual(roll(d), [5, 3]);
assert.equal(m.atlasPilotFormula(d), '6d6cs>=5');
record(d, 1);
assert.deepEqual(roll(d), [6, 1]);
assert.equal(m.atlasPilotFormula(d), '6d6cs>=6');
assert.deepEqual(roll(d), [6, 1]);
assert.equal(m.atlasPilotFormula(d), '6d6cs>=6');
assert.equal(m.clearLightCondition(d, m.nativeWounds(d)), true);
d = roundTrip(d);
assert.deepEqual(roll(d), [5, 3]);
assert.equal(m.atlasPilotFormula(d), '6d6cs>=5');
assert.equal(d.woundCounters[0].used, 1);
assert.equal(m.clearLightCondition(d), false);
record(d, 2);
assert.deepEqual(roll(d), [6, 1]);
assert.equal(m.atlasPilotFormula(d), '6d6cs>=6');
m.changeStim(d, true);
assert.deepEqual(roll(roundTrip(d)), [5, 3]);
assert.equal(m.atlasPilotFormula(d), '6d6cs>=5');
m.changeStim(d, false);
d = roundTrip(d);
assert.deepEqual(roll(d), [6, 1]);
assert.equal(m.atlasPilotFormula(d), '6d6cs>=6');
assert.equal(d.woundCounters[0].used, 2);
assert.equal(d.woundCounters[1].used, 1);
assert.throws(() => m.changeStim(d, false), /Aucun stim/);
const note = (title, data, body) => '---\n' + Object.entries(data).map(([k,v]) => k+': '+JSON.stringify(v)).join('\n') + '\n---\n\n# '+title+'\n\n'+body+'\n';
const pack = {
  format: 'anarchy-pack-v1',
  name: 'Banc de test Écho — coffre jetable uniquement',
  files: [
    {path:'atlas-vtt/statblock-templates/Anarchy-Runner-Studio.atlastemplate',content:JSON.stringify(template,null,2)},
    {path:'05 - Personnages et PNJ/Runners/Echo - test Anarchy.md',content:note(runner.name,runner,'```anarchy-rolls\n\n```')},
    {path:'10 - Outils MJ/Banc de test Atlas.md',content:'# Banc de test Atlas\n\nCrée une table sans données de campagne. Attribue Écho au navigateur de test et vérifie le journal des jets, le seuil Anarchy, la fin de narration et la trace de blessure. Ne pas partager le coffre.\n'},
  ],
};
m.validate(pack);
if (process.argv.includes('--generate')) {
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'anarchy-atlas-fixture-'));
  fs.writeFileSync(path.join(dest,'pack-echo.json'), JSON.stringify(pack,null,2)+'\n');
  fs.writeFileSync(path.join(dest,'projection.json'), JSON.stringify({template,runner},null,2)+'\n');
  console.log('Pack de test isolé : '+path.join(dest,'pack-echo.json'));
}
assert.equal(m.atlasPilotFormula({...runner,anarchyAtlasPilot:false}), null);
console.log('Écho : Influence 5+ → 6+ → 6+ → 5+, impact du stim patch et persistance OK en simulation. Atlas Online non exécuté.');
