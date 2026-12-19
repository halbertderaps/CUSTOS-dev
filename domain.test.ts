import {describe,it,expect} from 'vitest'
import {readFileSync} from 'node:fs'
import {validateBank,listTopics} from '../src/domain/bank'
import {freshState,DEFAULT_CONFIG} from '../src/domain/types'
import {createSession,answer,move,score,eligible,secondsRemaining,swipeDirection} from '../src/domain/quiz'
import {finish,changeGoal,dayKey} from '../src/domain/progress'
import {validateState,readState,STORAGE_KEY} from '../src/data/storage'
const bank=validateBank(JSON.parse(readFileSync('public/data/questions.v1.json','utf8')))
const make=(mode:'study'|'exam'='study',count=5)=>createSession(bank,{...DEFAULT_CONFIG,mode,count},freshState().profile,'test',1000,()=>0)
describe('banco',()=>{
 it('incluye 2336 preguntas de 24 temas sin duplicados',()=>{expect(bank.count).toBe(2336);expect(listTopics(bank)).toHaveLength(24);expect(new Set(bank.questions.map(q=>q.id)).size).toBe(2336)})
 it('rechaza datos incompletos',()=>{expect(()=>validateBank({...bank,count:0})).toThrow();expect(()=>validateBank({...bank,count:2,questions:[bank.questions[0],bank.questions[0]]})).toThrow()})
 it('filtra temas y favoritas',()=>{expect(eligible(bank,{...DEFAULT_CONFIG,topics:[bank.questions[0].topic]},freshState().profile).every(q=>q.topic===bank.questions[0].topic)).toBe(true);expect(eligible(bank,{...DEFAULT_CONFIG,pool:'favorites'},freshState().profile)).toHaveLength(0)})
 it('selecciona 200 distintas',()=>expect(new Set(make('exam',200).questions.map(q=>q.id)).size).toBe(200))
})
describe('motor',()=>{
 for(const mode of ['study','exam'] as const)it(mode+' puntúa 4 aciertos y 1 error',()=>{let s=make(mode);for(let i=0;i<5;i++){s=move(s,i);s=answer(s,i===4?(s.questions[i].correct+1)%s.questions[i].options.length:s.questions[i].correct)}expect(score(s)).toBe(mode==='study'?8:7.6)})
 it('estudio bloquea cambios de respuesta y no salta sin resolver',()=>{let s=make();expect(move(s,1)).toBe(s);s=answer(s,0);expect(answer(s,1)).toBe(s);expect(move(s,1).index).toBe(1)})
 it('examen permite revisar y borrar respuesta',()=>{let s=make('exam');s=answer(s,0);s=answer(s,null);expect(s.answers[0]).toBeNull();expect(move(s,4).index).toBe(4)})
 it('nota no negativa',()=>{let s=make('exam');s=answer(s,(s.questions[0].correct+1)%s.questions[0].options.length);expect(score(s)).toBe(0)})
 it('temporizador absoluto y gestos',()=>{expect(secondsRemaining(10000,9999)).toBe(1);expect(secondsRemaining(10000,10001)).toBe(0);expect(swipeDirection(-90,5,300,390,220)).toBe(1);expect(swipeDirection(-90,120,300,390,220)).toBe(0)})
})
describe('progreso',()=>{
 it('finalización idempotente y pendientes',()=>{let s=make();s=answer(s,s.questions[0].correct);const st=finish({...freshState(),active:s},s);expect(st.profile.history).toHaveLength(1);expect(st.profile.stats[s.questions[1].id].pending).toBe(true);expect(finish(st,s)).toBe(st);expect(validateState(JSON.parse(JSON.stringify(st)))).toEqual(st)})
 it('cambio de objetivo preserva actividad',()=>{const t=dayKey(),s=freshState();s.profile.activity[t]={answered:4,goal:10};expect(changeGoal(s,15).profile.activity[t]).toEqual({answered:4,goal:15})})
 it('protege datos corruptos',()=>{const r=readState({getItem:k=>k===STORAGE_KEY?'invalid':null});expect(r.error).toBeTruthy();expect(r.raw).toBe('invalid');expect(()=>validateState({})).toThrow()})
})
