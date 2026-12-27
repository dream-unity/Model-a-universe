import {design} from './select.mjs'
export function prepare(spec){
  const plan=design(spec)
  return {...spec,...plan}
}
