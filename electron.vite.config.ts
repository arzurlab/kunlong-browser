import { resolve } from 'path'
import { defineConfig, externalizeDepsPlugin } from 'electron-vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  main: {
    // Public Desktop OAuth Client ID only (never bundle GOOGLE_CLIENT_SECRET into packaged builds)
    define: {
      __BUNDLED_GOOGLE_CLIENT_ID__: JSON.stringify((process.env.GOOGLE_CLIENT_ID || '').trim())
    },
    // Bundle and tree-shake all lightweight pure-JS dependencies into out/main/index.js
    plugins: [
      externalizeDepsPlugin({
        exclude: ['@ghostery/adblocker-electron', 'dotenv', 'zod', 'electron-updater']
      })
    ],
    resolve: {
      alias: {
        '@': resolve('src'),
        '@shared': resolve('shared'),
        '@resources': resolve('resources')
      }
    },
    build: {
      minify: 'esbuild',
      sourcemap: false,
      rollupOptions: {
        input: {
          index: resolve('electron/main.ts')
        },
        onwarn(warning, warn) {
          if (warning.code === 'INVALID_ANNOTATION') return
          warn(warning)
        }
      }
    }
  },
  preload: {
    // Bundle lightweight helpers into out/preload/index.js without external dependencies
    plugins: [externalizeDepsPlugin()],
    resolve: {
      alias: {
        '@': resolve('src'),
        '@shared': resolve('shared'),
        '@resources': resolve('resources')
      }
    },
    build: {
      minify: 'esbuild',
      sourcemap: false,
      rollupOptions: {
        input: {
          index: resolve('electron/preload.ts'),
          // Runs in web pages (electron/essentials/silentPasskeys.ts)
          page: resolve('electron/pagePreload.ts')
        }
      }
    }
  },
  renderer: {
    root: resolve('src'),
    build: {
      minify: 'esbuild',
      sourcemap: false,
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        input: {
          index: resolve('src/index.html')
        },
        onwarn(warning, warn) {
          if (warning.code === 'INVALID_ANNOTATION') return
          warn(warning)
        },
        output: {
          manualChunks: {
            'vendor-react': ['react', 'react-dom'],
            'vendor-motion': ['framer-motion'],
            'vendor-icons': ['lucide-react']
          }
        }
      }
    },
    resolve: {
      alias: {
        '@': resolve('src'),
        '@shared': resolve('shared'),
        '@resources': resolve('resources')
      }
    },
    plugins: [
      react(),
      {
        // React Fast Refresh needs an inline script. Dev server only: builds keep the strict CSP.
        name: 'dev-csp',
        apply: 'serve',
        transformIndexHtml: (html) => html.replace("script-src 'self'", "script-src 'self' 'unsafe-inline'")
      }
    ]
  }
})
