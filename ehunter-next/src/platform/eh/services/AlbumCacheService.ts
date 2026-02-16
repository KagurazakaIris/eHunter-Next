import type { ImgPageInfo, ThumbInfo } from '@/types'

export interface AlbumCache {
  title: string
  thumbInfos: ThumbInfo[]
  imgPageInfos: ImgPageInfo[]
}

export class AlbumCacheService {
  private _album: AlbumCache | undefined

  private _getAlbum(): AlbumCache {
    if (!this._album) {
      this._album = {
        title: '',
        thumbInfos: [],
        imgPageInfos: [],
      }
    }
    return this._album
  }

  async getThumbInfos(albumId: string, introUrl: string, sumOfPage: number): Promise<ThumbInfo[]> {
    const imgPageInfos = await this.getImgPageInfos(albumId, introUrl, sumOfPage)
    return imgPageInfos.map((info) => ({
      id: info.id,
      src: '',
      mode: 0,
      offset: 0,
      style: info.thumbStyle,
      height: info.thumbHeight!,
      width: info.thumbWidth!,
    }))
  }

  async getImgPageInfos(albumId: string, introUrl: string, sumOfPage: number): Promise<ImgPageInfo[]> {
    const album = this._getAlbum()
    if (album.imgPageInfos.length > 0) {
      return JSON.parse(JSON.stringify(album.imgPageInfos))
    }
    try {
      return await this._fetchImgPageInfos(albumId, introUrl, sumOfPage)
    } catch (e) {
      console.error('[eHunter] CacheService: loading ImgPageInfos failed:', e)
      return []
    }
  }

  private async _fetchImgPageInfos(albumId: string, introUrl: string, sumOfPage: number): Promise<ImgPageInfo[]> {
    const { ImgUrlListParser } = await import('@/platform/eh/parsers/ImgUrlListParser')
    const imgPageInfos = await new ImgUrlListParser(introUrl, sumOfPage).request()
    this._album!.imgPageInfos = imgPageInfos
    return JSON.parse(JSON.stringify(this._album!.imgPageInfos))
  }

  async getImgSrc(albumId: string, index: number, mode?: string | null, sourceId?: string): Promise<ImgPageInfo | Error> {
    const album = this._getAlbum()
    if (album.imgPageInfos[index]?.src) {
      return { ...album.imgPageInfos[index] }
    }
    try {
      const { TextReq } = await import('@/services/request/TextReq')
      const { ImgHtmlParser } = await import('@/platform/eh/parsers/ImgHtmlParser')
      const { MODE_ORIGIN, MODE_CHANGE_SOURCE, ERROR_NO_ORIGIN, STATE_ERROR } = await import('@/types/tags')

      const param = sourceId ? `?nl=${sourceId}` : ''
      const req = new TextReq(album.imgPageInfos[index].pageUrl + param)
      if (mode === 'FAST') {
        req.setTimeoutTime(3)
      }
      const text = await req.request()
      const parser = new ImgHtmlParser(text)

      switch (mode) {
        case MODE_ORIGIN:
          try {
            album.imgPageInfos[index].src = parser.getOriginalImgUrl()
          } catch {
            return new Error(ERROR_NO_ORIGIN)
          }
          break
        case MODE_CHANGE_SOURCE:
          if (!sourceId) {
            return await this.getImgSrc(albumId, index, null, parser.getSourceId())
          }
          album.imgPageInfos[index].src = parser.getImgUrl()
          break
        default:
          album.imgPageInfos[index].src = parser.getImgUrl()
      }
      album.imgPageInfos[index].preciseHeightOfWidth = parser.getPreciseHeightOfWidth()
      return { ...album.imgPageInfos[index] }
    } catch (e) {
      console.error('[eHunter]', e)
      return new Error('STATE_ERROR')
    }
  }

  async getNewImgSrc(albumId: string, index: number, mode?: string): Promise<ImgPageInfo | Error> {
    const album = this._getAlbum()
    if (album.imgPageInfos[index]) {
      album.imgPageInfos[index].src = ''
    }
    return await this.getImgSrc(albumId, index, mode)
  }
}
