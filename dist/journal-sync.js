// Local journal records and account-scoped Firestore synchronization.
const fingerprint=value=>{
  const s=JSON.stringify(value);let h=2166136261;
  for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;
  return s.length+':'+h;
};
function values(data){
  const out={settings:data.settings};
  for(const e of data.entries)out['entry:'+e.id]=e;
  for(const d of data.drafts)out['draft:'+d.id]=d;
  return out;
}
function nextVersion(meta){
  const newest=Math.max(Date.now(),...Object.values(meta).map(m=>Number(m.version?.split('-')[0])||0));
  return String(newest+1).padStart(13,'0')+'-'+crypto.randomUUID();
}
export function track(data,meta){
  const current=values(data);
  for(const [id,value] of Object.entries(current)){
    const hash=fingerprint(value),old=meta[id];
    if(!old||old.deleted||old.hash!==hash)meta[id]={version:nextVersion(meta),hash,deleted:false};
  }
  for(const [id,old] of Object.entries(meta)){
    if(!Object.hasOwn(current,id)&&!old.deleted)meta[id]={version:nextVersion(meta),deleted:true};
  }
  return meta;
}
export function records(data,meta){
  const current=values(data);
  return Object.entries(meta).map(([id,m])=>({id,version:m.version,deleted:m.deleted,value:m.deleted?null:current[id]}));
}
export function applyRecord(data,meta,record){
  const {id,version,deleted,value}=record;
  if(typeof id!=='string'||typeof version!=='string'||!/^\d{13}-[a-z0-9-]+$/i.test(version))return false;
  if(meta[id]&&meta[id].version>=version)return false;
  if(id==='settings'){
    if(deleted||!value||typeof value!=='object')return false;
    data.settings={...value};
  }else{
    const [kind,...rest]=id.split(':'),itemId=rest.join(':');
    if(!['entry','draft'].includes(kind)||!itemId)return false;
    if(!deleted&&(!value||value.id!==itemId||!Number.isInteger(value.mood)||value.mood<0||value.mood>19||typeof value.date!=='string'))return false;
    const list=kind==='entry'?data.entries:data.drafts;
    const index=list.findIndex(item=>item.id===itemId);
    if(deleted){if(index>=0)list.splice(index,1);}
    else if(index>=0)list[index]=value;
    else list.push(value);
  }
  meta[id]={version,deleted:!!deleted,...(!deleted?{hash:fingerprint(value)}:{})};
  return true;
}
export function splitPayload(text,size=120000){
  const parts=[];
  for(let i=0;i<text.length;){
    let end=Math.min(i+size,text.length);
    if(end<text.length&&/[\uD800-\uDBFF]/.test(text[end-1]))end--;
    parts.push(text.slice(i,end));i=end;
  }
  return parts;
}
let cloudModule;
async function cloud(){
  if(!cloudModule)cloudModule=Promise.all([
    import('https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js'),
    import('./firebase-config.js')
  ]).then(([sdk,config])=>({sdk,db:sdk.getFirestore(config.auth.app)}))
    .catch(error=>{cloudModule=null;throw error;});
  return cloudModule;
}
export async function syncJournal(uid,getLocal,receive){
  const {sdk,db}=await cloud();
  return syncRecordsWith(sdk,db,uid,getLocal,receive);
}
export async function syncRecordsWith(sdk,db,uid,getLocal,receive){
  const collection=sdk.collection(db,'users',uid,'journalRecords');
  const remote=await sdk.getDocsFromServer(collection);
  const heads=new Map(remote.docs.map(d=>[decodeURIComponent(d.id),d.data()]));
  for(const [id,head] of heads){
    if(!head.version||getLocal().find(r=>r.id===id)?.version>=head.version)continue;
    let value=null;
    if(!head.deleted){
      if(head.inline!==undefined)value=JSON.parse(head.inline);
      else {
        const parts=[];
        for(let i=0;i<head.partCount;i++){
          const part=await sdk.getDocFromServer(sdk.doc(collection,encodeURIComponent(id),'versions',head.version,'parts',String(i)));
          if(!part.exists())throw Error('Incomplete cloud record');
          parts.push(part.data().text);
        }
        value=JSON.parse(parts.join(''));
      }
    }
    receive({id,version:head.version,deleted:head.deleted,value});
  }
  for(const record of getLocal()){
    if(heads.get(record.id)?.version>=record.version)continue;
    const ref=sdk.doc(collection,encodeURIComponent(record.id));
    const head={version:record.version,deleted:!!record.deleted};
    if(!record.deleted){
      const payload=JSON.stringify(record.value),parts=splitPayload(payload);
      if(parts.length===1)head.inline=payload;
      else {
        head.partCount=parts.length;
        for(let start=0;start<parts.length;start+=10){
          const batch=sdk.writeBatch(db);
          for(let i=start;i<Math.min(start+10,parts.length);i++){
            batch.set(sdk.doc(ref,'versions',record.version,'parts',String(i)),{text:parts[i]});
          }
          await batch.commit();
        }
      }
    }
    // Publish only if this version is newer. Readers see complete immutable parts.
    const published=await sdk.runTransaction(db,async tx=>{
      const existing=await tx.get(ref);
      const previous=existing.exists()?existing.data():null;
      if(!previous||previous.version<record.version){tx.set(ref,head);return {changed:true,previous};}
      return {changed:false,previous};
    });
    // Remove superseded chunk bodies after the new head is visible.
    const obsolete=published.changed?published.previous:head;
    if(obsolete?.partCount&&(published.changed||published.previous?.version!==record.version)){
      try{
        for(let start=0;start<obsolete.partCount;start+=100){
          const batch=sdk.writeBatch(db);
          for(let i=start;i<Math.min(start+100,obsolete.partCount);i++)
            batch.delete(sdk.doc(ref,'versions',obsolete.version,'parts',String(i)));
          await batch.commit();
        }
      }catch(error){console.warn('Old journal chunks could not be cleaned up',error);}
    }
  }
}
