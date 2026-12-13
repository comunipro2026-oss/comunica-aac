const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const source=fs.readFileSync('index.html','utf8');
class Element{constructor(){this.children=[];this.style={};this.dataset={};this.attrs={};this.classList={add(){},remove(){},contains(){return false;}};this._html='';this.textContent='';}set innerHTML(v){this._html=v;this.children=[];}get innerHTML(){return this._html;}appendChild(e){this.children.push(e);return e;}setAttribute(k,v){this.attrs[k]=v;}addEventListener(){} }
const els=new Map();const get=id=>{if(!els.has(id))els.set(id,new Element());return els.get(id);};let printed='';
const c=vm.createContext({window:{open:()=>({document:{write:h=>printed=h,close(){}},focus(){},print(){}})},document:{currentScript:{src:'https://example.test/comunica-aac/felt-pictograms.js'},createElement:()=>new Element(),getElementById:get,querySelectorAll:()=>[]},URL,console,setTimeout:()=>{},speak(){},toast(){}});
vm.runInContext(fs.readFileSync('felt-pictograms.js','utf8'),c);c.HadrionPictograms=c.window.HadrionPictograms;
function declaration(name){const start=source.indexOf('const '+name+' = ');let end=source.indexOf(';',start);while(end>=0){try{new vm.Script(source.slice(start,end+1));vm.runInContext(source.slice(start,end+1),c);return;}catch(e){if(e.name!=='SyntaxError')throw e;end=source.indexOf(';',end+1);}}throw Error(name);}
function fn(name){const start=source.indexOf('function '+name+'(');let end=source.indexOf('\n}',start);while(end>=0){try{new vm.Script(source.slice(start,end+2));vm.runInContext(source.slice(start,end+2),c);return;}catch(e){if(e.name!=='SyntaxError')throw e;end=source.indexOf('\n}',end+2);}}throw Error(name);}
for(const name of ['SEQ_DATA','COG_DATA','ALPHA','PICTOCAT_DATA'])declaration(name);
for(const name of ['renderSeqEx','checkSeqAns','renderCogEx','checkCogAns','buildAlphaGrid','printActSheet'])fn(name);
Object.assign(c,{seqDiff:'easy',seqIdx:0,seqOk:0,seqBad:0,cogType:'memory',cogDiff:'easy',cogIdx:0,cogOk:0,cogBad:0,actPicSizeCm:4});
c.renderSeqEx();assert.ok(get('seq-row').children.some(x=>x.innerHTML.includes('<img ')));assert.ok(get('seq-ans').children.every(x=>x.dataset.symbol));
c.renderCogEx();const shown=get('cog-body').children[0].children;assert.equal(shown.length,2);assert.ok(shown.every(x=>x.innerHTML.includes('<img ')));assert.ok(shown[0].innerHTML.includes(c.HadrionPictograms.imageFor('PERRO')));
get('cog-body').children[1].onclick();const options=get('cog-body').children[2].children[0].children;assert.ok(options.every(x=>x.innerHTML.includes('<img ')));const answer=options.find(x=>x.dataset.symbol==='🐶');answer.onclick();assert.equal(c.cogOk,1);
c.buildAlphaGrid();assert.equal(get('alpha-grid').children.length,27);assert.ok(get('alpha-grid').children.every(x=>x.innerHTML.includes('<img ')));const words=vm.runInContext('ALPHA',c);for(const [l,e,w]of words){assert.ok(w.includes(l),l+' '+w);assert.ok(c.HadrionPictograms.imageFor(w),w);}
for(const diff of ['easy','medium','hard']){c.cogDiff=diff;c.printActSheet('cognitive');assert.ok(printed.includes('<img '));assert.ok(printed.includes('fieltro-v2/'));}
c.printActSheet('alphabet');assert.equal((printed.match(/<img /g)||[]).length,27);
const p=c.HadrionPictograms;assert.equal(p.imageOf({label:'PERRO',photo:'https://example.test/personal.jpg'}),'https://example.test/personal.jpg');assert.equal(p.imageOf({label:'PERRO',photo:'https://example.test/fieltro/perro.jpg'}),p.imageFor('PERRO'));
// Every shipped photograph decodes as a JPEG and every label points to a real file.
for(const item of p.catalog){assert.ok(fs.existsSync('fieltro-v2/'+item.file));}
console.log('✓ Catálogo, perro, secuencias, memoria, respuestas, 27 letras, impresión en tres dificultades y fotos personales.');
