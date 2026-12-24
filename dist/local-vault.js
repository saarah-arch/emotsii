// IndexedDB overflow storage for journals with many audio clips.
let database,queue=Promise.resolve();
function openVault(){
  if(!database)database=new Promise((resolve,reject)=>{
    const request=indexedDB.open('emotsii-vault',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('journals');
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error);
  });
  return database;
}
export async function readVault(key){
  await queue;
  const db=await openVault();
  return new Promise((resolve,reject)=>{
    const req=db.transaction('journals','readonly').objectStore('journals').get(key);
    req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>reject(req.error);
  });
}
export function writeVault(key,value){
  const copy=structuredClone(value);
  const job=queue.catch(()=>{}).then(async()=>{
    const db=await openVault();
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('journals','readwrite');
      tx.objectStore('journals').put(copy,key);
      tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    });
  });
  queue=job;return job;
}
