import { AlbumService } from '@/services/AlbumService'
import { AlbumCacheService } from './AlbumCacheService'
import { ImgHtmlParser } from '../parsers/ImgHtmlParser'
import type { ImgPageInfo, ThumbInfo, PreviewThumbnailStyle } from '@/types'

export class AlbumServiceImpl extends AlbumService {
  private imgHtmlParser: ImgHtmlParser
  private cacheService: AlbumCacheService
  private thumbInfos: ThumbInfo[] = []
  private sumOfPage: number | undefined
  private introUrl: string = ''
  private albumId: string = ''
  private curPageNum: number | undefined
  private _title: string = ''

  constructor(imgHtml: string) {
    super()
    this.imgHtmlParser = new ImgHtmlParser(imgHtml)
    this.cacheService = new AlbumCacheService()
  }

  async getPageCount(): Promise<number> {
    if (!this.sumOfPage) {
      this.sumOfPage = this.imgHtmlParser.getPageCount()
    }
    return this.sumOfPage
  }

  getIntroUrl(): string {
    if (!this.introUrl) {
      this.introUrl = this.imgHtmlParser.getIntroUrl()
    }
    return this.introUrl
  }

  async getAlbumId(): Promise<string> {
    if (!this.albumId) {
      this.albumId = this.imgHtmlParser.getAlbumId()
    }
    return this.albumId
  }

  async getCurPageNum(): Promise<number> {
    if (!this.curPageNum) {
      this.curPageNum = this.imgHtmlParser.getCurPageNum()
    }
    return this.curPageNum
  }

  async getTitle(): Promise<string> {
    if (!this._title) {
      this._title = this.imgHtmlParser.getTitle()
    }
    return this._title
  }

  async getImgPageInfos(): Promise<ImgPageInfo[]> {
    return this.cacheService.getImgPageInfos(
      await this.getAlbumId(),
      this.getIntroUrl(),
      await this.getPageCount()
    )
  }

  async getImgPageInfo(index: number): Promise<ImgPageInfo> {
    return (await this.getImgPageInfos())[index]
  }

  async getImgSrc(index: number, mode?: string): Promise<ImgPageInfo | Error> {
    return this.cacheService.getImgSrc(await this.getAlbumId(), index, mode)
  }

  async getNewImgSrc(index: number, mode?: string): Promise<ImgPageInfo | Error> {
    return this.cacheService.getNewImgSrc(await this.getAlbumId(), index, mode)
  }

  async getThumbInfos(cache = true): Promise<ThumbInfo[]> {
    if (!cache || this.thumbInfos.length === 0) {
      this.thumbInfos = await this.cacheService.getThumbInfos(
        await this.getAlbumId(),
        this.getIntroUrl(),
        await this.getPageCount()
      )
    }
    return this.thumbInfos
  }

  async getThumbInfo(index: number): Promise<ThumbInfo> {
    return (await this.getThumbInfos())[index]
  }

  async getPreviewThumbnailStyle(
    index: number,
    imgPageInfo: ImgPageInfo,
    thumbInfo: ThumbInfo,
    width: number,
    height: number
  ): Promise<PreviewThumbnailStyle | string> {
    const common = `${thumbInfo.style}; height: ${thumbInfo.height}px; width: ${thumbInfo.width}px; position: absolute; left: 50%; top: 50%;`
    if (thumbInfo.height > thumbInfo.width) {
      return `${common}; transform: translate(-50%, -50%) scale(${height / thumbInfo.height})`
    } else {
      return `${common}; transform: translate(-50%, -50%) scale(${width / thumbInfo.width})`
    }
  }

  supportOriginImg(): boolean {
    return true
  }

  supportImgChangeSource(): boolean {
    return true
  }

  supportThumbView(): boolean {
    return true
  }
}
