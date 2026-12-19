import { DIFFICULTIES, DEFAULT_CONFIG, EMPTY_STATS, type Bank, type Config, type Profile, type Session, type Question, type Mode } from './types'
export const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n))
export const penaltyFor=(mode:Mode,penalty:number)=>mode==='exam'?clamp(penalty,0,1):0
export function normalizeConfig(c:Config):Config {
 return {...c,count:Math.round(clamp(Number.isFinite(c.count)?c.count:20,1,200)),penalty:clamp(Number.isFinite(c.penalty)?c.penalty:.2,0,1),
 minutes:Math.round(clamp(Number.isFinite(c.minutes)?c.minutes:0,0,300))}
}
export function isConfig(c:unknown):c is Config {
 if(!c||typeof c!=='object')return false
 const p=c as Config
 return ['study','exam'].includes(p.mode)&&['all','pending','unseen','favorites'].includes(p.pool)&&
 Number.isInteger(p.count)&&p.count>=1&&p.count<=200&&Number.isFinite(p.penalty)&&p.penalty>=0&&p.penalty<=1&&
 Number.isInteger(p.minutes)&&p.minutes>=0&&p.minutes<=300&&Array.isArray(p.topics)&&p.topics.every(t=>typeof t==='string')&&
 Array.isArray(p.difficulties)&&p.difficulties.every(d=>DIFFICULTIES.includes(d))&&typeof p.priority==='boolean'
}
export function eligible(bank:Bank,c:Config,p:Profile):Question[] {
 const topics=new Set(c.topics), favorites=new Set(p.favorites)
 return bank.questions.filter(q=>{
  const st=p.stats[q.id]??EMPTY_STATS
  return (!topics.size||topics.has(q.topic))&&c.difficulties.includes(q.difficulty)&&
   (c.pool==='all'||(c.pool==='pending'&&st.pending)||(c.pool==='unseen'&&!st.seen)||(c.pool==='favorites'&&favorites.has(q.id)))
 })
}
export function selectQuestions(pool:Question[], config:Config, profile:Profile, random=Math.random):Question[] {
 const a=pool.map(q=>({q,weight:!config.priority||config.mode==='exam'?1:profile.stats[q.id]?.pending?5:!profile.stats[q.id]?.seen?3:Math.max(.5,3-(profile.stats[q.id]?.streak??0))}))
 const out:Question[]=[]
 while(a.length&&out.length<config.count){
  let r=random()*a.reduce((total,x)=>total+x.weight,0), i=0
  for(;i<a.length-1;i++){r-=a[i].weight;if(r<0)break}
  out.push(a.splice(i,1)[0].q)
 }
 return out
}
export function createSession(bank:Bank,config:Config,profile:Profile,id:string,now=Date.now(),random=Math.random):Session {
 const c=normalizeConfig(config),questions=selectQuestions(eligible(bank,c,profile),c,profile,random)
 if(!questions.length)throw new Error('No hay preguntas con estos filtros.')
 return {id,bankVersion:bank.bankVersion,config:{...c,penalty:penaltyFor(c.mode,c.penalty)},questions,answers:questions.map(()=>null),
 resolved:questions.map(()=>false),marks:questions.map(()=>false),index:0,startedAt:now,deadline:c.mode==='exam'&&c.minutes?now+c.minutes*60000:null}
}
export function answer(s:Session,choice:number|null):Session {
 const i=s.index
 if(choice!==null&&(!Number.isInteger(choice)||choice<0||choice>=s.questions[i].options.length))return s
 if(s.config.mode==='study'&&s.resolved[i])return s
 const answers=[...s.answers],resolved=[...s.resolved]
 answers[i]=choice;resolved[i]=true
 return {...s,answers,resolved}
}
export function move(s:Session,target:number):Session {
 if(!Number.isInteger(target)||target<0||target>=s.questions.length)return s
 if(s.config.mode==='study'&&target>s.index&&!s.resolved[s.index])return s
 return {...s,index:target}
}
export function countAnswers(s:Session){
 let correct=0,wrong=0,blank=0
 s.questions.forEach((q,i)=>{const a=s.answers[i];if(a===null)blank++;else if(a===q.correct)correct++;else wrong++})
 return {correct,wrong,blank,count:s.questions.length}
}
export function score(s:Session):number {
 const c=countAnswers(s)
 return Math.round(1000*Math.max(0,c.correct-c.wrong*penaltyFor(s.config.mode,s.config.penalty))/c.count)/100
}
export function secondsRemaining(deadline:number|null,now=Date.now()):number|null {
 return deadline===null?null:Math.max(0,Math.ceil((deadline-now)/1000))
}
export function swipeDirection(dx:number,dy:number,elapsed:number,width:number,startX:number):number {
 if(elapsed>1100||startX<24||startX>width-24||Math.abs(dx)<Math.min(88,Math.max(52,width*.16))||Math.abs(dx)<Math.abs(dy)*1.5)return 0
 return dx<0?1:-1
}
export function defaultConfig():Config{return structuredClone(DEFAULT_CONFIG)}
