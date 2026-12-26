import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { resolveDesktopIdentity } from '../../src/main/shell/product-identity'

const appData = join('/temporary', 'app-data')
const downstream = {
  lingdockIdentity: {
    productName: 'BISHENG', userDataDirectory: 'bisheng', developmentUserDataDirectory: 'bisheng-dev'
  }
}
const resolve = (metadata: unknown, packaged = true, env: NodeJS.ProcessEnv = {}) => resolveDesktopIdentity(metadata, packaged, appData, env)

describe('explicit Desktop product identity', () => {
  it('preserves production and unpackaged DSH paths without metadata', () => {
    expect(resolve({})).toEqual({ name: 'LingDock', userData: join(appData, 'lingdock') })
    expect(resolve({}, false)).toEqual({ name: 'LingDock Dev', userData: join(appData, 'lingdock-dev') })
    expect(resolve({ lingdockChannel: 'development' })).toEqual(resolve({}, false))
  })

  it('does not infer identity from enterprise packages, names or build branding', () => {
    expect(resolve({
      name: 'bisheng', productName: 'BISHENG', build: { productName: 'BISHENG', appId: 'io.bisheng' },
      dependencies: { 'lingdock-enterprise': '0.1.0' }
    })).toEqual(resolve({}))
  })

  it('preserves downstream legacy data paths only through explicit metadata', () => {
    expect(resolve(downstream)).toEqual({ name: 'BISHENG', userData: join(appData, 'bisheng') })
    expect(resolve(downstream, false)).toEqual({ name: 'BISHENG Dev', userData: join(appData, 'bisheng-dev') })
    expect(resolve({ ...downstream, lingdockChannel: 'development' })).toEqual(resolve(downstream, false))
  })

  it('uses generic worktree isolation, ignoring overrides in production', () => {
    expect(resolve(downstream, false, { DSH_DEV_PROFILE: 'bisheng-dev-agent' }).userData).toBe(join(appData, 'bisheng-dev-agent'))
    expect(resolve(downstream, true, { DSH_DEV_PROFILE: '../invalid' })).toEqual(resolve(downstream))
    expect(resolve(downstream, false, { BISHENG_DEV_USER_DATA: '/old/override' })).toEqual(resolve(downstream, false))
  })

  it('does not derive storage from a renamed product', () => {
    const renamed = { lingdockIdentity: { ...downstream.lingdockIdentity, productName: 'New Product' } }
    expect(resolve(renamed).userData).toBe(resolve(downstream).userData)
  })

  it.each([null, [], {}, { productName: 'Product' }])('rejects malformed configured identity %j', value => {
    expect(() => resolve({ lingdockIdentity: value })).toThrow('lingdockIdentity')
  })

  it.each(['', ' Product', 'A/B', 'A\\B', 'A\nB'])('rejects invalid product name %j', productName => {
    expect(() => resolve({ lingdockIdentity: { ...downstream.lingdockIdentity, productName } })).toThrow('productName')
  })

  it.each(['../profile', '/tmp/profile', 'a/b', 'a\\b', '..', 'name.', 'CON', 'nul.txt', ''])('rejects unsafe directory %j', value => {
    for (const field of ['userDataDirectory', 'developmentUserDataDirectory']) {
      expect(() => resolve({ lingdockIdentity: { ...downstream.lingdockIdentity, [field]: value } })).toThrow(field)
    }
    expect(() => resolve(downstream, false, { DSH_DEV_PROFILE: value || '../invalid' })).toThrow('DSH_DEV_PROFILE')
  })

  it('rejects production/development data collisions including case-only differences', () => {
    expect(() => resolve({ lingdockIdentity: { ...downstream.lingdockIdentity, developmentUserDataDirectory: 'BISHENG' } })).toThrow('separate')
    expect(() => resolve(downstream, false, { DSH_DEV_PROFILE: 'BISHENG' })).toThrow('separate')
  })
})
