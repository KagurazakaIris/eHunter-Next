// Fetches all intro pages for an album and aggregates the image page URL list

import { ReqQueue } from '@/services/request/ReqQueue'
import { IntroHtmlParser } from './IntroHtmlParser'
import type { ImgPageInfo } from '@/types'

export class ImgUrlListParser {
  private introUrl: string
  private sumOfIntroPage: number
  private introPageUrls: string[]

  constructor(introUrl: string, _sumOfImgPage: number) {
    this.introUrl = introUrl
    this.sumOfIntroPage = 0
    this.introPageUrls = []
  }

  async request(): Promise<ImgPageInfo[]> {
    // First, fetch the base intro page to determine the total number of intro pages
    const introResultMap = await new ReqQueue([this.introUrl]).request()
    this.sumOfIntroPage = new IntroHtmlParser(
      introResultMap.get(this.introUrl)!,
      this.introUrl,
    ).getMaxPageNumber()

    this.introPageUrls = this._getIntroPageUrls()
    const result = await this._request()
    return result
  }

  private _getIntroPageUrls(): string[] {
    const urls: string[] = []
    for (let i = 0; i < this.sumOfIntroPage; i++) {
      urls.push(`${this.introUrl}?p=${i}`)
    }
    return urls
  }

  private async _request(): Promise<ImgPageInfo[]> {
    const resultMap = await new ReqQueue(this.introPageUrls).request()

    const result = this.introPageUrls.reduce<ImgPageInfo[]>(
      (imgUrls, introUrl) => {
        const html = resultMap.get(introUrl)
        if (html) {
          imgUrls = imgUrls.concat(
            new IntroHtmlParser(html, introUrl).getImgUrls(),
          )
        }
        return imgUrls
      },
      [],
    )

    let index = 0
    result.forEach((item) => {
      item.index = index++
    })

    return result
  }
}
