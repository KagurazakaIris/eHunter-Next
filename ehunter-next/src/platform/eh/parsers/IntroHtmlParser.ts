// Parser for an album's intro/gallery page (e.g. /g/12345/abcdef/)

import type { ImgPageInfo, ThumbInfo } from '@/types'
import { ThumbMode } from '@/types'

export class IntroHtmlParser {
  private html: HTMLElement
  private reqUrl: string

  constructor(html: string, reqUrl: string) {
    this.html = document.createElement('html')
    this.reqUrl = reqUrl // the request URL; may differ from introUrl in "more thumbs" mode
    this.html.innerHTML = html.replace(/src=/g, 'x-src=') // avoid loading assets
  }

  getImgUrls(): ImgPageInfo[] {
    if (this._isValidIntroPage()) {
      const isNew = this.html.querySelectorAll('#gdt>.gdtm').length === 0
      if (isNew) {
        return Array.prototype.slice
          .call(this.html.querySelector('#gdt')!.children)
          .map((item: Element) => {
            const sizeMatch = item.innerHTML.match(/width:(.*?)px;height:(.*?)px/)
            const thumbWidth = sizeMatch ? Number(sizeMatch[1]) : 0
            const thumbHeight = sizeMatch ? Number(sizeMatch[2]) : 0

            const hrefAttr = item.getAttribute('href') || ''
            const pageUrl = (hrefAttr.match(/\/s.*$/) || [''])[0]

            const thumbStyleRegex =
              /background:transparent\s+url\(([^)]+)\)\s*([-0-9px\s]+)no-repeat/
            const styleMatch = item.innerHTML.match(thumbStyleRegex)
            const thumbStyle = styleMatch
              ? `background:transparent url(${styleMatch[1]}) ${styleMatch[2]} no-repeat`
              : ''

            return {
              id: pageUrl,
              index: 0,
              pageUrl,
              src: '',
              thumbHeight,
              thumbWidth,
              heightOfWidth: thumbHeight / thumbWidth,
              thumbStyle,
            } as ImgPageInfo
          })
      } else {
        return Array.prototype.slice
          .call(this.html.getElementsByClassName('gdtm'), 0)
          .map((item: Element) => {
            const styleAttr =
              (item.children[0] as HTMLElement).getAttribute('style') || ''
            const sizeMatch = styleAttr.match(
              /width:(.*?)px; height:(.*?)px;/,
            )
            const thumbWidth = sizeMatch ? Number(sizeMatch[1]) : 0
            const thumbHeight = sizeMatch ? Number(sizeMatch[2]) : 0

            const pageUrl =
              (
                item
                  .getElementsByTagName('a')[0]
                  .getAttribute('href') || ''
              ).match(/\/s.*$/)?.[0] + '' || ''

            return {
              id: pageUrl,
              index: 0,
              pageUrl,
              src: '',
              thumbHeight,
              thumbWidth,
              heightOfWidth: thumbHeight / thumbWidth,
              thumbStyle: '',
            } as ImgPageInfo
          })
      }
    } else {
      return []
    }
  }

  getThumbObjList(sumOfPage: number, albumId: string): ThumbInfo[] {
    return this._computeThumbList(
      this._getThumbImgList(albumId, sumOfPage),
      sumOfPage,
    )
  }

  private _getThumbKeyId(): string {
    const urlMatch = this.html
      .querySelector('#gdt')!
      .children[0].innerHTML.match(/url\(https.*?\)/)
    if (!urlMatch) {
      return ''
    }
    const url = urlMatch[0].replace('url(', '').replace(')', '')
    const key = url.replace(
      url.match(/[0-9-]{3,20}\./)![0],
      '__PLACE_HOLDER__',
    )
    return key
  }

  private _getThumbPageCount(sumOfPage: number): number {
    // 20 is the image count per sprite in small thumbnail mode
    if (sumOfPage < 20) {
      return 1
    }
    const remainder = sumOfPage % 20
    if (remainder > 1) {
      return (sumOfPage - remainder) / 20 + 1
    } else {
      return sumOfPage / 20
    }
  }

  private _getThumbImgList(albumId: string, sumOfPage: number): string[] {
    const thumbKeyId = this._getThumbKeyId()
    const imgList: string[] = []
    for (let i = 0; i < this._getThumbPageCount(sumOfPage); i++) {
      const paddedIndex = i < 10 ? '0' + i : String(i)
      if (thumbKeyId.includes('__PLACE_HOLDER__')) {
        // new format
        const url = thumbKeyId.replace(
          '__PLACE_HOLDER__',
          `${albumId}-${paddedIndex}.`,
        )
        imgList.push(url)
      } else {
        imgList.push(`${thumbKeyId}/${albumId}-${paddedIndex}.jpg`)
      }
    }
    return imgList
  }

  private _getTruePageIndex(): number {
    return (
      Number(this.html.getElementsByClassName('ptds')[0].textContent) - 1
    )
  }

  private _isValidIntroPage(): boolean {
    // In "more thumbs" mode, there may be many repeated intro page requests
    // due to a page count estimation error. Rather than fixing that, we discard
    // duplicate pages by validating the index.
    if (this.reqUrl && this.reqUrl.includes('?p=')) {
      const reqIndexMatch = this.reqUrl.match(/\?p=([0-9]+)/)
      if (reqIndexMatch) {
        const reqIndex = Number(reqIndexMatch[1])
        if (this._getTruePageIndex() !== reqIndex) {
          return false
        }
      }
    }
    return true
  }

  private _computeThumbList(
    imgList: string[],
    sumOfPage: number,
  ): ThumbInfo[] {
    const thumbObjList: ThumbInfo[] = []
    for (let i = 0; i < imgList.length; i++) {
      for (let t = 0; t < 20; t++) {
        if (
          i !== imgList.length - 1 ||
          t < (sumOfPage % 20 || 20)
        ) {
          thumbObjList.push({
            id: imgList[i] + t,
            src: imgList[i],
            mode: ThumbMode.SPIRIT,
            offset: t * 100,
            style: '',
            height: 0,
            width: 0,
          })
        }
      }
    }
    return thumbObjList
  }

  getMaxPageNumber(): number {
    const pageElements = this.html.querySelectorAll(
      'body>.gtb .ptb td a',
    )
    let maxPageNumber = 0
    pageElements.forEach((element) => {
      const pageNumber = parseInt(element.textContent!, 10)
      if (!isNaN(pageNumber) && pageNumber > maxPageNumber) {
        maxPageNumber = pageNumber
      }
    })
    return maxPageNumber
  }
}
