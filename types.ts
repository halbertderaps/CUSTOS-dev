export type Mode = 'study' | 'exam'
export type Difficulty = 'facil' | 'media' | 'dificil'
export type Pool = 'all' | 'pending' | 'unseen' | 'favorites'
export type Theme = 'system' | 'light' | 'dark'
export interface Question {
  id: string; revision: number; topic: string; stem: string; options: string[]; correct: number
  difficulty: Difficulty; explanation: string; reviewStatus: 'legacy-unverified' | 'verified'
  reference: string | null; reviewedAt: string | null; tracks: string[]
}
export interface Bank { schemaVersion: 1; bankVersion: string; count: number; questions: Question[] }
export interface Config {
  mode: Mode; count: number; pool: Pool; topics: string[]; difficulties: Difficulty[]
  penalty: number; minutes: number; priority: boolean
}
export interface Settings { goal: number; theme: Theme; font: 'normal'|'large'; gestures: boolean; config: Config }
export interface QuestionStats { seen: number; correct: number; wrong: number; blank: number; pending: boolean; streak: number }
export interface Session {
  id: string; bankVersion: string; config: Config; questions: Question[]; answers: (number|null)[]
  resolved: boolean[]; marks: boolean[]; index: number; startedAt: number; deadline: number|null
}
export interface Result {
  id: string; date: number; mode: Mode|'unknown'; count: number; correct: number; wrong: number; blank: number
  score: number; penalty: number|null; xp: number; session?: Session
}
export interface Activity { answered: number; goal: number }
export interface Profile {
  stats: Record<string, QuestionStats>; favorites: string[]; history: Result[]; activity: Record<string, Activity>; xp: number
}
export interface AppState { schemaVersion: 1; settings: Settings; profile: Profile; active: Session|null }
export const DIFFICULTIES: Difficulty[] = ['facil','media','dificil']
export const DEFAULT_CONFIG: Config = {mode:'study',count:20,pool:'all',topics:[],difficulties:[...DIFFICULTIES],penalty:0.2,minutes:0,priority:true}
export const DEFAULT_SETTINGS: Settings = {goal:10,theme:'system',font:'normal',gestures:true,config:DEFAULT_CONFIG}
export const EMPTY_STATS: QuestionStats = {seen:0,correct:0,wrong:0,blank:0,pending:false,streak:0}
export function freshState():AppState {
 return {schemaVersion:1,settings:structuredClone(DEFAULT_SETTINGS),profile:{stats:{},favorites:[],history:[],activity:{},xp:0},active:null}
}
