import { DIFFICULTIES, type Bank, type Question } from './types'
export function isQuestion(x: unknown): x is Question {
 if (!x || typeof x !== 'object') return false
 const q=x as Question
 return typeof q.id==='string' && /^q[a-z0-9]+$/i.test(q.id) && Number.isInteger(q.revision) && q.revision>=1 &&
  typeof q.topic==='string' && !!q.topic.trim() && typeof q.stem==='string' && !!q.stem.trim() &&
  Array.isArray(q.options) && q.options.length>=2 && q.options.length<=6 && q.options.every(o=>typeof o==='string'&&!!o.trim()) &&
  Number.isInteger(q.correct) && q.correct>=0 && q.correct<q.options.length && DIFFICULTIES.includes(q.difficulty) &&
  typeof q.explanation==='string' && ['legacy-unverified','verified'].includes(q.reviewStatus) &&
  (q.reference===null||typeof q.reference==='string') && (q.reviewedAt===null||typeof q.reviewedAt==='string') &&
  Array.isArray(q.tracks)&&q.tracks.every(t=>typeof t==='string')
}
export function validateBank(raw:unknown):Bank {
 const bank=raw as Bank
 if(!bank||bank.schemaVersion!==1||typeof bank.bankVersion!=='string'||!Array.isArray(bank.questions)||!bank.questions.length||
    bank.count!==bank.questions.length||!bank.questions.every(isQuestion)||new Set(bank.questions.map(q=>q.id)).size!==bank.count)
   throw new Error('El banco está vacío, incompleto o tiene preguntas inválidas.')
 return bank
}
export function listTopics(bank:Bank):string[] {
 return [...new Set(bank.questions.map(q=>q.topic))].sort((a,b)=>a.localeCompare(b,'es',{numeric:true}))
}
