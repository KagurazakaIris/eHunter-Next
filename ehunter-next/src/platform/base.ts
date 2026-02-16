import * as SettingService from '@/services/SettingService'
import type { AlbumService } from '@/services/AlbumService'
import type { AppConfig, EHunterService } from '@/types'

export interface PlatformInitResult {
  albumService: AlbumService
  eHunterService: EHunterService
  config: AppConfig
}

export abstract class BasePlatform {
  abstract isAlbumViewPage(): boolean
  abstract blockHostActions(): void
  abstract createAlbumService(): AlbumService

  getConfig(): AppConfig {
    return {
      version: '3.0.0',
      email: 'nichengguo@gmail.com',
      homePage: 'https://github.com/nichengguo/eHunter',
      updateServer: [],
    }
  }

  async init(): Promise<PlatformInitResult | null> {
    if (!this.isAlbumViewPage()) {
      return null
    }

    const isEnabled = await SettingService.getEHunterStatus()
    if (!isEnabled) {
      this.createEhunterSwitch()
      return null
    }

    return this.activate()
  }

  activate(): PlatformInitResult {
    this.blockHostActions()
    const albumService = this.createAlbumService()
    const config = this.getConfig()
    const eHunterService: EHunterService = {
      showEHunterView: (show: boolean) => {
        SettingService.toggleEHunter(show)
        if (!show) {
          document.body.style.overflow = ''
        }
      },
    }
    return { albumService, eHunterService, config }
  }

  createEhunterSwitch() {
    const container = document.createElement('div')
    Object.assign(container.style, {
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      position: 'fixed',
      right: '100px',
      top: '-150px',
      zIndex: '99999',
      cursor: 'pointer',
      transition: 'all 0.2s cubic-bezier(.46,-0.23,.37,2.38)',
    })
    container.title = 'Open eHunter'
    container.id = 'ehunter-switch'

    const line = document.createElement('span')
    Object.assign(line.style, {
      width: '2px',
      height: '200px',
      background: '#2ecc71',
      boxShadow: '0 1px 6px rgba(0,0,0,.12), 0 1px 4px rgba(0,0,0,.12)',
    })
    container.appendChild(line)

    const ring = document.createElement('span')
    Object.assign(ring.style, {
      border: '2px solid #2ecc71',
      borderRadius: '50%',
      width: '15px',
      height: '15px',
      boxShadow: '0 1px 6px rgba(0,0,0,.12), 0 1px 4px rgba(0,0,0,.12)',
    })
    container.appendChild(ring)

    container.addEventListener('click', () => {
      container.style.top = '-50px'
      setTimeout(() => {
        container.style.top = '-150px'
      }, 2000)
      SettingService.toggleEHunter(true)
      setTimeout(() => {
        window.location.reload()
      }, 300)
    })

    document.body.appendChild(container)
  }
}
