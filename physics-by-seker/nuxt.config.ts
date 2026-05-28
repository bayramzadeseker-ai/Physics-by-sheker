// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  
  css: [
    '~/assets/css/style.css'
  ],

  // Compatibility redirects for legacy static HTML files to modern clean paths
  routeRules: {
    '/index.html': { redirect: { to: '/', statusCode: 301 } },
    '/topics.html': { redirect: { to: '/topics', statusCode: 301 } },
    '/topic-detail.html': { redirect: { to: '/topics', statusCode: 301 } },
    '/exam.html': { redirect: { to: '/exam', statusCode: 301 } },
    '/profile.html': { redirect: { to: '/profile', statusCode: 301 } },
    '/admin.html': { redirect: { to: '/admin', statusCode: 301 } },
    '/login.html': { redirect: { to: '/login', statusCode: 301 } },
    '/register.html': { redirect: { to: '/register', statusCode: 301 } }
  },

  app: {
    head: {
      title: 'Physics by Şeker - İnteraktiv Fizika Platforması',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { charset: 'utf-8' }
      ],
      link: [
        { rel: 'stylesheet', href: 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css' },
        { rel: 'stylesheet', href: 'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css' }
      ],
      script: [
        { src: 'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.js', defer: true },
        { src: 'https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/contrib/auto-render.min.js', defer: true }
      ]
    }
  }
})
