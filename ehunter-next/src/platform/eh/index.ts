import { BasePlatform } from '../base'
import { AlbumServiceImpl } from './services/AlbumServiceImpl'
import type { AlbumService } from '@/services/AlbumService'

export default class EHPlatform extends BasePlatform {
  isAlbumViewPage(): boolean {
    return document.location.pathname.includes('/s/')
  }

  blockHostActions(): void {
    const script = document.createElement('script')
    script.textContent = `
      if (typeof __ehunter_blocked === 'undefined') {
        window.__ehunter_blocked = true;
        const timerId = window.setInterval(() => {
          if (document.onkeyup) {
            window.onpopstate = null;
            window.clearInterval(timerId);
            if (typeof load_image_dispatch !== 'undefined') load_image_dispatch = () => {};
            if (typeof api_response !== 'undefined') api_response = () => {};
            if (typeof _load_image !== 'undefined') _load_image = () => {};
            if (typeof nl !== 'undefined') nl = () => {};
            if (typeof hookEvent !== 'undefined') hookEvent = () => {};
            if (typeof scroll_space !== 'undefined') scroll_space = () => {};
            document.onkeydown = null;
            document.onkeyup = null;
          }
        }, 1000);
      }
    `
    document.body.appendChild(script)
  }

  createAlbumService(): AlbumService {
    return new AlbumServiceImpl(document.documentElement.innerHTML)
  }
}
