import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { getTranslation } from './src/componentes/data/cv.translations.jsx'
import { resumeSections } from './src/componentes/layout/cv/content.js'
import { buildCV } from './src/componentes/layout/cv/exportCV.js'

// Genera las mismas descargas en desarrollo y en el sitio estático.
function cvDownloads() {
  const files = new Map()
  return {
    name: 'cv-downloads',
    async buildStart() {
      for (const language of ['es', 'en']) {
        const data = getTranslation(language)
        const pdf = await buildCV(data, resumeSections(data))
        const fileName = `cv-files/Angel_Rivera_CV_${language.toUpperCase()}.pdf`
        const source = new Uint8Array(pdf.output('arraybuffer'))
        if (this.meta.watchMode) {
          files.set('/' + fileName, source)
        } else {
          this.emitFile({ type: 'asset', fileName, source })
        }
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const source = files.get(req.url.split('?')[0])
        if (!source) return next()
        res.setHeader('Content-Type', 'application/pdf')
        res.end(source)
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), cvDownloads()],
  appType: 'spa',
})
