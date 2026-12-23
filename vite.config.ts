import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vitest/config'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

/**
 * Dopisuje do builda sw.js z listą wszystkich plików apki. Pliki z public/ nie
 * są w bundlu, więc dochodzą z katalogu. Wersja cache to skrót treści, więc każda
 * zmiana czegokolwiek daje nowy cache, a deploy bez zmian zostawia stary.
 */
function serviceWorker(): Plugin {
  return {
    name: 'literki-service-worker',
    apply: 'build',
    enforce: 'post',
    generateBundle(_, bundle) {
      const hash = createHash('sha256')
      const files: string[] = []
      for (const output of Object.values(bundle)) {
        if (output.fileName.endsWith('.map')) continue
        files.push(output.fileName)
        hash.update(output.fileName).update(output.type === 'chunk' ? output.code : output.source)
      }
      for (const name of readdirSync('public')) {
        files.push(name)
        hash.update(name).update(readFileSync(`public/${name}`))
      }
      const worker = readFileSync('src/sw.js', 'utf8')
      hash.update(readFileSync('index.html'))
      hash.update(worker)
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: worker
          .replace('__VERSION__', hash.digest('hex').slice(0, 12))
          .replace("['__FILES__']", JSON.stringify(files.filter((f) => f !== 'index.html'))),
      })
    },
  }
}

// base musi się zgadzać z nazwą repo na GitHub Pages (https://<user>.github.io/literki/).
export default defineConfig({
  base: '/literki/',
  plugins: [react(), tailwindcss(), serviceWorker()],
  test: {
    environment: 'jsdom',
    globals: false,
  },
})
