import type { ImgPageInfo, ThumbInfo } from '@/types'
import { ThumbMode } from '@/types'

/**
 * Parser for NH album intro/gallery pages.
 * Extracts title, thumbnail info, and page metadata from
 * the gallery overview page's HTML.
 */
export class IntroHtmlParser {
  private html: HTMLElement
  private imgPageInfos: ImgPageInfo[] = []
  private thumbInfos: ThumbInfo[] = []

  constructor(html: string) {
    this.html = document.createElement('html')
    this.html.innerHTML = html.replace(/src=/g, 'x-src=') // avoid loading assets
    this.parseData()
  }

  /** Get the album title */
  getTitle(): string {
    return this.html.querySelector('h1')!.textContent!
  }

  /** Parse thumbnail elements into ImgPageInfo and ThumbInfo arrays */
  private parseData(): void {
    const thumbElements = Array.from(
      this.html.querySelectorAll('.gallerythumb')
    )

    thumbElements.forEach((el) => {
      const imgChild = el.children[0] as HTMLElement
      const thumbSrc = imgChild.getAttribute('data-x-src') || ''
      const thumbHeight = Number(imgChild.getAttribute('height')) || 0
      const thumbWidth = Number(imgChild.getAttribute('width')) || 0
      const pageUrl = el.getAttribute('href') || ''

      this.imgPageInfos.push({
        id: pageUrl,
        index: this.imgPageInfos.length,
        pageUrl,
        thumbHeight,
        thumbWidth,
        thumbStyle: '',
        src: '',
        heightOfWidth: thumbWidth > 0 ? thumbHeight / thumbWidth : 0,
      })

      this.thumbInfos.push({
        id: pageUrl,
        mode: ThumbMode.IMG,
        src: thumbSrc,
        style: '',
        height: 0,
        width: 0,
      })
    })
  }

  /** Get all image page info entries */
  getImgPageInfos(): ImgPageInfo[] {
    return this.imgPageInfos
  }

  /** Get all thumbnail info entries */
  getThumbInfos(): ThumbInfo[] {
    return this.thumbInfos
  }
}
