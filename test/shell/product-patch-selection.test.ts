import { loadOverlayPatches } from '@deepseek-ai/dsh-app-boot'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { parse } from 'yaml'
import {
  buildDesktopProductPatch,
  DESKTOP_SAFE_PRODUCT_PATCH,
  writeDesktopProductPatch
} from '../../src/main/shell/product-patch'

const declared = {
  dshDesktopHostPlugins: ['dsh-desktop-enterprise', '@example/desktop-plugin', 'dsh-desktop-enterprise']
}

interface OverlayInsertEntry {
  insert?: Array<{ id?: string, name?: string, config?: Record<string, unknown> }>
}

function insertRows(entries: unknown[]): Array<{ id?: string, name?: string, config?: Record<string, unknown> }> {
  const entry = entries.find((item): item is OverlayInsertEntry =>
    typeof item === 'object' && item !== null && Array.isArray((item as OverlayInsertEntry).insert)
  )
  return entry?.insert ?? []
}

describe('explicit Desktop product plugin selection', () => {
  it('disables URL token authentication in normal and Safe Mode composition', () => {
    for (const source of [buildDesktopProductPatch({}), DESKTOP_SAFE_PRODUCT_PATCH]) {
      expect(parse(source)).toContainEqual({ id: 'authentication-token', disabled: true })
    }
  })

  it.each([
    undefined,
    null,
    {},
    [],
    { dependencies: { 'dsh-desktop-enterprise': '*' } }
  ])('does not activate enterprise from incidental dependencies: %j', metadata => {
    const parsed = parse(buildDesktopProductPatch(metadata), { logLevel: 'silent' }) as unknown[]
    expect(insertRows(parsed).some(row => row.name === 'dsh-desktop-enterprise')).toBe(false)
  })

  it('mounts each declared host plugin once and produces valid YAML for scoped packages', async () => {
    const home = await mkdtemp(join(tmpdir(), 'desktop-product-selection-'))
    try {
      const file = await writeDesktopProductPatch(home, 'desktop', {
        dshDesktopHostPlugins: [...declared.dshDesktopHostPlugins, '@valid/scoped-plugin~1.0']
      })
      const entries = loadOverlayPatches('test', file)
      const rows = insertRows(entries)
      expect(rows.filter(row => row.name === 'dsh-desktop-enterprise')).toEqual([
        { id: 'dsh-desktop-enterprise', name: 'dsh-desktop-enterprise' }
      ])
      expect(rows.filter(row => row.name === '@example/desktop-plugin')).toEqual([
        { id: '@example/desktop-plugin', name: '@example/desktop-plugin' }
      ])
      expect(rows.filter(row => row.name === '@valid/scoped-plugin~1.0')).toEqual([
        { id: '@valid/scoped-plugin~1.0', name: '@valid/scoped-plugin~1.0' }
      ])
      // The Desktop-owned rows moved to dsh-desktop-bundle under app-boot 0.3:
      // a plugin package resolves only through the bundle that inserts it.
      expect(rows.some(row => row.id === 'dsh-desktop-workbenches')).toBe(false)
      expect(rows.some(row => row.id === 'dsh-ppt-composer')).toBe(false)
    } finally {
      await rm(home, { recursive: true, force: true })
    }
  })

  it.each([
    'dsh-desktop-enterprise',
    123,
    [123],
    [null],
    [{}],
    ['../escape'],
    ['UPPER'],
    ['@bad/name\n- id: evil']
  ])('fails closed on malformed dshDesktopHostPlugins declaration %j', async invalid => {
    const home = await mkdtemp(join(tmpdir(), 'desktop-product-selection-'))
    try {
      const metadata = { dshDesktopHostPlugins: invalid }
      expect(() => buildDesktopProductPatch(metadata)).toThrow('bare package names')
      await expect(writeDesktopProductPatch(home, 'desktop', metadata)).rejects.toThrow('bare package names')
      const safe = await writeDesktopProductPatch(home, 'safe', metadata)
      expect(insertRows(loadOverlayPatches('test', safe))).toEqual([])
    } finally {
      await rm(home, { recursive: true, force: true })
    }
  })

  it('writes the declared normal profile, keeps Safe Mode independent, and supports HMR disable', async () => {
    const home = await mkdtemp(join(tmpdir(), 'desktop-product-selection-'))
    try {
      expect(DESKTOP_SAFE_PRODUCT_PATCH.endsWith('\n')).toBe(true)
      // Safe Mode keeps the brand client UI from the bundle and switches the four normal rows off.
      expect(insertRows(parse(DESKTOP_SAFE_PRODUCT_PATCH) as unknown[])).toEqual([])
      for (const id of ['dsh-desktop-workbenches', 'dsh-desktop-market-installer', 'dsh-desktop-office', 'dsh-ppt-composer']) {
        expect(parse(DESKTOP_SAFE_PRODUCT_PATCH)).toContainEqual({ id, disabled: true })
      }
      const normal = await writeDesktopProductPatch(home, 'desktop', declared, { skipBlockingHmr: true })
      const normalEntries = loadOverlayPatches('test', normal)
      expect(insertRows(normalEntries).some(row => row.name === 'dsh-desktop-enterprise')).toBe(true)
      expect(normalEntries.find(entry => (entry as { id?: string }).id === 'hmr')).toEqual({
        id: 'hmr',
        disabled: true
      })

      const safe = await writeDesktopProductPatch(home, 'safe', declared)
      const safeEntries = loadOverlayPatches('test', safe)
      expect(insertRows(safeEntries)).toEqual([])
    } finally {
      await rm(home, { recursive: true, force: true })
    }
  })
})
