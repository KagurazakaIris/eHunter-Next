// Parser for an album's individual image page (e.g. /s/xxxxx/12345-1)

export class ImgHtmlParser {
  private htmlText: string
  private html: HTMLElement
  private document: Document | null
  private i2: HTMLElement | undefined
  private imgSizeInfo: string[] | undefined

  constructor(html: string) {
    this.htmlText = html.replace(/src=/g, 'x-src=') // avoid loading assets
    this.html = document.createElement('html')
    this.html.innerHTML = this.htmlText
    this.document = this.html.ownerDocument
    this._initI2Element()
    this._initImgSizeInfo()
  }

  private _initI2Element(): void {
    this.i2 = this.html.querySelector('#i2') as HTMLElement
    if (!this.i2) {
      throw new Error('ImgHtmlParser: #i2 element not found')
    }
  }

  private _initImgSizeInfo(): void {
    this.imgSizeInfo = this.i2!.children[1]!.textContent!.split('::')[1].split('x')
  }

  getTitle(): string {
    const elem = this.html.querySelector('h1')
    return elem ? (elem.textContent || '') : ''
  }

  getCurPageNum(): number {
    return Number(this.i2!.getElementsByTagName('span')[0]!.textContent!)
  }

  getPageCount(): number {
    return Number(this.i2!.getElementsByTagName('span')[1]!.textContent)
  }

  getImgHeight(): number {
    return Number(this.imgSizeInfo![1].trim())
  }

  getImgWidth(): number {
    return Number(this.imgSizeInfo![0].trim())
  }

  getPreciseHeightOfWidth(): number {
    return this.getImgHeight() / this.getImgWidth()
  }

  getIntroUrl(): string {
    const url = this.html.querySelectorAll('.sb')[0]
      .children[0].getAttribute('href')!
      .replace(/^.*?org/g, '')
      .replace(/\?p=.*?$/g, '')
    return url
  }

  getAlbumId(): string {
    return this.getIntroUrl().match(/g\/\d+(?=\/)/)![0].replace('g/', '')
  }

  getImgId(): string {
    return window.location.pathname.split('/')[2]
  }

  getNextImgId(): string {
    return this.html.querySelector('#i3')!
      .children[0].getAttribute('href')!
      .split('/')[4]
  }

  getImgUrl(): string {
    const match = this.htmlText.match(/id="img" x-src="(.*?)"/)
    return match ? match[1] : ''
  }

  getOriginalImgUrl(): string {
    const items = this.html.querySelector('#i6')!.children
    return items[items.length - 1].children[1]!.getAttribute('href')!
  }

  getSourceId(): string {
    const onclickValue = this.html.querySelector('#loadfail')!
      .getAttribute('onclick') || ''
    const match = onclickValue.match(/nl\('(.*?)'\)/)
    return match ? match[1] : ''
  }
}
