import {rivals as baseRivals} from '../worlds/rivals.mjs'
import {pilots} from '../worlds/pilots.mjs'
import {near} from '../worlds/near.mjs'
import {perception,perceptionRivals} from '../worlds/perception.mjs'
import {latent} from '../worlds/latent.mjs'
import {interactions,interactionRivals} from '../worlds/interactions.mjs'
import {high,highRivals} from '../worlds/high.mjs'
const rivals={...baseRivals,...perceptionRivals,...interactionRivals,...highRivals}
export const books=[...pilots,...near,...perception,...latent,...interactions,...high]
  .map(w=>({...w,rival:rivals[w.id]})).sort((a,b)=>Number(a.id.slice(1))-Number(b.id.slice(1)))
