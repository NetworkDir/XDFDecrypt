'use strict';
const { decryptXdf, isEncrypted, isXdfXml, unlockModifyPassword } = XDFDecryptor;

const $=id=>document.getElementById(id);
let selected=null,raw=null,result=null,busy=false,revision=0;
function status(message,kind='info'){$('status').textContent=message;$('status').dataset.kind=kind;$('status').hidden=false;}
function sync(){$('decrypt').disabled=busy||!raw;$('download').disabled=busy||!result;$('reset').disabled=busy;$('file').disabled=busy;}
function invalidate(){result=null;$('status').hidden=true;sync();}
async function selectFile(file){
  if(!file||busy)return;
  const ticket=++revision;selected=file;raw=null;invalidate();
  $('fileName').textContent=file.name;$('fileSize').textContent=file.size.toLocaleString()+' bytes';$('fileType').textContent='Reading…';$('fileInfo').hidden=false;
  try{const bytes=new Uint8Array(await file.arrayBuffer());if(ticket!==revision)return;raw=bytes;$('fileType').textContent=isEncrypted(raw)?'Encrypted XDF':isXdfXml(raw)?'Plain XML':'Unknown format';sync();}
  catch(err){if(ticket===revision){status('Unable to read file: '+err.message,'error');$('fileType').textContent='Read failed';}}
}
$('file').addEventListener('change',e=>selectFile(e.target.files[0]));
for(const type of ['dragenter','dragover'])$('drop').addEventListener(type,e=>{e.preventDefault();if(!busy)$('drop').classList.add('over');});
for(const type of ['dragleave','drop'])$('drop').addEventListener(type,e=>{e.preventDefault();$('drop').classList.remove('over');});
$('drop').addEventListener('drop',e=>selectFile(e.dataTransfer.files[0]));
$('show').addEventListener('click',()=>{const visible=$('password').type==='password';$('password').type=visible?'text':'password';$('show').textContent=visible?'Hide':'Show';$('show').setAttribute('aria-label',visible?'Hide password':'Show password');$('show').setAttribute('aria-pressed',String(visible));});
for(const id of ['password','common','modify'])$(id).addEventListener(id==='password'?'input':'change',invalidate);
$('decrypt').addEventListener('click',async()=>{
  if(!raw||busy)return;
  busy=true;result=null;sync();status('Processing XDF locally…');
  const options={password:$('password').value||undefined,brute:$('common').checked};
  const remove=$('modify').checked;
  for(const id of ['password','common','modify'])$(id).disabled=true;
  try{
    await new Promise(resolve=>setTimeout(resolve,0));
    const decoded=decryptXdf(raw,options);let data=decoded.data;
    let message='Success — '+decoded.method+'.';
    if(remove){const mod=unlockModifyPassword(data);data=mod.data;message+=mod.changed?' Modification password cleared.':' No non-empty modification password field found.';}
    result=data;status(message+' Your XDF is ready to download.','success');
  }catch(err){status(err.message,'error');}
  finally{busy=false;for(const id of ['password','common','modify'])$(id).disabled=false;sync();}
});
$('download').addEventListener('click',()=>{
  if(!result||!selected)return;
  const filename=selected.name.replace(/\.[^.]+$/,'')+'_decrypted.xdf';
  const url=URL.createObjectURL(new Blob([result],{type:'application/octet-stream'}));
  const a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$('reset').addEventListener('click',()=>{
  revision++;selected=null;raw=null;result=null;$('file').value='';$('password').value='';$('password').type='password';$('show').textContent='Show';$('show').setAttribute('aria-label','Show password');$('show').setAttribute('aria-pressed','false');$('common').checked=true;$('modify').checked=false;$('fileInfo').hidden=true;$('status').hidden=true;sync();
});
