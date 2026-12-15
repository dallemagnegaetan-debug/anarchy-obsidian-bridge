const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const pkg=JSON.parse(readFileSync(process.argv[2]||join(__dirname,'..','update.json'),'utf8'));
const context=vm.createContext({module:{exports:{}},require:(n)=>{assert.equal(n,'obsidian');return {Plugin:class{},Modal:class{},ItemView:class{}};}});
new vm.Script(pkg.files['main.js']+'\n;globalThis.testAPI={spellSeed,extraSpells,cardPilots,releaseInventoryCards,mergeSpells,repairLibrary,playerCardAvailable,galleryFilter,cardCatalog};',{filename:'main.js'}).runInContext(context,{timeout:5000});
const {spellSeed,extraSpells,cardPilots,releaseInventoryCards,mergeSpells,repairLibrary,playerCardAvailable,galleryFilter,cardCatalog}=context.testAPI;
const core=spellSeed(), extra=extraSpells(), seed=[...core,...extra];
assert.equal(core.length,34);assert.equal(extra.length,42);
const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const copy=(c,id,changes={})=>({...c,id,name:norm(c.name),visibility:'gm_only',provenance:'communautaire',source:'Daegann',...changes});
const filter=(rows,isPlayer=true,prov='')=>galleryFilter(rows,'','sort',isPlayer,prov,'',null,[],false,false);
for(const [name,install] of [['Grimoire',rows=>mergeSpells(releaseInventoryCards(rows))],['Réparer',repairLibrary]]){
 for(const c of [core[0],extra[0]])for(const changes of [{rules:'private synthetic marker'},{status:'a_verifier'},{visibility:'players'},{visibility:'players',details:{private:true}}]){
  const variant=copy(c,'sort.fixture-homonym',changes);
  const out=install([variant]);cardCatalog({format:'anarchy-cards-v1',cards:out});
  assert.equal(out.filter(c=>seed.some(s=>s.id===c.id)).length,76,name+' doit conserver les 76 entrées canoniques');
  assert.equal(out.find(c=>c.id===variant.id),variant,name+' ne modifie pas une carte existante');
  assert.equal(filter(out).length,76); assert.equal(filter(out,false).length,77);
  assert.equal(filter(out,true,'officiel').length,34);assert.equal(filter(out,true,'communautaire').length,42);
  assert.equal(JSON.stringify(install(out)),JSON.stringify(out),name+' idempotent');
 }
 const kept={...core[0],visibility:'gm_only'};
 const out=install([kept]);
 assert.equal(out.find(c=>c.id===kept.id),kept);assert.equal(playerCardAvailable(kept),false);assert.equal(filter(out).length,75);
 const other=copy(core[0],'sort.fixture-distinct',{name:'Sort synthétique distinct',visibility:'players'});
 assert.equal(filter(install([other])).length,77);
 const pilot=cardPilots().find(c=>c.kind==='sort');
 const custom={...pilot,id:'sort.fixture-custom'};
 const customWithPilotId={...pilot,status:'verifie',provenance:'officiel'};
 assert(!install([pilot,custom]).some(c=>c.id===pilot.id));
 assert(install([pilot,custom]).includes(custom));
 assert(install([customWithPilotId]).includes(customWithPilotId));
 console.log('OK '+name+' : 34 officiels, 42 Daegann, confidentialité, doublons et nettoyage ciblé');
}
