import { createApp, type App as VueApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { initSettings } from '@/services/SettingService'
import type { AlbumService } from '@/services/AlbumService'
import type { EHunterService, AppConfig } from '@/types'

export function mountApp(
  container: HTMLElement,
  albumService: AlbumService,
  eHunterService: EHunterService,
  config: AppConfig
): VueApp {
  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)

  // Initialize settings and sync to Pinia stores
  initSettings()

  // Provide services to all components
  app.provide('albumService', albumService)
  app.provide('eHunterService', eHunterService)
  app.provide('config', config)

  app.mount(container)
  return app
}
