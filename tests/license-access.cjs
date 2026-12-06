const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const {check,identity,dateOnly}=require('../license-status.js');
const source=fs.readFileSync('index.html','utf8');
const response=(body,status=200)=>new Response(JSON.stringify(body),{status});
const memory=new Map();
const nodes=new Map();
const element=id=>{if(!nodes.has(id))nodes.set(id,{style:{},value:'',textContent:'',src:'',classList:{add(){},remove(){}},remove(){nodes.delete(id)}});return nodes.get(id);};
const ctx=vm.createContext({console,CapLicense:{check,identity,dateOnly},window:{},document:{getElementById:element,body:{classList:{remove(){},add(){}}}},localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)},setTimeout:()=>0,setInterval:()=>1,clearInterval:()=>{},_detectarCEO:()=>{},SUB_STORAGE_KEY:'cp_licencia_v2',_modoTerapeuta:false,_capEditHabilitado:false,_licenseGeneration:0,subActiva:true,subPlan:'individual',_licenseCheckRunning:false,_encrypt:async v=>JSON.stringify(v),_mostrarAvisoVencimiento:()=>{}});
function loadFunction(name){const start=source.search(new RegExp('(?:async )?function '+name+'\\('));assert.ok(start>=0,name);let end=source.indexOf('\n}',start);while(end>=0){const text=source.slice(start,end+2);try{new vm.Script(text);vm.runInContext(text,ctx);return;}catch(e){if(!(e instanceof SyntaxError))throw e;}end=source.indexOf('\n}',end+2);}throw Error(name);}
for(const name of ['_limpiarBetaAnterior','subCerrarSesion','_revocarAcceso','_recuperarLicencia','verificarSesionActiva','_dpActualizarHeaderInmediato','betaShowBanner'])loadFunction(name);
let blocked=0;ctx._mostrarPantallaBloqueo=()=>blocked++;
(async()=>{
 const initial={code:'CAP-EXAMPLE',nombre:'Adriana Soba',plan:'ceo',expiry:'2027-01-05 00:00:00',token:'same-session'};
 const fresh=identity(initial,{nombre:'diciembre',plan:null,exp:'2027-01-05 00:00:00'});
 assert.equal(fresh.nombre,'diciembre');assert.equal(fresh.plan,'individual');assert.equal(fresh.expiry,'2027-01-05');assert.equal(fresh.token,'same-session');
 let sent;
 const status=await check({code:initial.code,url:'https://example.test',key:'publishable-key',jwt:'public-jwt',fetchImpl:async(url,opts)=>{sent={url,opts};return response({valid:false,error:'Licencia suspendida'});}});
 assert.equal(status.valid,false);assert.equal(sent.opts.headers.apikey,'publishable-key');assert.equal(sent.opts.headers.Authorization,'Bearer public-jwt');assert.equal(sent.opts.cache,'no-store');
 await assert.rejects(check({code:initial.code,url:'https://example.test',fetchImpl:async()=>response({},500)}));
 const beta=await check({code:'BETA-EXAMPLE',url:'https://example.test',fetchImpl:async()=>response([])});assert.equal(beta.valid,false);
 // Startup must validate against current server data before revealing a stored board.
 ctx._consultarEstadoLicencia=async()=>({valid:true,nombre:'diciembre',exp:'2027-01-05 00:00:00'});
 let restored=await ctx._recuperarLicencia(initial);assert.equal(restored.nombre,'diciembre');assert.equal(restored.plan,'individual');
 ctx.window._activeLicense=restored;ctx._dpActualizarHeaderInmediato('Adriana Soba',null);assert.ok(element('logo-username').textContent.includes('diciembre'));assert.equal(element('logo-username').textContent.includes('Adriana'),false);
 // Confirmed revocation clears disk, memory, PIN-resume state and beta-resume state.
 memory.set('cp_licencia_v2',JSON.stringify(initial));memory.set('_beta_ComuniCAP','old-beta');ctx.window._subLocalCache=initial;ctx.window._activeLicense=initial;ctx.window._reloadPinPendingLocal=initial;
 ctx._consultarEstadoLicencia=async()=>({valid:false,error:'Licencia suspendida'});
 restored=await ctx._recuperarLicencia(initial);
 assert.equal(restored,null);assert.equal(memory.has('cp_licencia_v2'),false);assert.equal(memory.has('_beta_ComuniCAP'),false);assert.equal(ctx.window._subLocalCache,null);assert.equal(ctx.window._activeLicense,null);assert.equal(ctx.window._reloadPinPendingLocal,null);assert.equal(blocked,1);
 // Deleted codes are also definitive revocations, not offline failures.
 memory.set('cp_licencia_v2','deleted');ctx._consultarEstadoLicencia=async()=>({valid:false,error:'Código no encontrado'});assert.equal(await ctx._recuperarLicencia(initial),null);assert.equal(memory.has('cp_licencia_v2'),false);
 // Active-board polling revokes rather than retaining a reusable local token.
 ctx.subActiva=true;ctx.window._activeLicense=initial;memory.set('cp_licencia_v2','stored');await ctx.verificarSesionActiva(initial.code);assert.equal(ctx.subActiva,false);assert.equal(memory.has('cp_licencia_v2'),false);
 // A temporary outage retains offline communication; a rejected request cannot grant cached access.
 ctx._consultarEstadoLicencia=async()=>{throw Error('offline')};assert.equal((await ctx._recuperarLicencia(initial)).token,initial.token);
 ctx._consultarEstadoLicencia=async()=>{throw Object.assign(Error('401'),{transient:false})};assert.equal(await ctx._recuperarLicencia(initial),null);
 let finish;ctx._consultarEstadoLicencia=()=>new Promise(resolve=>finish=resolve);const pending=ctx._recuperarLicencia(initial);ctx._licenseGeneration++;finish({valid:false,error:'Licencia suspendida'});const before=blocked;assert.equal(await pending,null);assert.equal(blocked,before,'An old lookup must not revoke a new login');
 element('_beta_banner');ctx.betaShowBanner(20,'ComuniCAP');assert.equal(nodes.has('_beta_banner'),false);
 const boot=source.slice(source.indexOf('(async function subInit()'),source.indexOf('/* ══════════════════════════════════════════════════════\n   INSTALACIÓN'));
 assert.ok(boot.indexOf('await _recuperarLicencia(stored)')<boot.indexOf('subAplicarAcceso(local)'));
 assert.equal(source.includes('betaInit("ComuniCAP");'),false);
 for(const m of source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi))if(m[1].trim())new vm.Script(m[1]);
 console.log('✓ Identidad por licencia, baja y eliminación persistentes, reapertura/PIN, beta antigua, validación remota y modo offline.');
})();
