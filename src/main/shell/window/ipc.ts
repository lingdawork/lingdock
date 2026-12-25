import type { IpcMainInvokeEvent } from 'electron'

/** IPC channel names private to the desktop bundle. Product handlers arrive with their modules. */
export const DESKTOP_IPC = {
  fileSave: 'lingdock:file-save',
  clipboardImageRead: 'lingdock:clipboard-image-read',
  shortcutsInput: 'lingdock:shortcuts-input',
  shortcutsCloseWindow: 'lingdock:shortcuts-close-window',
  shortcutsGet: 'lingdock:shortcuts-get',
  shortcutsEdit: 'lingdock:shortcuts-edit',
  shortcutsChanged: 'lingdock:shortcuts-changed',
  shortcutsRecording: 'lingdock:shortcuts-recording',
  boot: 'lingdock:boot',
  enterWorkspace: 'lingdock:enter-workspace',
  onboardingActive: 'lingdock:onboarding-active',
  onboardingApiKey: 'lingdock:onboarding-api-key',
  bootFailed: 'lingdock:boot-failed',
  restartHarness: 'lingdock:restart-harness',
  webImportAction: 'lingdock:web-import-action',
  safeModeFrame: 'lingdock:safe-mode-frame',
  safeModeAction: 'lingdock:safe-mode-action',
  mobileOpen: 'lingdock:mobile-open',
  mobileStatus: 'lingdock:mobile-status',
  mobileStatusChanged: 'lingdock:mobile-status-changed',
  repairOpen: 'lingdock:repair-open',
  repairDraftGet: 'lingdock:repair-draft-get',
  repairDraftAck: 'lingdock:repair-draft-ack',
  browserAcquire: 'lingdock:browser-acquire',
  browserRelease: 'lingdock:browser-release',
  browserOpenRequested: 'lingdock:browser-open-requested',
  directoryPick: 'lingdock:directory-pick',
  fileDragPrepare: 'lingdock:file-drag-prepare',
  fileDragCancel: 'lingdock:file-drag-cancel',
  fileDragStart: 'lingdock:file-drag-start',
  fileDragRelease: 'lingdock:file-drag-release',
  deviceInfo: 'lingdock:device-info',
  localeBootstrap: 'lingdock:locale-bootstrap',
  localeChanged: 'lingdock:locale-changed',
  updatesStatus: 'lingdock:updates-status',
  updatesOpen: 'lingdock:updates-open',
  updatesPresentation: 'lingdock:updates-presentation',
  nativeThemeSet: 'lingdock:native-theme-set',
  windowFullscreen: 'lingdock:window-fullscreen',
  windowsAppearance: 'lingdock:windows-appearance',
  windowsMenu: 'lingdock:windows-menu'
} as const

/** Platform bridge channels. They live here until `platform-ipc.ts` is ported. */
export const PLATFORM_IPC = {
  bootstrap: 'dsh-platform:bootstrap',
  localeChanged: 'dsh-platform:locale-changed',
  open: 'dsh-platform:open',
  bounds: 'dsh-platform:bounds',
  close: 'dsh-platform:close'
} as const

export type PlatformLocale = 'en_US' | 'zh_CN'

/** Scheme of desktop-owned application documents. */
export const SCHEME = 'dsh-app'

/** Reject IPC whose frame is not one of the desktop document hosts. */
export function assertDesktopSender(event: IpcMainInvokeEvent, hostnames: readonly string[]): void {
  const senderFrame = event.senderFrame
  if (senderFrame === null) throw new Error('dsh desktop: rejected IPC without a sender frame')
  const url = new URL(senderFrame.url)
  if (url.protocol !== `${SCHEME}:` || !hostnames.includes(url.hostname)) {
    throw new Error('dsh desktop: rejected IPC from an unowned renderer')
  }
}
