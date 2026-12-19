import { EMPTY_STATS, type AppState, type Result, type Session, type Profile } from './types'
import { countAnswers, score, penaltyFor } from './quiz'
export function dayKey(date=new Date()):string {
 return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}
export function finish(state:AppState,s:Session,at=Date.now()):AppState {
 if(state.active?.id!==s.id||state.profile.history.some(r=>r.id===s.id))return state
 const stats={...state.profile.stats},counts=countAnswers(s)
 let xp=0
 s.questions.forEach((q,i)=>{
  const prior=stats[q.id]??EMPTY_STATS,a=s.answers[i],correct=a===q.correct
  stats[q.id]={seen:prior.seen+1,correct:prior.correct+Number(correct),wrong:prior.wrong+Number(a!==null&&!correct),
    blank:prior.blank+Number(a===null),pending:!correct,streak:correct?prior.streak+1:0}
  if(correct)xp+=(q.difficulty==='facil'?1:q.difficulty==='dificil'?3:2)+(prior.pending?2:0)
 })
 const grade=score(s);if(grade>=5)xp+=5;if(counts.correct===counts.count)xp+=10
 const result:Result={id:s.id,date:at,mode:s.config.mode,...counts,score:grade,penalty:penaltyFor(s.config.mode,s.config.penalty),xp,session:s}
 const key=dayKey(new Date(at)),prior=state.profile.activity[key]
 const activity={...state.profile.activity,[key]:{answered:(prior?.answered??0)+counts.correct+counts.wrong,goal:prior?.goal??state.settings.goal}}
 // Keep the 100 most recent result summaries, and detailed review only for the latest five.
 const history=[result,...state.profile.history].slice(0,100).map((r,i)=>i<5?r:{...r,session:undefined})
 return {...state,active:null,profile:{...state.profile,stats,history,activity,xp:state.profile.xp+xp}}
}
export function changeGoal(state:AppState,goal:number,now=new Date()):AppState {
 if(!Number.isInteger(goal)||goal<1||goal>500)return state
 const key=dayKey(now),prior=state.profile.activity[key]
 return {...state,settings:{...state.settings,goal},profile:{...state.profile,activity:{...state.profile.activity,[key]:{answered:prior?.answered??0,goal}}}}
}
export function toggleFavorite(p:Profile,id:string):Profile {
 return {...p,favorites:p.favorites.includes(id)?p.favorites.filter(x=>x!==id):[...p.favorites,id]}
}
export const RANKS=[['Alumno de la Academia',0],['Policía en prácticas',150],['Policía',400],['Oficial',900],['Subinspector',1800],['Inspector',3000],['Comisario',4800],['Comisario Principal',7000],['Comisario General',10000]] as const
export function rank(xp:number){let index=0;for(let i=0;i<RANKS.length;i++)if(xp>=RANKS[i][1])index=i;return {current:RANKS[index],next:RANKS[index+1],index}}
