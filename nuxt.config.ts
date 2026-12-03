// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-03-01',
  devtools: { enabled: true },

  modules: ['@nuxtjs/tailwindcss'],

  css: ['~/assets/css/main.css'],

  tailwindcss: {
    cssPath: '~/assets/css/main.css',
    configPath: 'tailwind.config.ts'
  },

  runtimeConfig: {
    // Private server-side config (dibaca saat runtime dari environment / .env)
    googleApiKey: '',
    googleDriveFolderId: '',
    googleDriveFolderName: '',
    googleDriveFolderYear: '',
    googleDriveFolders: '',
    googleSheetId: '',
    googleSheetRange: 'Sheet1!A:E',
    cacheTtlSeconds: 300,
    cacheRefreshToken: '',

    // Public client-side config
    public: {
      appTitle: process.env.NUXT_PUBLIC_APP_TITLE || 'Pencarian Sertifikat',
      appSubtitle:
        process.env.NUXT_PUBLIC_APP_SUBTITLE ||
        'Masukkan nama peserta (minimal 3 karakter) untuk mencari dan mengunduh e-sertifikat.',
      appOrgName: process.env.NUXT_PUBLIC_APP_ORG_NAME || ''
    }
  },

  app: {
    head: {
      title: 'Pencarian Sertifikat',
      htmlAttrs: {
        lang: 'id'
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Portal pencarian dan pengunduhan e-sertifikat peserta kegiatan.'
        }
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/images/logo-lan-emblem.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap'
        }
      ]
    }
  }
})
