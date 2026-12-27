// Author shorthand is deliberately absent from the play build. The output is the
// same set of named rows that a player can construct with the editor.
import {addRow, blank, constants, inputs, operators} from '../src/model.mjs'
export function build(main,guard='',label='Trial'){
  const p=blank(),memo=new Map()
  function read(s){
    const a=s.match(/\(|\)|[^()\s]+/g)||[]
    function parse(){
      const tok=a.shift()
      if(tok!=='('){
        if(![...inputs,...constants].includes(tok))throw Error('Bad atom '+tok+' of '+s)
        return tok
      }
      const op=a.shift()
      if(!Object.hasOwn(operators,op))throw Error('Unknown operator '+op)
      const x=parse(),y=operators[op][1]===2?parse():''
      if(a.shift()!==')')throw Error('Bad arity or brackets in '+s)
      const key=JSON.stringify([op,x,y])
      if(!memo.has(key))memo.set(key,addRow(p,label+' '+(p.rows.length+1),op,x,y))
      return memo.get(key)
    }
    const out=parse()
    if(a.length)throw Error('Extra tokens in '+s)
    return out
  }
  p.out=read(main)
  if(guard)p.guard=read(guard)
  return p
}
