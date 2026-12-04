// Scratch probe (never wired): which file asks the take for a name it does not carry when sequence 5 table layer loads.
import('../s05/table').catch((e) => console.log(String((e as Error).stack).split('\n').filter((l) => l.includes('/src/')).slice(0, 6).join('\n')))
export {}
