const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync('index.html', 'utf8');
const context = vm.createContext({ window:{}, document:{currentScript:{src:'https://example.test/app/felt-pictograms.js'}}, URL, localStorage:{getItem:()=>null}, console });
vm.runInContext(fs.readFileSync('felt-pictograms.js', 'utf8'), context);
const felt = context.window.HadrionPictograms;
context.HadrionPictograms = felt;
assert.equal(felt.catalog.length, 92);
for(const item of felt.catalog) {
  const file = path.join('fieltro', item.id+'.jpg');
  assert.equal(fs.existsSync(file), true, file);
  const bytes = fs.readFileSync(file);
  assert.equal(bytes[0], 255); assert.equal(bytes[1], 216);
  assert.equal(felt.imageFor(item.label).endsWith('/'+item.id+'.jpg'), true);
}
assert.equal(felt.imageFor('SÍ'), felt.imageFor('si'));
assert.equal(felt.imageFor('lavarse las manos').endsWith('lavarse_manos.jpg'), true);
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
console.log('✓ Fieltro: 92 imágenes originales, cobertura del vocabulario, tildes, fotos personales y HTML seguros.');
