import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Scalar, stringify } from 'yaml'
import { parseDeclaredHostPlugins } from '../../shared/host-plugin-name'

/** Product metadata is authoritative; never discover a product through a parent checkout. */

interface DesktopInsertRow {
  id: string
  name: string
  config?: Record<string, unknown>
}

type DesktopPatchEntry =
  | { id: string, disabled: true }
  | { id: string, config: Record<string, unknown> }
  | { insert: readonly DesktopInsertRow[] }

function jsExpr(expression: string): Scalar<string> {
  const node = new Scalar(expression)
  node.tag = '!!js'
  return node
}

function declaredHostPluginRows(metadata: unknown): DesktopInsertRow[] {
  return (parseDeclaredHostPlugins(metadata) ?? []).map(name => ({ id: name, name }))
}

/**
 * Desktop profile overlay. Analytics and the official account page stay off.
 * The official sidebar brand is replaced by the product client UI.
 * The normal profile also mounts workbenches, the plugin market installer,
 * Office, and PPT. Safe Mode keeps the account and brand overlay only.
 */
const DESKTOP_PRODUCT_PATCH_BASE_ENTRIES: readonly DesktopPatchEntry[] = [
  // Desktop authenticates only through the credential handed to its owned Host.
  { id: 'authentication-token', disabled: true },
  { id: 'desktop-product-telemetry', disabled: true },
  { id: 'product-analytics', disabled: true },
  { id: 'ui-settings-account', disabled: true },
  { id: 'ui-account-notifications', disabled: true },
  { id: 'ui-brand-official', disabled: true },
  { id: 'deepseek-account', config: { desktopPlatform: null } },
  // 0.3 ships a DeepSeek chat-import surface; Desktop keeps its own data directory.
  { id: 'deepseek-chat-import', disabled: true },
  // 0.3 folds Computer Use into the web-app bundle (cua.patch.yml). The Desktop
  // product boundary keeps Computer Use switched off in normal and Safe Mode.
  { id: 'ui-cua', disabled: true },
  { id: 'cua-runtime', disabled: true }
]

// The Desktop-owned plugin rows (client UI, workbenches, market installer,
// Office, PPT) are inserted by `dsh-desktop-bundle` (packages/dsh-desktop-bundle):
// app-boot 0.3 only resolves a plugin package through the bundle that inserts
// it. Safe Mode still selects that bundle and switches the four normal-mode
// rows off here; the brand client UI stays on.
const SAFE_MODE_DISABLED_ROWS: readonly DesktopPatchEntry[] = [
  { id: 'dsh-desktop-workbenches', disabled: true },
  { id: 'dsh-desktop-market-installer', disabled: true },
  { id: 'dsh-desktop-office', disabled: true },
  { id: 'dsh-ppt-composer', disabled: true }
]

// Windows development only. The packaged overlay never includes this row.
// @deepseek-ai/dsh-hmr waits forever for a watcher ready event on Windows.
const WINDOWS_DEV_HMR_DISABLE_ENTRY: DesktopPatchEntry = {
  id: 'hmr',
  disabled: true
}

function desktopPatchEntries(
  mode: DesktopProductPatchMode,
  metadata?: unknown,
  options?: { skipBlockingHmr?: boolean }
): DesktopPatchEntry[] {
  // Application metadata may still declare extra host plugins; they keep the
  // old overlay-insert path. Malformed declarations fail closed in normal mode;
  // Safe Mode ignores declared plugins entirely and never reads the list.
  const declared = mode === 'desktop' ? declaredHostPluginRows(metadata) : []
  return [
    ...DESKTOP_PRODUCT_PATCH_BASE_ENTRIES,
    ...(mode === 'safe' ? SAFE_MODE_DISABLED_ROWS : []),
    ...(declared.length > 0 ? [{ insert: declared }] : []),
    ...(options?.skipBlockingHmr === true ? [WINDOWS_DEV_HMR_DISABLE_ENTRY] : [])
  ]
}

export const DESKTOP_SAFE_PRODUCT_PATCH = stringify(desktopPatchEntries('safe'), { lineWidth: 0 })

export function buildDesktopProductPatch(metadata?: unknown): string {
  return stringify(desktopPatchEntries('desktop', metadata), { lineWidth: 0 })
}

export const DESKTOP_PRODUCT_PATCH = buildDesktopProductPatch()

export type DesktopProductPatchMode = 'desktop' | 'safe'

export async function writeDesktopProductPatch(
  dshHome: string,
  mode: DesktopProductPatchMode = 'desktop',
  metadata?: unknown,
  options?: { skipBlockingHmr?: boolean }
): Promise<string> {
  await mkdir(dshHome, { recursive: true })
  const path = join(dshHome, 'desktop-product.patch.yml')
  const text = stringify(desktopPatchEntries(mode, metadata, options), { lineWidth: 0 })
  await writeFile(path, text)
  return path
}
