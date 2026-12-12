// Run from the Atlas checkout as tests/unit/online/gm/statblockSheet/anarchyProjection.test.ts.
// Set ANARCHY_PROJECTION to projection.json produced by atlas-player-fixture.cjs --generate.
// This exercises the GM's actual Atlas projection and the player's protocol parser, not the live relay.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { statblockSheet } from '../../../../../src/app/online/gm/book/statblockSheet';
import { parseBookStatblock } from '../../../../../src/app/online/protocol/index.ts';
import { parseTemplate } from '../../../../../src/app/statblocks/format/parseTemplate';
import { playerFormula } from '../../../../../src/app/online/gm/PlayerRolls';
import { rollFormula } from '../../../../../src/app/tools/diceFormula';
import { parseFormula } from '../../../../../src/app/tools/parseFormula';
import { resolvedOf } from './sheetKit';

const path = process.env.ANARCHY_PROJECTION;
if (!path) throw new Error('ANARCHY_PROJECTION is required');
const fixture = JSON.parse(readFileSync(path, 'utf8'));
const model = parseTemplate(fixture.template);
if (model.status !== 'ok' || !model.template) throw new Error(JSON.stringify(model.problems));
const template = model.template;
const draw = (runner: Record<string, unknown>) => {
  const projection = statblockSheet({ resolved: resolvedOf(template, runner), definitions: [], resources: undefined });
  if (!projection) throw new Error('No Atlas projection');
  expect(parseBookStatblock(projection)).toEqual(projection);
  return projection;
};

describe('Anarchy native Atlas player projection', () => {
  it('carries the test character, wounds, and two explicit count-success dice buttons', () => {
    const p = draw(fixture.runner);
    expect(p.displayName).toContain('Écho');
    const encoded = JSON.stringify(p);
    expect(encoded).toContain('Légères');
    expect(encoded).toContain('Influence');
    for (const threshold of [5,6]) {
      const expected = '6d6cs>=' + threshold;
      expect(encoded).toContain(JSON.stringify({roll:expected}).slice(1,-1));
      expect(playerFormula(expected)).toBe(true);
      const dice = parseFormula(expected);
      if (!dice.ok) throw new Error('Rejected formula '+expected);
      const faces = [2,5,6,5,3,4];
      expect(rollFormula(dice,()=>((faces.shift() ?? 1)-0.5)/6).total).toBe(threshold === 5 ? 3 : 1);
    }
  });
  it('doubles risk successes without rolling the same group twice', () => {
    const expected = '2*2d6cs>=5[Risque]+4d6cs>=5';
    expect(JSON.stringify(draw(fixture.runner))).toContain(JSON.stringify({roll:expected}).slice(1,-1));
    expect(playerFormula(expected)).toBe(true);
    const dice = parseFormula(expected);
    if (!dice.ok) throw new Error('Rejected formula '+expected);
    const faces = [1,5,6,5,3,4];
    const result = rollFormula(dice,()=>((faces.shift() ?? 1)-0.5)/6);
    expect(result.total).toBe(4);
    expect(result.rolls).toHaveLength(6);
    expect(result.rolls[0]).toMatchObject({label:'Risque',value:1});
  });
  it('projects just the current automatic threshold, as a read-only native roll', () => {
    for (const [mode,formula] of [['normal','6d6cs>=5'],['disadvantaged','6d6cs>=6'],['blocked','Jet indisponible']]) {
      const p=draw({...fixture.runner,anarchyAtlasPilotRoll:formula});
      const found=p.blocks.find(n=>n.k==='value'&&n.value.label?.startsWith('Influence automatique'));
      if(found?.k!=='value') throw new Error('Missing pilot control');
      expect(found.value.field).toBeNull();
      expect(found.value.roll).toBe(mode==='blocked'?undefined:formula);
    }
  });
  it('projects the player catalog and editable request only on an enrolled runner', () => {
    const active = draw(fixture.runner);
    const list=active.abilities.find(c => c.tabs.some(t=>t.list==='anarchyTraitCatalogue'));
    expect(list?.access).toBe('read');
    expect(list?.tabs[0]?.entries).toHaveLength(32);
    expect(JSON.stringify(active)).not.toContain('GM_SENTINEL');
    const req=JSON.stringify(active.blocks);
    expect(req).toContain('"key":"anarchyTraitChoice"');
    const other=draw({...fixture.runner,anarchyTraitCatalogueReady:undefined});
    expect(JSON.stringify(other)).not.toContain('anarchyTraitChoice');
    expect(other.abilities.some(c=>c.tabs.some(t=>t.list==='anarchyTraitCatalogue'))).toBe(false);
  });
  it('does not expose local Anarchy state or invent a remote expiration control', () => {
    const p = draw({...fixture.runner,anarchyWounds:{light:1,grave:0,incap:0,lightMax:2,graveMax:1,pending:true},
      woundCounters: fixture.runner.woundCounters.map((x: { used:number },i: number)=>({...x,used:i===0?1:0})),
      anarchyTemporaryNotes:[{id:'secret-fixture',name:'GM_SENTINEL'}]});
    const encoded = JSON.stringify(p);
    expect(encoded).not.toContain('GM_SENTINEL');
    expect(encoded).not.toContain('Fin de narration');
    expect(encoded).not.toContain('"pending"');
    expect(p.blocks.find(n => n.k === 'counters')).toMatchObject({field:null,counters: [{name:'Légères',used:1},{name:'Graves',used:0},{name:'Incapacitante',used:0}]});
  });
});
