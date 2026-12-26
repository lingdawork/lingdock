import { join } from 'node:path'

/** Explicit installation metadata; unrelated package names and branding are not identity inputs. */
export interface DesktopIdentityMetadata {
  productName: string
  userDataDirectory: string
  developmentUserDataDirectory: string
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function directory(value: unknown, field: string): string {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/.test(value) || value.endsWith('.') || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(value)) {
    throw new Error(field + ' must be a portable single directory name.')
  }
  return value
}

export function resolveDesktopIdentity(metadata: unknown, isPackaged: boolean, appData: string, env: NodeJS.ProcessEnv = process.env): {
  name: string
  userData: string
} {
  const source = record(metadata) ? metadata : {}
  const configured = source.lingdockIdentity
  let identity: DesktopIdentityMetadata = {
    productName: 'LingDock', userDataDirectory: 'lingdock', developmentUserDataDirectory: 'lingdock-dev'
  }
  if (configured !== undefined) {
    if (!record(configured)) throw new Error('lingdockIdentity must be an object.')
    const productName = configured.productName
    if (typeof productName !== 'string' || !productName.trim() || productName !== productName.trim() || productName.length > 128 || /[\x00-\x1f\x7f/\\]/.test(productName)) {
      throw new Error('lingdockIdentity.productName must be a non-empty display name without control characters or path separators.')
    }
    identity = {
      productName,
      userDataDirectory: directory(configured.userDataDirectory, 'lingdockIdentity.userDataDirectory'),
      developmentUserDataDirectory: directory(configured.developmentUserDataDirectory, 'lingdockIdentity.developmentUserDataDirectory')
    }
  }
  const development = !isPackaged || source.lingdockChannel === 'development'
  const devDirectory = development && env.DSH_DEV_PROFILE
    ? directory(env.DSH_DEV_PROFILE, 'DSH_DEV_PROFILE')
    : identity.developmentUserDataDirectory
  if (identity.userDataDirectory.toLowerCase() === identity.developmentUserDataDirectory.toLowerCase() || (development && devDirectory.toLowerCase() === identity.userDataDirectory.toLowerCase())) {
    throw new Error('Development userData must be separate from production userData.')
  }
  return {
    name: development ? identity.productName + ' Dev' : identity.productName,
    userData: join(appData, development ? devDirectory : identity.userDataDirectory)
  }
}
