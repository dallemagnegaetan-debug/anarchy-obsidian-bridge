/* Read-only: node utility-link-preflight.cjs update.json [cards.json runners.json]
   runners.json is an array of runner frontmatter objects from an isolated copy.
   No args beyond update.json runs regression fixtures. There are no writes or network calls. */
'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const read = p => JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, ''));
const legacy = process.argv.includes('--legacy');
const [updater, cardsFile, runnersFile] = process.argv.slice(2).filter(x=>x!=='--legacy');
if (!updater || !!cardsFile !== !!runnersFile) throw Error('Supply update.json alone or with cards.json and runners.json');
class Stub {}
const j = read(updater);
const sandbox = {require(n) { if (n !== 'obsidian') throw Error('Unexpected dependency: ' + n); return {Plugin:Stub, Modal:Stub, ItemView:Stub, Setting:Stub, PluginSettingTab:Stub}; }, module:{exports:{}}, exports:{}, console};
vm.createContext(sandbox);
vm.runInContext(j.files['main.js'] + '\n;globalThis.auditApi={mergeUtilityCards,repairLibrary,utilityProfile,rrReview,playerCardAvailable,automaticRR};', sandbox, {timeout:30000});
const {mergeUtilityCards,repairLibrary,utilityProfile,rrReview,playerCardAvailable,automaticRR} = sandbox.auditApi;
const unique = (cards,id) => {
 const found = cards.filter(c=>c.id === id);
 return found.length === 1 ? found[0] : null;
};
const approved = c => c?.status === 'verifie' && c.revision === c.mechanicsApproval && c.effects?.length > 0 && !c.prerequisites?.length && !rrReview(c).length;
const publicCard = c => !!c && c.details?.private !== true && playerCardAvailable(c);
function audit(cards,runners,merge){
 if (!Array.isArray(cards)||!Array.isArray(runners)||!runners.length) throw Error('The audit requires cards and at least one explicitly supplied runner');
 const after=merge(cards), issues=[]; let refs=0;
 runners.forEach((runner,ri)=>{
  if (!runner || typeof runner !== 'object' || (runner.equipment!=null && !Array.isArray(runner.equipment))) throw Error('Invalid runner equipment');
  (runner.equipment||[]).forEach((row,i)=>{
   if(!row?.masterCardId) return;
   refs++;
   const prior=unique(cards,row.masterCardId), next=unique(after,row.masterCardId);
   const report=reason=>issues.push({runner:ri+1,row:i+1,active:row.active!==false,reason});
   if(!prior) return report('existing-reference-missing-or-ambiguous');
   if (!utilityProfile(prior.name)||prior.kind!=='equipement') return;
   if (!publicCard(prior)) {
    if(publicCard(next)) report('nonpublic-reference-became-public');
    return;
   }
   if(!publicCard(next)||next.details?.utilityDuplicateOf) return report('public-reference-no-longer-available');
   if(approved(prior)&&(!approved(next)||next.revision!==prior.revision||JSON.stringify(prior.effects)!==JSON.stringify(next.effects))) report('approved-rules-or-confirmation-changed');
  });
 });
 return {runners:runners.length,refs,issues};
}
const operations={inventory:mergeUtilityCards,repair:repairLibrary};
if(cardsFile){
 const c=read(cardsFile), cards=Array.isArray(c)?c:c.cards;
 const runners=read(runnersFile);
 const out=Object.fromEntries(Object.entries(operations).map(([label,operation])=>[label,audit(cards,runners,operation)]));
 console.log(JSON.stringify(out,null,2));
 if(Object.values(out).some(x=>x.issues.length)) process.exitCode=2;
} else {
 const all=mergeUtilityCards([]), kan=all.find(c=>c.name==='Kit d’effraction'), dup={...kan,id:'equipement.test-public-duplicate'}, priv={...kan,id:'equipement.test-private',visibility:'gm_only',details:{private:true}};
 const runner=(id,active=true)=>({equipment:[{masterCardId:id,active}]});
 const original=[kan,dup];
 assert.equal(automaticRR(runner(dup.id),'Furtivité','agility','Crochetage',original,false,new Set([dup.id+':'+dup.revision+':0'])).total,2);
 for(const [name,op] of Object.entries(operations)){
  const a=audit(original,[runner(dup.id),runner(kan.id),runner(dup.id,false)],op);
  assert.deepEqual(a.issues.map(x=>[x.runner,x.reason,x.active]),legacy?[[1,'public-reference-no-longer-available',true],[3,'public-reference-no-longer-available',false]]:[]);
  assert.equal(automaticRR(runner(dup.id),'Furtivité','agility','Crochetage',op(original),false,new Set([dup.id+':'+dup.revision+':0'])).total,legacy?0:2);
  assert.equal(audit([priv],[runner(priv.id)],op).issues.length,0);
  assert.equal(audit(original,[runner('missing')],op).issues[0].reason,'existing-reference-missing-or-ambiguous');
  if (!legacy) {
   const candidate = op(original);
   assert.equal(JSON.stringify(candidate.filter(c=>c.name===kan.name)),JSON.stringify(original));
   assert.equal(JSON.stringify(op(candidate)),JSON.stringify(candidate));
   const rr=(d,spec,conf)=>automaticRR(d,'Furtivité','agility',spec,candidate,false,conf).total;
   const confirm=new Set([dup.id+':'+dup.revision+':0']);
   assert.equal(rr(runner(dup.id),'Crochetage',new Set()),0);
   assert.equal(rr(runner(dup.id),'Escamotage',confirm),0);
   assert.equal(rr(runner(dup.id,false),'Crochetage',confirm),0);
   const unpublished={...kan,id:'equipement.test-unpublished',visibility:'gm_only'};
   const once=op([unpublished,dup]);
   assert.equal(once.find(c=>c.id===dup.id).visibility,'players');
   assert.equal(once.find(c=>c.id===unpublished.id).visibility,'gm_only');
  }
  console.log(name + (legacy ? ': reproduces lost public link' : ': keeps exact links and RR; inactive/unconfirmed/out-of-context still excluded'));
 }
 assert.throws(()=>audit(original,[],mergeUtilityCards));
}
