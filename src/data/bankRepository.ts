import { validateBank } from '../domain/bank'
import type {Bank} from '../domain/types'
export interface BankRepository { load():Promise<Bank> }
const DB='custos-content-v1',STORE='bank',KEY='current'
function openDB():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{const req=indexedDB.open(DB,1);req.onupgradeneeded=()=>req.result.createObjectStore(STORE);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('Almacenamiento bloqueado'))})
}
async function cached():Promise<Bank|null>{
 const db=await openDB()
 try{return await new Promise((resolve,reject)=>{const r=db.transaction(STORE).objectStore(STORE).get(KEY);r.onsuccess=()=>{try{resolve(r.result?validateBank(r.result):null)}catch(e){reject(e)}};r.onerror=()=>reject(r.error)})}
 finally{db.close()}
}
async function cache(bank:Bank){
 const db=await openDB()
 try{await new Promise<void>((resolve,reject)=>{const tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(bank,KEY);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}finally{db.close()}
}
export const localBankRepository:BankRepository={
 async load(){
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),10000)
  try{
   const response=await fetch(new URL('data/questions.v1.json',document.baseURI),{signal:controller.signal,cache:'no-cache'})
   if(!response.ok)throw new Error('HTTP '+response.status)
   const bank=validateBank(await response.json())
   void cache(bank).catch(()=>{})
   return bank
  }catch(e){const previous=await cached().catch(()=>null);if(previous)return previous;throw new Error('No se pudo cargar el banco. Comprueba la conexión y vuelve a intentarlo.')}
  finally{clearTimeout(timeout)}
 }
}
