const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const pkg=JSON.parse(readFileSync(process.argv[2]||join(__dirname,'..','update.json'),'utf8'));
const context=vm.createContext({module:{exports:{}},require:(n)=>{assert.equal(n,'obsidian');return {Plugin:class{},Modal:class{},ItemView:class{}};}});
new vm.Script(pkg.files['main.js']+'\n;globalThis.testAPI={spellSeed,releaseInventoryCards,mergeSpells,repairLibrary,playerCardAvailable,galleryFilter,cardCatalog};',{filename:'main.js'}).runInContext(context,{timeout:5000});
const {spellSeed,releaseInventoryCards,mergeSpells,repairLibrary,playerCardAvailable,galleryFilter,cardCatalog}=context.testAPI;
const seed=spellSeed(); assert.equal(seed.length,34);
const canonical=seed[0];
const copy=(id,changes={})=>({...canonical,id,name:canonical.name.toLowerCase().normalize('NFD').replace(/\p{M}/gu,''),visibility:'gm_only',provenance:'communautaire',source:'Daegann',...changes});
const secretFixture=copy('sort.fixture-private',{rules:'Synthetic unpublished notes; never shown to player'});
const manualFixture=copy('sort.fixture-manual',{status:'a_verifier'});
const variants=[secretFixture,manualFixture,copy('sort.fixture-public',{visibility:'players'}),copy('sort.fixture-flagged',{visibility:'players',details:{private:true}})];
const filter=(rows,isPlayer=true)=>galleryFilter(rows,'','sort',isPlayer,'','',null,[],false,false);
for(const [name,install] of [['Grimoire',rows=>mergeSpells(releaseInventoryCards(rows))],['Réparer',repairLibrary]]){
 for(const variant of variants){
  const out=install([variant]);cardCatalog({format:'anarchy-cards-v1',cards:out});
  assert.equal(out.filter(c=>seed.some(s=>s.id===c.id)).length,34,name+' doit conserver les 34 officiels');
  assert.equal(out.find(c=>c.id===variant.id),variant,name+' ne doit ni écraser ni modifier la carte existante');
  assert.equal(filter(out).length,34,name+' ne doit présenter ni homonyme ni note privée au joueur');
  assert.equal(filter(out,false).length,35,name+' doit laisser les deux cartes côté MJ');
  assert.equal(JSON.stringify(install(out)),JSON.stringify(out),name+' doit être idempotent');
 }
 const kept={...canonical,visibility:'gm_only',details:{...canonical.details,private:true}};
 const out=install([kept]);
 assert.equal(out.find(c=>c.id===kept.id),kept);
 assert.equal(playerCardAvailable(kept),false);
 assert.equal(filter(out).length,33,name+' doit respecter le sort officiel explicitement masqué');
 const other=copy('sort.fixture-distinct',{name:'Sort synthétique distinct',visibility:'players'});
 assert.equal(filter(install([other])).length,35,name+' conserve les sorts communautaires non homonymes');
 console.log('OK '+name+' : protocole de collision, confidentialité, répétition et sort distinct');
}
