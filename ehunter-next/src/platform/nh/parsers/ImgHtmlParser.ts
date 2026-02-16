/**
 * Parser for NH album image pages.
 * Extracts image URL, dimensions, page numbers, and navigation info
 * from a single image viewing page's HTML.
 */
export class ImgHtmlParser {
  private htmlText: string
  private html: HTMLElement

  constructor(html: string) {
    this.htmlText = html.replace(/src=/g, 'x-src=') // avoid loading assets
    this.html = document.createElement('html')
    this.html.innerHTML = this.htmlText
  }

  /** Get the current 1-based page number */
  getCurPageNum(): number {
    return Number(this.html.querySelector('.current')!.textContent)
  }

  /** Get the total page count of the album */
  getPageCount(): number {
    return Number(this.html.querySelector('.num-pages')!.textContent)
  }

  /** Get the displayed image height */
  getImgHeight(): number {
    return Number(
      this.html
        .querySelector('#image-container')!
        .children[0]!.children[0]!.getAttribute('height')
    )
  }

  /** Get the displayed image width */
  getImgWidth(): number {
    return Number(
      this.html
        .querySelector('#image-container')!
        .children[0]!.children[0]!.getAttribute('width')
    )
  }

  /** Get the URL to the album's intro/gallery page */
  getIntroUrl(): string {
    return this.html.querySelector('.go-back')!.getAttribute('href')!
  }

  /** Get the album ID extracted from the intro URL */
  getAlbumId(): string {
    return this.getIntroUrl().replace(/(\/|g)/g, '')
  }

  /** Get the full image URL for the current page */
  getImgUrl(): string {
    return this.html
      .querySelector('#image-container')!
      .children[0]!.children[0]!.getAttribute('x-src')!
  }
}
