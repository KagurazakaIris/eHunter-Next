const PREFIX = '[eHunter]'

export function log(...args: any[]) {
  console.log(PREFIX, ...args)
}

export function warn(...args: any[]) {
  console.warn(PREFIX, ...args)
}

export function error(...args: any[]) {
  console.error(PREFIX, ...args)
}
