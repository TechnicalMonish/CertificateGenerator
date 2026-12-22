import { randomBytes, scryptSync } from 'node:crypto'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createInterface } from 'node:readline'

function ask(question, { hidden = false } = {}) {
  return new Promise((resolveAnswer) => {
    const readline = createInterface({ input: process.stdin, output: process.stdout, terminal: true })
    if (hidden) {
      readline._writeToOutput = (text) => {
        if (text.startsWith(question)) process.stdout.write(question)
      }
    }
    readline.question(question, (answer) => {
      readline.close()
      if (hidden) process.stdout.write('\n')
      resolveAnswer(answer)
    })
  })
}

const username = (await ask('Admin name: ')).trim()
if (username.length < 3 || username.length > 60) {
  console.error('Use an admin name between 3 and 60 characters.')
  process.exit(1)
}

const password = await ask('Admin password (at least 14 characters): ', { hidden: true })
const confirmation = await ask('Repeat password: ', { hidden: true })
if (password.length < 14) {
  console.error('Use a password with at least 14 characters.')
  process.exit(1)
}
if (password !== confirmation) {
  console.error('The passwords do not match.')
  process.exit(1)
}

const salt = randomBytes(16)
const hash = scryptSync(password, salt, 64)
const passwordHash = `scrypt.${salt.toString('base64url')}.${hash.toString('base64url')}`
const sessionSecret = randomBytes(48).toString('base64url')

const directory = resolve('.certforge')
mkdirSync(directory, { recursive: true })
const file = resolve(directory, 'admin.env')
writeFileSync(file, [
  `CERTFORGE_ADMIN_USERNAME=${username}`,
  `CERTFORGE_ADMIN_PASSWORD_HASH=${passwordHash}`,
  `CERTFORGE_SESSION_SECRET=${sessionSecret}`,
  '',
].join('\n'), { mode: 0o600 })

console.log(`\nAdmin credentials written to ${file}`)
console.log('The password itself was not saved. Upload the file to your deployment, then delete it:\n')
console.log(`  aws amplifygen3 var upload '${file}' --secrets CERTFORGE_ADMIN_PASSWORD_HASH,CERTFORGE_SESSION_SECRET -e preview`)
console.log(`  rm '${file}'`)
