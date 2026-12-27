import {archive} from '../worlds/archive.mjs'
import {retiredHigh} from '../worlds/archive-high.mjs'
import {retiredPerception} from '../worlds/archive-perception.mjs'
import {reserved} from './reserved.mjs'
export const retired=[...archive,...retiredHigh,...retiredPerception]
export const register=[...reserved,...retired]
