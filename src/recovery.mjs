// A refresh can destroy an IndexedDB request before its transaction even opens.
// Keep the most recent unacknowledged edit for this tab. The final submission
// has a separate durable ticket so that closing the tab cannot turn it into a
// rehearsal. Recovery is allowed only for the same trial and storage revision.
// Verdict and progress still have exactly one authority, the IDB write lock.
const prefix='mau.pending.v1.'
const localKey=prefix+'draft'
const sameSession=(state,t)=>t.profile===state.profile&&t.session===state.session&&t.trial===state.trial?.id&&
  t.version===state.trial?.version&&t.world===state.trial?.worldId
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)
export function createJournal(){
  const writer=id()
  let serial=0
  function before(state,command) {
    if(!['save','submit','review'].includes(command.type))return ()=>{}
    try{
      const final=command.type==='submit'
      const storage=final?localStorage:sessionStorage
      const key=final?prefix+writer:localKey
      const ticket={profile:state.profile,revision:state.revision,session:state.session,trial:state.trial?.id,world:state.trial?.worldId,
        version:state.trial?.version,writer,serial:++serial,at:Date.now(),command}
      if(command.draft)command.draft.lastEdit={writer,serial}
      storage.setItem(key,JSON.stringify(ticket))
      return ()=>{
        try{
          const current=JSON.parse(storage.getItem(key))
          if(current?.writer===writer&&current.serial===ticket.serial)storage.removeItem(key)
        }catch{}
      }
    }catch{
      // Some privacy modes only support IndexedDB. The primary transaction
      // remains valid, and submission feedback always waits for its commit.
      return ()=>{}
    }
  }
  async function recover(store,state){
    const stored=[]
    try{for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i)
      if(key?.startsWith(prefix)&&key!==localKey)stored.push([localStorage,key])
    }}catch{}
    try{stored.push([sessionStorage,localKey])}catch{}
    const tickets=[]
    for(const [storage,key] of stored)try{
      const ticket=JSON.parse(storage.getItem(key))
      if(ticket&&ticket.profile===state.profile&&
          (storage===localStorage?ticket.command.type==='submit':['review','save'].includes(ticket.command.type))){
        tickets.push({storage,key,ticket})
      }
    }catch{}
    tickets.sort((a,b)=>Number(b.ticket.command.type==='submit')-Number(a.ticket.command.type==='submit')||a.ticket.at-b.ticket.at)
    for(const {storage,key,ticket:t} of tickets){
      const entry=t.command.type==='review'?state.history.find(e=>e.id===t.command.id):state.trial
      const last=entry?.draft?.lastEdit
      const serial=last?.writer===t.writer?last.serial:0
      const intervening=serial>0&&serial<t.serial&&state.revision===t.revision+t.serial-serial-1
      const fromWriter=serial>0&&serial<t.serial&&state.revision>t.revision&&state.revision-t.revision<=t.serial-1
      const valid=entry&&sameSession(state,t)&&(state.revision===t.revision||intervening||fromWriter)&&
        (t.command.type!=='submit'||!entry.verdict&&!entry.practice)
      if(valid){
        try{state=await store.dispatch(state,t.command)}
        catch(error){if(error.code==='STALE')state=error.state;else throw error}
      }
      try{
        const now=JSON.parse(storage.getItem(key))
        if(now?.writer===t.writer&&now.serial===t.serial)storage.removeItem(key)
      }catch{}
    }
    return state
  }
  return {before,recover}
}
