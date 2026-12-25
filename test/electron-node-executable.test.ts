import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'
import { electronNodeExecutable } from '../src/main/shell/backend/electron-node-executable'

describe('electronNodeExecutable', () => {
  it('uses the app Helper on macOS', () => {
    expect(electronNodeExecutable('/Applications/LingDock.app/Contents/MacOS/LingDock', 'darwin'))
      .toBe('/Applications/LingDock.app/Contents/Frameworks/LingDock Helper.app/Contents/MacOS/LingDock Helper')
  })

  it('uses the main executable elsewhere', () => {
    expect(electronNodeExecutable('C:\\LingDock\\LingDock.exe', 'win32')).toBe('C:\\LingDock\\LingDock.exe')
    expect(electronNodeExecutable('/opt/dsh/lingdock', 'linux')).toBe('/opt/dsh/lingdock')
  })

  it('resolves an existing binary for the Electron build in use', () => {
    const electron = createRequire(import.meta.url)('electron') as string
    expect(existsSync(electronNodeExecutable(electron))).toBe(true)
  })
})
