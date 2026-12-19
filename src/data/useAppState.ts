import {useCallback,useEffect,useRef,useState} from 'react'
import type {AppState} from '../domain/types'
import {readState,writeState,STORAGE_KEY,validateState} from './storage'
export function useAppState(){
 const [initial]=useState(()=>readState({getItem:key=>window.localStorage.getItem(key)}))
 const [state,setState]=useState(initial.state),ref=useRef(initial.state)
 const [error,setError]=useState(initial.error),[blocked,setBlocked]=useState(!!initial.error),blockRef=useRef(!!initial.error)
 const update=useCallback((fn:(current:AppState)=>AppState)=>{
  if(blockRef.current)return
  const next=fn(ref.current);if(next===ref.current)return
  ref.current=next;setState(next)
  try{writeState(window.localStorage,next);setError(null)}catch{setError('No se ha podido guardar en este dispositivo. Exporta una copia antes de cerrar.')}
 },[])
 const restore=useCallback((raw:unknown)=>{
  const next=validateState(raw)
  // Only release the corruption guard after the replacement is stored successfully.
  writeState(window.localStorage,next);blockRef.current=false;setBlocked(false);setError(null);ref.current=next;setState(next)
 },[])
 useEffect(()=>{
  const onStorage=(e:StorageEvent)=>{if(e.key!==STORAGE_KEY&&e.key!==null)return;blockRef.current=true;setBlocked(true);setError('El progreso ha cambiado en otra pestaña. Exporta esta sesión si lo necesitas y recarga para evitar sobrescribirla.')}
  window.addEventListener('storage',onStorage);return ()=>window.removeEventListener('storage',onStorage)
 },[])
 return {state,update,restore,error,blocked,original:initial.raw}
}
