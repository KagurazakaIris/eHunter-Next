import type { AlbumService } from '@/services/AlbumService'
import type { EHunterService, AppConfig } from '@/types'

export interface PlatformService {
  albumService: AlbumService
  eHunterService: EHunterService
  config: AppConfig
}
