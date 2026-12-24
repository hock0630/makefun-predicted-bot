import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

const source = join(import.meta.dirname, 'PREDICTED.json')
if (!existsSync(source)) {
  console.error('Missing PREDICTED.json at the repository root. Supply the signed bind receipt.')
  process.exit(1)
}

function publish(directory: string) {
  mkdirSync(directory, { recursive: true })
  copyFileSync(source, join(directory, 'PREDICTED.json'))
}

try {
  publish('/output')
} catch (error) {
  if (!['ENOENT', 'EACCES', 'EPERM', 'EROFS', 'ENOTDIR', 'EEXIST'].includes((error as NodeJS.ErrnoException).code ?? '')) throw error
  publish(join(import.meta.dirname, 'output'))
}
