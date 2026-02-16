// Manages batch requests with concurrency limit, avoiding too many concurrent requests

import { MultiAsyncReq } from './MultiAsyncReq'
import type { FetchSettings } from './TextReq'

export class ReqQueue {
  private urls: string[] = []
  private maxConcurrentNum: number = 5
  private resultMap: Map<string, string> = new Map()
  private fetchSetting: FetchSettings | null = null

  constructor(urls: string[]) {
    this.urls = urls
  }

  setConcurrentNum(num: number): this {
    this.maxConcurrentNum = num
    return this
  }

  setFetchSetting(setting: FetchSettings): this {
    this.fetchSetting = setting
    return this
  }

  request(): Promise<Map<string, string>> {
    const chunks = this.splitIntoChunks()
    return this.processChunks(chunks)
  }

  private splitIntoChunks(): string[][] {
    if (this.urls.length <= this.maxConcurrentNum) {
      return [this.urls.slice()]
    }

    const chunks: string[][] = []
    const urlsCopy = [...this.urls]

    while (urlsCopy.length > 0) {
      chunks.push(urlsCopy.splice(0, this.maxConcurrentNum))
    }

    return chunks
  }

  private mergeMap(dest: Map<string, string>, src: Map<string, string>): void {
    src.forEach((val, key) => {
      dest.set(key, val)
    })
  }

  private async processChunks(chunks: string[][]): Promise<Map<string, string>> {
    for (const chunk of chunks) {
      const req = new MultiAsyncReq(chunk)
      if (this.fetchSetting) {
        req.setFetchSetting(this.fetchSetting)
      }
      const chunkResult = await req.request()
      this.mergeMap(this.resultMap, chunkResult)
    }
    return this.resultMap
  }
}
