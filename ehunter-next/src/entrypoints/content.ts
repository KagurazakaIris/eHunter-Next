import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from '@/app/App.vue'
import { initSettings } from '@/services/SettingService'
import type { AlbumService } from '@/services/AlbumService'
import type { EHunterService, AppConfig } from '@/types'

export default defineContentScript({
  matches: [
    '*://e-hentai.org/*',
    '*://exhentai.org/*',
    '*://nhentai.net/*',
  ],
  runAt: 'document_end',
  cssInjectionMode: 'ui',

  async main(ctx) {
    const host = window.location.hostname

    // Detect platform
    let platform: any
    if (host.includes('exhentai.org') || host.includes('e-hentai.org')) {
      const { default: EHPlatform } = await import('@/platform/eh/index')
      platform = new EHPlatform()
    } else if (host.includes('nhentai.net')) {
      const { default: NHPlatform } = await import('@/platform/nh/index')
      platform = new NHPlatform()
    } else {
      return
    }

    // Initialize platform
    const result = await platform.init()

    if (!result) {
      // Platform created the switch button, user hasn't activated eHunter
      return
    }

    const { albumService, eHunterService, config } = result

    // Create Shadow DOM UI
    const ui = await createShadowRootUi(ctx, {
      name: 'ehunter-reader',
      position: 'overlay',
      zIndex: 99998,
      onMount(container) {
        // Create a mount point inside shadow root
        const appRoot = document.createElement('div')
        appRoot.id = 'ehunter-app'
        appRoot.style.width = '100vw'
        appRoot.style.height = '100vh'
        appRoot.style.position = 'fixed'
        appRoot.style.top = '0'
        appRoot.style.left = '0'
        appRoot.style.zIndex = '99998'
        container.append(appRoot)

        // Create Vue app
        const app = createApp(App)
        const pinia = createPinia()
        app.use(pinia)

        // Initialize settings
        initSettings()

        // Provide services
        app.provide('albumService', albumService as AlbumService)
        app.provide('eHunterService', eHunterService as EHunterService)
        app.provide('config', config as AppConfig)

        app.mount(appRoot)

        // Hide host page scrollbar
        document.body.style.overflow = 'hidden'

        return app
      },
      onRemove(app) {
        app?.unmount()
        document.body.style.overflow = ''
      },
    })

    ui.mount()
  },
})
