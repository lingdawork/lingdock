const packageJson = require('./package.json')

module.exports = {
  ...packageJson.build,
  appId: 'ai.lingda.lingdock.desktop.dev',
  productName: 'LingDock Dev',
  directories: {
    ...packageJson.build.directories,
    output: 'dist-dev'
  },
  extraMetadata: {
    name: 'lingdock-dev',
    productName: 'LingDock Dev',
    dshDesktopChannel: 'development'
  },
  artifactName: 'lingdock-dev-${os}-${arch}.${ext}',
  linux: {
    ...packageJson.build.linux,
    executableName: 'lingdock-dev',
    artifactName: 'lingdock-dev-linux-${arch}-${version}.${ext}'
  },
  nsis: {
    ...packageJson.build.nsis,
    artifactName: 'lingdock-dev-windows-${arch}-setup.${ext}'
  },
  publish: null
}
