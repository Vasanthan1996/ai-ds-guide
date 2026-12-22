import { zipSync, strToU8 } from 'fflate'
export function pack(files) {
  return zipSync(Object.fromEntries(Object.entries(files).map(([name, value]) => [name, strToU8(value)])), {
    level: 6,
  })
}
