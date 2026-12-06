/* Estado remoto de licencias e identidad: nunca derivar permisos del nombre local. */
(function(root){
  'use strict';
  const dateOnly=value=>value?String(value).slice(0,10):null;
  function identity(local,remote){return {...local,plan:remote.plan||remote.tipo||'individual',nombre:remote.nombre||remote.name||'',expiry:dateOnly(remote.exp||remote.expiry),ts:Date.now()};}
  async function check({code,url,key,jwt,fetchImpl=fetch}){
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),10000);
    try{
      const beta=String(code).startsWith('BETA-');
      const target=beta?url+'/rest/v1/beta_codes?code=eq.'+encodeURIComponent(code)+'&select=code,user_name,app,active,expiry_date':url+'/functions/v1/verify-license-code';
      const res=await fetchImpl(target,beta?{headers:{apikey:key},cache:'no-store',signal:controller.signal}:{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:'Bearer '+jwt},body:JSON.stringify({code}),cache:'no-store',signal:controller.signal});
      if(!res.ok)throw Object.assign(new Error('No se pudo comprobar la licencia en el servidor.'),{transient:res.status>=500||res.status===429});
      const data=await res.json();
      if(!beta){if(typeof data.valid!=='boolean')throw new Error('Respuesta de licencia incompleta.');return data;}
      if(!Array.isArray(data))throw new Error('Respuesta de licencia incompleta.');
      const row=data[0];
      if(!row||!row.active||!['ComuniCAP','Ambas'].includes(row.app))return {valid:false,error:'Código no encontrado o suspendido'};
      if(dateOnly(row.expiry_date)<dateOnly(new Date().toISOString()))return {valid:false,error:'Licencia vencida',exp:row.expiry_date};
      return {valid:true,plan:'beta',nombre:row.user_name,exp:dateOnly(row.expiry_date)};
    }finally{clearTimeout(timer);}
  }
  root.CapLicense={dateOnly,identity,check};
  if(typeof module!=='undefined')module.exports=root.CapLicense;
})(typeof window!=='undefined'?window:globalThis);
