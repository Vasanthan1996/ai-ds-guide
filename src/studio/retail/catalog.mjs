import excel from './excel.mjs'
import bi from './bi.mjs'
import { makeRetail } from './unit.mjs'

export const retail = [...excel, ...bi].map(makeRetail)
