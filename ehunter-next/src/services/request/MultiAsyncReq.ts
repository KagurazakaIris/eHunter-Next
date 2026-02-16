// Fires all requests in parallel, each using TextReq internally

import { TextReq, type FetchSettings } from './TextReq'

export class MultiAsyncReq {
  private urls: string[] = []
  private fetchSetting: FetchSettings | null = null

  constructor(urls: string[]) {
    this.urls = urls
    this.fetchSetting = null
  }

  setFetchSetting(setting: FetchSettings): this {
    this.fetchSetting = setting
    return this
  }

  request(): Promise<Map<string, string>> {
    const promises = this.urls.map((url) => {
      const req = new TextReq(url)
      if (this.fetchSetting) {
        req.setFetchSetting(this.fetchSetting)
      }
      return req
        .request()
        .then((html) => ({ url, html }))
    })

    return Promise.all(promises).then((results) => {
      const resultMap = new Map<string, string>()
      for (const { url, html } of results) {
        resultMap.set(url, html)
      }
      return resultMap
    })
  }
}
