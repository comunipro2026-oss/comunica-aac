const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync('index.html', 'utf8');
const context = vm.createContext({ window:{}, document:{currentScript:{src:'https://example.test/app/felt-pictograms.js'}}, URL, localStorage:{getItem:()=>null}, console });
vm.runInContext(fs.readFileSync('felt-pictograms.js', 'utf8'), context);
const felt = context.window.HadrionPictograms;
context.HadrionPictograms = felt;
assert.equal(felt.catalog.length, 702);
for(const item of felt.catalog) {
  const file = path.join('fieltro-v2', item.file);
  assert.equal(fs.existsSync(file), true, file);
  const bytes = fs.readFileSync(file);
  assert.equal(bytes[0], 255); assert.equal(bytes[1], 216);
  assert.equal(felt.imageFor(item.label).endsWith('/'+item.file), true);
}
assert.equal(felt.imageFor('SÍ'), felt.imageFor('si'));
assert.equal(felt.imageFor('lavarse las manos'), felt.imageFor('LAVARSE LAS MANOS'));
assert.equal(felt.imageFor('palabra que no está'), null);
assert.equal(felt.imageOf({text:'AGUA',imgSrc:'foto-personal.jpg'}), 'foto-personal.jpg');
assert.equal(felt.imageOf({label:'AGUA',photo:'foto-personal.jpg'}), 'foto-personal.jpg');
assert.equal(felt.visual({text:'<agua>',imgSrc:'x" onerror="alert(1)'}).includes('src="x" onerror'), false);
const cap = source.includes('let symbols = [');
const start = source.indexOf(cap?'let symbols = [':'let categories = [');
const end = source.indexOf(cap?'const CAT_CLASS = {':'const COGNITIVE_EXERCISES = {',start);
vm.runInContext(source.slice(start,end),context);
const entries = vm.runInContext(cap?'symbols':'Object.values(pictograms).flat()',context);
for(const item of felt.catalog) {
  const matches = entries.filter(p=>felt.normalize(p.label||p.text)===felt.normalize(item.label));
  assert.ok(matches.length, item.label+' falta en el vocabulario');
  assert.ok(matches.every(p=>felt.imageOf(p)), item.label+' no tiene imagen');
}
console.log('✓ Fieltro: colección PDF actualizada, cobertura del vocabulario, tildes, fotos personales y HTML seguros.');

// Regression: old saved phrases, suggestions and logs must keep their word images.
for (const [label, id] of Object.entries({'adiós':'chau','no gusta':'nomegusta','ver':'mirar','asustado':'miedo','tengo hambre':'hambre','con calor':'calor'})) {
  assert.ok(felt.imageFor(label), label);
}
assert.ok(felt.imageFor('silla'), 'New artwork includes silla');
assert.ok(felt.imageOf({l:'agua',e:'💧'}).endsWith(felt.imageFor('agua')));
assert.ok(felt.visual({l:'agua',e:'💧'}).includes('<img '));
assert.ok(felt.visual({l:'silla',e:'🪑'}).includes('<img '));
class Element {
  constructor() { this.children=[]; this.style={}; this.classList={add(){},remove(){}}; this.innerHTML=''; }
  appendChild(child) { this.children.push(child); }
}
const elements = new Map();
context.document.createElement = () => new Element();
context.document.getElementById = id => {
  if(!elements.has(id)) elements.set(id,new Element());
  return elements.get(id);
};
const storage = new Map();
context.localStorage = { getItem:key=>storage.get(key)||null, setItem:(key,value)=>storage.set(key,value) };
context.toast = () => {};
function loadFunction(name) {
  const start=source.indexOf('function '+name+'(');
  assert.ok(start>=0,name);
  let end=source.indexOf('\n}',start);
  while(end>=0) {
    const candidate=source.slice(start,end+2);
    try { new vm.Script(candidate); vm.runInContext(candidate,context); return; }
    catch(error) { if(!(error instanceof SyntaxError)) throw error; }
    end=source.indexOf('\n}',end+2);
  }
  throw Error('Cannot extract '+name);
}
for(const name of ['_escHtml','phraseBuildCard','_logFrase','_renderLogPanel','_logAgregarFrases','ppmUpdatePreview','_actCutItemHTML','antPmAgregar']) loadFunction(name);
context.savedPhrases=[];
context._sesionLog=[];
context._lastLogFraseTexto='';
context._lastLogFraseAt=0;
const oldPhrase=[{label:'quiero',emoji:'🙏',photo:null},{label:'agua',emoji:'💧',photo:null}];
const card=context.phraseBuildCard('Quiero agua',oldPhrase,true,1);
const pictures=card.children.find(el=>el.className==='ph-pictograms').children;
assert.equal(pictures.length,2);
assert.ok(pictures[0].innerHTML.includes(felt.imageFor('quiero')));
assert.ok(pictures[1].innerHTML.includes(felt.imageFor('agua')));
assert.ok(pictures[1].innerHTML.includes('agua</span>'),'Keep the label under the picture');
const custom=context.phraseBuildCard('agua',[{label:'agua',photo:'https://example.test/custom.jpg'}],true,2);
assert.ok(custom.children[1].children[0].innerHTML.includes('custom.jpg'));
context._logFrase('Quiero agua',oldPhrase);
assert.ok(elements.get('_log_panel_list').innerHTML.includes(felt.imageFor('agua')));
context._logAgregarFrases(0);
const persisted=JSON.parse(storage.get('comunicap_phrases'));
assert.ok(persisted[0].symbols[1].photo.endsWith(felt.imageFor('agua')),'Save history in the real saved-phrase schema');
context._ppText='Quiero agua';context._ppSyms=oldPhrase;context._ppmSize='md';
context.ppmUpdatePreview();
assert.ok(elements.get('ppm-preview-inner').innerHTML.includes(felt.imageFor('agua')));
context.actPicSizeCm=4;
assert.ok(context._actCutItemHTML('💧','AGUA').includes(felt.imageFor('agua')));
vm.runInContext("symbols=[{label:'agua',photo:'https://example.test/personal.jpg'}]",context);context._antPmPictos=[];
context.antPmRenderStrip=()=>{};context.navigator={};
context.antPmAgregar('💧','agua');
assert.equal(context._antPmPictos[0].photo,'https://example.test/personal.jpg');
// Compile each actual inline script, including late overrides.
let scriptCount=0;
for(const match of source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)) {
  if(!match[1].trim()) continue;
  new vm.Script(match[1]); scriptCount++;
}
console.log('✓ Old/suggested phrases, personal photos, history, printing, anticipation and '+scriptCount+' inline scripts.');
