import { AlbumService } from '@/services/AlbumService'
import { ImgHtmlParser } from '../parsers/ImgHtmlParser'
import { IntroHtmlParser } from '../parsers/IntroHtmlParser'
import { TextReq } from '@/services/request/TextReq'
import type { ImgPageInfo, ThumbInfo, PreviewThumbnailStyle } from '@/types'

type IntroParserResolve = (parser: IntroHtmlParser) => void

export class AlbumServiceImpl extends AlbumService {
  private imgHtmlParser: ImgHtmlParser
  private thumbInfos: ThumbInfo[] = []
  private introParser: IntroHtmlParser | undefined
  private introParserResolves: IntroParserResolve[] = []
  private initIntroParserStatus: 'ready' | 'pending' | 'done' = 'ready'
  private sumOfPage: number | undefined
  private introUrl: string = ''
  private albumId: string = ''
  private curPageNum: number | undefined
  private _title: string = ''
  private imgPageInfos: ImgPageInfo[] = []

  constructor(imgHtml: string) {
    super()
    this.imgHtmlParser = new ImgHtmlParser(imgHtml)
  }

  private async _getIntroParser(): Promise<IntroHtmlParser> {
    return new Promise(async (resolve) => {
      if (this.introParser) {
        resolve(this.introParser)
        return
      }
      this.introParserResolves.push(resolve)
      if (this.initIntroParserStatus === 'ready') {
        this.initIntroParserStatus = 'pending'
        const text = await new TextReq(this.getIntroUrl()).request()
        this.introParser = new IntroHtmlParser(text)
        this.introParserResolves.forEach((fn) => fn(this.introParser!))
        this.initIntroParserStatus = 'done'
        this.introParserResolves = []
      }
    })
  }

  getIntroUrl(): string {
    if (!this.introUrl) {
      this.introUrl = this.imgHtmlParser.getIntroUrl()
    }
    return this.introUrl
  }

  async getPageCount(): Promise<number> {
    if (!this.sumOfPage) {
      this.sumOfPage = this.imgHtmlParser.getPageCount()
    }
    return this.sumOfPage
  }

  async getAlbumId(): Promise<string> {
    if (this.albumId === '') {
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
      this._title = (await this._getIntroParser()).getTitle()
    }
    return this._title
  }

  async getImgPageInfos(): Promise<ImgPageInfo[]> {
    if (this.imgPageInfos.length === 0) {
      this.imgPageInfos = (await this._getIntroParser()).getImgPageInfos()
    }
    return JSON.parse(JSON.stringify(this.imgPageInfos))
  }

  async getImgPageInfo(index: number): Promise<ImgPageInfo> {
    return (await this.getImgPageInfos())[index]
  }

  async getImgSrc(index: number, mode?: string): Promise<ImgPageInfo | Error> {
    const imgPageInfo = await this.getImgPageInfo(index)
    if (imgPageInfo.src) {
      return { ...imgPageInfo }
    }
    const req = new TextReq(imgPageInfo.pageUrl)
    req.setTimeoutTime(5)
    const text = await req.request()
    const parser = new ImgHtmlParser(text)
    const imgUrl = parser.getImgUrl()
    const preciseHeightOfWidth = parser.getImgHeight() / parser.getImgWidth()
    this.imgPageInfos[index].src = imgUrl
    this.imgPageInfos[index].preciseHeightOfWidth = preciseHeightOfWidth
    return { ...this.imgPageInfos[index] }
  }

  async getNewImgSrc(index: number, mode?: string): Promise<ImgPageInfo | Error> {
    return await this.getImgSrc(index, mode)
  }

  async getThumbInfos(noCache = false): Promise<ThumbInfo[]> {
    if (noCache || this.thumbInfos.length === 0) {
      this.thumbInfos = (await this._getIntroParser()).getThumbInfos()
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
  ): Promise<PreviewThumbnailStyle> {
    return {
      'background-image': `url(${thumbInfo.src})`,
      'background-position': '0% 0%',
      'background-size': 'cover',
    }
  }

  supportOriginImg(): boolean {
    return false
  }

  supportImgChangeSource(): boolean {
    return false
  }

  supportThumbView(): boolean {
    return true
  }
}
