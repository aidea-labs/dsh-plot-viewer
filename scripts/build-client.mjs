// 还好有 ChatGPT，不然我都不知道怎么给这个项目打包

import { build } from 'esbuild'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(
  readFileSync(
    new URL('../package.json', import.meta.url),
    'utf8'
  )
)

await build({
  entryPoints: ['src/client/index.ts'],
  outfile: 'dist/client.bundle.js',

  bundle: true,
  platform: 'browser',
  format: 'cjs',
  target: 'es2022',
  jsx: 'automatic',
  loader: { '.css': 'text', '.svg': 'dataurl' },

  external: [
    'react',
    'react/jsx-runtime',
    'react-dom',
    '@deepseek-ai/cordis'
  ],

  banner: {
    js: `
window.__ModuleLoader__.load({
  id: ${JSON.stringify(pkg.name)},
  factory: (require) => {
    const module = { exports: {} };
    const exports = module.exports;
`
  },

  footer: {
    js: `
    return module.exports;
  }
});
`
  }
})

console.log('[plot-viewer] Client bundle built')
