import { BasePlatform } from '../base'
import { AlbumServiceImpl } from './services/AlbumServiceImpl'
import type { AlbumService } from '@/services/AlbumService'

export default class NHPlatform extends BasePlatform {
  isAlbumViewPage(): boolean {
    return /^\/g\/[0-9]*?\/[0-9]*\/$/.test(window.location.pathname)
  }

  blockHostActions(): void {
    const script = document.createElement('script')
    script.textContent = `
      console._clear = console.clear;
      console.clear = function() {};
    `
    document.body.appendChild(script)
  }

  createAlbumService(): AlbumService {
    return new AlbumServiceImpl(document.documentElement.innerHTML)
  }
}
