/* TunerPro XDF Decryptor — dependency-free browser library */
(function (root) {

'use strict';
// Browser-compatible implementation. No network requests or external libraries.
const SEED = Uint8Array.from('24394164302421232a29315171506f775e'.match(/../g), x => parseInt(x, 16));
const HDR = 0x108;
const COMMON = [
  '', '.', ',', '-', '*',
  '0','1','12','123','1234','12345','123456','1234567','12345678','123456789','1234567890',
  '0000','000000','1111','111111','2222','3333','4444','5555','6666','7777','8888','9999',
  '123123','654321','987654321','112233','121212','2580',
  'a','x','admin','Admin','admin123','password','Password','password123','pass','pass123',
  'test','test123','default','root','user','guest','secret','qwerty','abc123',
  'tunerpro','TunerPro','TUNERPRO','tunerpro123','xdf','XDF','xdf123','ecu','ECU','tuning',
  'Tuning','tuner','Tuner','remap','Remap','stage1','Stage1','performance','definition','checksum','unlock'
];
// Match Node.js Buffer.from(str, 'latin1'), including non-ASCII byte values.
function latin1Bytes(s) {
  const out = new Uint8Array(s.length);
  for (let i=0;i<s.length;i++) out[i]=s.charCodeAt(i)&255;
  return out;
}
function latin1Text(bytes) {
  let out='';
  for(let i=0;i<bytes.length;i+=8192) out+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return out;
}
// RFC 1321 MD5. Web Crypto does not expose MD5, so implement it locally.
const MD5_K = Uint32Array.from({length:64},(_,i)=>Math.floor(Math.abs(Math.sin(i+1))*0x100000000));
const MD5_S = [7,12,17,22, 5,9,14,20, 4,11,16,23, 6,10,15,21];
function md5(bytes) {
  const padded = new Uint8Array(Math.ceil((bytes.length+9)/64)*64);
  padded.set(bytes); padded[bytes.length]=128;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padded.length-8,(bytes.length*8)>>>0,true);
  dv.setUint32(padded.length-4,Math.floor(bytes.length/0x20000000)>>>0,true);
  let a0=0x67452301,b0=0xefcdab89,c0=0x98badcfe,d0=0x10325476;
  for(let offset=0;offset<padded.length;offset+=64){
    let a=a0,b=b0,c=c0,d=d0;
    for(let i=0;i<64;i++){
      let f,g;
      if(i<16){f=(b&c)|(~b&d);g=i;}
      else if(i<32){f=(d&b)|(~d&c);g=(5*i+1)%16;}
      else if(i<48){f=b^c^d;g=(3*i+5)%16;}
      else{f=c^(b|~d);g=(7*i)%16;}
      const x=(a+f+MD5_K[i]+dv.getUint32(offset+4*g,true))>>>0;
      const s=MD5_S[(i>>>4)*4+(i%4)];
      const next=(b+((x<<s)|(x>>>(32-s))))>>>0;
      a=d;d=c;c=b;b=next;
    }
    a0=(a0+a)>>>0;b0=(b0+b)>>>0;c0=(c0+c)>>>0;d0=(d0+d)>>>0;
  }
  const result=new Uint8Array(16), view=new DataView(result.buffer);
  [a0,b0,c0,d0].forEach((v,i)=>view.setUint32(i*4,v,true));
  return result;
}
function rc4(key,data){
  if(!key.length) throw new Error('Empty RC4 key.');
  const S=Uint8Array.from({length:256},(_,i)=>i);
  let j=0;
  for(let i=0;i<256;i++){j=(j+S[i]+key[i%key.length])&255;const t=S[i];S[i]=S[j];S[j]=t;}
  const out=new Uint8Array(data.length);let i=0;j=0;
  for(let n=0;n<data.length;n++){i=(i+1)&255;j=(j+S[i])&255;const t=S[i];S[i]=S[j];S[j]=t;out[n]=data[n]^S[(S[i]+S[j])&255];}
  return out;
}
function isEncrypted(raw){return raw.length>=3&&raw[0]===5&&raw[1]===0x22&&raw[2]===0x97;}
function isXdfXml(raw){return latin1Text(raw.subarray(0,400)).includes('<XDFFORMAT');}
function trySeed(seed,payload){
  const key=md5(seed);
  // Check only the prefix for each candidate; decrypt the full payload on success.
  const prefix=rc4(key,payload.subarray(0,400));
  return isXdfXml(prefix)?rc4(key,payload):null;
}
function decryptXdf(raw,opts={}){
  if(!isEncrypted(raw)){
    if(isXdfXml(raw))return {data:raw,method:'Plain XDF XML (already decrypted)'};
    throw new Error('Invalid XDF file: expected encrypted signature 05 22 97 or an XDFFORMAT XML marker.');
  }
  if(raw.length<=HDR)throw new Error('Invalid XDF file: encrypted payload is missing.');
  const payload=raw.subarray(HDR);
  let pt=trySeed(SEED,payload);
  if(pt)return {data:pt,method:'Built-in seed'};
  if(opts.password!=null){pt=trySeed(latin1Bytes(String(opts.password)),payload);if(pt)return {data:pt,method:'Provided password'};}
  if(opts.brute!==false){
    const tried=new Set();
    for(const s of COMMON){tried.add(s);pt=trySeed(latin1Bytes(s),payload);if(pt)return {data:pt,method:'Common password match'};}
    for(let c=0x20;c<0x7f;c++){const s=String.fromCharCode(c);if(tried.has(s))continue;pt=trySeed(latin1Bytes(s),payload);if(pt)return {data:pt,method:'Single-character password match'};}
  }
  throw new Error('Decryption failed. Provide the correct open password or verify that the XDF format is supported.');
}
function unlockModifyPassword(xml){
  const str=latin1Text(xml);
  const updated=str.replace(/<modifypassword>.*?<\/modifypassword>/gs,'<modifypassword></modifypassword>');
  return {data:updated===str?xml:latin1Bytes(updated),changed:updated!==str};
}

const api = Object.freeze({ decryptXdf, isEncrypted, isXdfXml, unlockModifyPassword });
if (typeof module === 'object' && module.exports) module.exports = api;
else root.XDFDecryptor = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
