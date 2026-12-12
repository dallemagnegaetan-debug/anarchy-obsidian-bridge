const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

class Element {
  constructor(tag = '', {text = ''} = {}) {
    this.tag = tag; this.text = text; this.children = []; this.value = '';
  }
  empty() { this.children = []; }
  createEl(tag, props) {
    const child = new Element(tag, props); this.children.push(child); return child;
  }
  createDiv(props) { return this.createEl('div', props); }
  find(tag, text) {
    if (this.tag === tag && this.text === text) return this;
    for (const child of this.children) {
      const match = child.find(tag, text); if (match) return match;
    }
  }
}

async function main() {
  const bundle = JSON.parse(fs.readFileSync(process.argv[2] || path.join(__dirname, '../update.json'), 'utf8'));
  assert.equal(bundle.format, 'anarchy-bridge-update-v1');
  const manifest = JSON.parse(bundle.files['manifest.json']);
  assert.equal(manifest.id, 'anarchy-obsidian-bridge');
  assert.ok(bundle.files['styles.css'].length);
  let modal, clipboard;
  const notices = [], commands = new Map(), files = new Map(), folders = new Set();
  const adapter = {
    exists: async p => files.has(p) || folders.has(p),
    mkdir: async p => folders.add(p),
    read: async p => files.get(p),
    write: async (p, value) => files.set(p, value),
    remove: async p => files.delete(p),
  };
  const doc = {addEventListener() {}, removeEventListener() {}};
  const context = {
    module: {exports: {}},
    require(id) {
      assert.equal(id, 'obsidian');
      return {
        Plugin: class {
          async loadData() {}
          addCommand(cmd) { commands.set(cmd.id, cmd); }
          addRibbonIcon() {} register() {} registerInterval() {} registerEvent() {}
          registerMarkdownCodeBlockProcessor() {} registerView() {}
        },
        Modal: class {
          constructor() { this.contentEl = new Element(); }
          open() { modal = this; return this.onOpen(); }
          close() {}
        },
        ItemView: class {}, parseYaml: JSON.parse, stringifyYaml: JSON.stringify,
        Notice: class { constructor(text) { notices.push(text); } },
      };
    },
    document: doc,
    window: {setInterval() {}},
    navigator: {clipboard: {async writeText(text) { clipboard = text; }}},
  };
  vm.runInNewContext(bundle.files['main.js'] + '\nmodule.exports.smoke = {developmentTests, traitSeed, CARD_PATH, RUNNER_TEMPLATE, RUNNER_TEMPLATE_PATH};', context);
  const Bridge = context.module.exports;
  const {developmentTests, traitSeed, CARD_PATH, RUNNER_TEMPLATE, RUNNER_TEMPLATE_PATH} = Bridge.smoke;
  const suite = developmentTests();
  assert.ok(suite.length > 0);
  assert.deepEqual(Array.from(suite.filter(r => r.status !== 'pass')), []);
  const bridge = new Bridge();
  let metadataChanged, current, activeFile, writes = 0;
  bridge.app = {
    vault: {adapter}, workspace: {iterateAllLeaves() {}, on() {}, getActiveFile(){return activeFile;}},
    metadataCache: {on(event, cb) { assert.equal(event, 'changed'); const previous = metadataChanged; metadataChanged = async (...args) => {if(previous)await previous(...args);await cb(...args);}; }},
    fileManager: {async processFrontMatter(_file, cb) { writes++; cb(current); }},
  };
  bridge.manifest = manifest;
  await bridge.onload();

  const pc = {path:'05 - Personnages et PNJ/Runners/Echo.md'};
  const eligible = {'atlas-template':'anarchy-runner-studio-a2080r', anarchyAtlasPilot:true};
  current = {...eligible, other:'do not touch'};
  await metadataChanged(pc, '', {frontmatter:current});
  assert.equal(current.anarchyAtlasPilotRoll, '6d6cs>=5');
  await metadataChanged(pc, '', {frontmatter:current});
  assert.equal(writes, 1, 'cached identical projection does not trigger a write');
  current = {...current, woundLight:1};
  await metadataChanged(pc, '', {frontmatter:current});
  assert.equal(current.anarchyAtlasPilotRoll, '6d6cs>=6');
  assert.equal(current.other, 'do not touch');
  current = {...current, anarchyAtlasPilot:false};
  await metadataChanged(pc, '', {frontmatter:current});
  assert.equal(writes, 2, 'non-opt-in character is not modified');
  current = {...current, anarchyAtlasPilot:true};
  await metadataChanged({path:'Notes/NotARunner.md'}, '', {frontmatter:current});
  assert.equal(writes, 2, 'only a runner note in the intended folder may be written');

  const baseline = JSON.stringify({format:'anarchy-cards-v1', cards:[]});
  files.set(CARD_PATH, baseline);
  await commands.get('library-diagnostic').callback();
  await modal.contentEl.find('button', 'Copier diagnostic JSON complet').onclick();
  assert.equal(JSON.parse(clipboard).total, 0);
  assert.equal(files.get(CARD_PATH), baseline, 'diagnostic must not write');
  await commands.get('traits-library').callback();
  assert.equal(files.get(CARD_PATH), baseline, 'preview must not write');
  await modal.contentEl.find('button', 'Importer les nouvelles cartes').onclick();
  const imported = JSON.parse(files.get(CARD_PATH)).cards;
  assert.equal(imported.length, traitSeed().length);
  assert.ok(imported.every(c => c.visibility === 'gm_only' && c.status === 'a_verifier' && c.effects.length === 0));
  const journals = () => [...files.keys()].filter(p => p.endsWith('/journal.json'));
  assert.equal(journals().length, 1);
  await commands.get('traits-library').callback();
  assert.equal(modal.contentEl.find('button', 'Importer les nouvelles cartes').disabled, true);
  await bridge.restore(journals()[0].split('/').at(-2));
  assert.equal(files.get(CARD_PATH), baseline, 'restore must return exact prior contents');

  // Existing manually edited card, same name with straight instead of curly apostrophe.
  const sourceCard = traitSeed().find(c => c.name.includes('’'));
  assert.ok(sourceCard);
  const existing = {...sourceCard, id:'trait.existing', name:sourceCard.name.replaceAll('’', "'"), revision:7};
  files.set(CARD_PATH, JSON.stringify({format:'anarchy-cards-v1',cards:[existing]}));
  await commands.get('traits-library').callback();
  await modal.contentEl.find('button', 'Importer les nouvelles cartes').onclick();
  const cards = JSON.parse(files.get(CARD_PATH)).cards;
  assert.deepEqual(cards[0], JSON.parse(JSON.stringify(existing)));
  assert.equal(cards.length, imported.length, 'typographic variant must not import twice');

  // The read-only audit must recognize the same spelling variants.
  files.set(CARD_PATH, JSON.stringify({format:'anarchy-cards-v1',cards:[existing, sourceCard]}));
  await commands.get('library-diagnostic').callback();
  await modal.contentEl.find('button', 'Copier diagnostic JSON complet').onclick();
  assert.equal(JSON.parse(clipboard).groups.trait.duplicates, 2);

  // A stale preview must never overwrite a later edit.
  files.set(CARD_PATH, baseline);
  await commands.get('traits-library').callback();
  const changed = JSON.stringify({format:'anarchy-cards-v1',cards:[existing]});
  files.set(CARD_PATH, changed);
  await modal.contentEl.find('button', 'Importer les nouvelles cartes').onclick();
  assert.equal(files.get(CARD_PATH), changed);
  assert.ok(notices.some(s=>s.includes('Catalogue modifié')));
  // Opt in from the actual registered Obsidian command. An existing modified card is never replaced.
  activeFile=pc;
  const noteBody='\n\n# Contenu MJ fictif inchangé';
  const createNote=front=>'---\n'+JSON.stringify(front)+'\n---'+noteBody;
  const noteFront={statblock:true,...eligible,anarchyAtlasPilot:false,traits:[],other:'MJ_SENTINEL'};
  const initialTemplate={...RUNNER_TEMPLATE, customProperty:'leave intact'};
  files.set(RUNNER_TEMPLATE_PATH,JSON.stringify(initialTemplate));
  files.set(pc.path,createNote(noteFront));
  const beforeEnable = JSON.parse(files.get(CARD_PATH));
  await commands.get('player-trait-library').callback();
  const enabled=JSON.parse(files.get(pc.path).split('---')[1]);
  assert.equal(enabled.anarchyTraitCatalogueReady,'actif');
  assert.equal(enabled.anarchyTraitCatalogue.length,31,'a separately edited homonym keeps precedence and is not published');
  assert.equal(enabled.other,noteFront.other);
  assert.ok(files.get(pc.path).endsWith(noteBody));
  const afterEnable=JSON.parse(files.get(CARD_PATH));
  assert.deepEqual(afterEnable.cards[0],beforeEnable.cards[0]);
  assert.equal(JSON.parse(files.get(RUNNER_TEMPLATE_PATH)).customProperty,'leave intact');
  assert.ok(!JSON.stringify(enabled.anarchyTraitCatalogue).includes('MJ_SENTINEL'));
  current={...enabled,anarchyTraitChoice:enabled.anarchyTraitCatalogue[0].name};
  await metadataChanged(pc,'',{frontmatter:current});
  assert.equal(current.traits.length,1);
  assert.equal(current.traits[0].active,false);
  assert.equal(current.anarchyTraitChoice,undefined);
  assert.match(current.anarchyTraitFeedback,/ajouté en référence/);
  console.log(`Bridge ${manifest.version}: ${suite.length} contrôles intégrés + diagnostic, import, restauration, doublon typographique et édition concurrente OK (Obsidian simulé).`);
}
main().catch(error => { console.error(error); process.exitCode = 1; });
