import { freshState,type AppState,type Session,type QuestionStats,type Result } from '../domain/types'
import { isQuestion } from '../domain/bank'
import { isConfig } from '../domain/quiz'
export const STORAGE_KEY='custos_v2_local_v1'
const int=(x:unknown)=>typeof x==='number'&&Number.isInteger(x)&&x>=0
const obj=(x:unknown):x is Record<string,unknown>=>!!x&&typeof x==='object'&&!Array.isArray(x)
function isSession(s:unknown):s is Session {
 if(!obj(s))return false
 const q=s as unknown as Session,n=q.questions?.length
 return typeof q.id==='string'&&typeof q.bankVersion==='string'&&isConfig(q.config)&&Array.isArray(q.questions)&&n>0&&n<=200&&q.questions.every(isQuestion)&&
 new Set(q.questions.map(x=>x.id)).size===n&&Array.isArray(q.answers)&&q.answers.length===n&&q.answers.every((a,i)=>a===null||(Number.isInteger(a)&&a>=0&&a<q.questions[i].options.length))&&
 Array.isArray(q.resolved)&&q.resolved.length===n&&q.resolved.every(x=>typeof x==='boolean')&&Array.isArray(q.marks)&&q.marks.length===n&&q.marks.every(x=>typeof x==='boolean')&&
 Number.isInteger(q.index)&&q.index>=0&&q.index<n&&int(q.startedAt)&&(q.deadline===null||int(q.deadline))
}
function isStats(x:unknown):x is QuestionStats {
 if(!obj(x))return false
 return ['seen','correct','wrong','blank','streak'].every(k=>int(x[k]))&&typeof x.pending==='boolean'&&Number(x.correct)+Number(x.wrong)+Number(x.blank)===Number(x.seen)
}
function isResult(x:unknown):x is Result{
 if(!obj(x))return false
 return typeof x.id==='string'&&int(x.date)&&['study','exam','unknown'].includes(String(x.mode))&&
 ['count','correct','wrong','blank','xp'].every(k=>int(x[k]))&&Number(x.count)>0&&Number(x.correct)+Number(x.wrong)+Number(x.blank)===Number(x.count)&&
 typeof x.score==='number'&&Number.isFinite(x.score)&&x.score>=0&&x.score<=10&&(x.penalty===null||(typeof x.penalty==='number'&&x.penalty>=0&&x.penalty<=1))&&(x.session===undefined||isSession(x.session))
}
export function validateState(raw:unknown):AppState {
 const s=raw as AppState
 if(!s||s.schemaVersion!==1||!obj(s.settings)||!obj(s.profile)||!int(s.settings.goal)||s.settings.goal<1||s.settings.goal>500||
 !['system','light','dark'].includes(s.settings.theme)||!['normal','large'].includes(s.settings.font)||typeof s.settings.gestures!=='boolean'||!isConfig(s.settings.config)||
 !obj(s.profile.stats)||!Object.values(s.profile.stats).every(isStats)||!Array.isArray(s.profile.favorites)||!s.profile.favorites.every(x=>typeof x==='string')||
 !Array.isArray(s.profile.history)||!s.profile.history.every(isResult)||!obj(s.profile.activity)||!Object.values(s.profile.activity).every(a=>obj(a)&&int(a.answered)&&int(a.goal)&&a.goal>=1&&a.goal<=500)||
 !int(s.profile.xp)||(s.active!==null&&!isSession(s.active)))throw new Error('La copia de progreso no tiene un formato compatible.')
 return s
}
export type Loaded={state:AppState;error:string|null;raw:string|null}
export function readState(storage:Pick<Storage,'getItem'>):Loaded {
 let raw:string|null=null
 try{raw=storage.getItem(STORAGE_KEY);return {state:raw===null?freshState():validateState(JSON.parse(raw)),error:null,raw}}
 catch{return {state:freshState(),error:'El progreso local no se puede leer. No se sobrescribirá hasta que exportes o recuperes una copia.',raw}}
}
export function writeState(storage:Pick<Storage,'setItem'>,state:AppState){storage.setItem(STORAGE_KEY,JSON.stringify(state))}
export function downloadJSON(name:string,content:string){const url=URL.createObjectURL(new Blob([content],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
