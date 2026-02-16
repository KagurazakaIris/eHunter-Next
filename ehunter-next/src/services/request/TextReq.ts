// Single HTTP text request with retry logic and timeout support

export interface FetchSettings {
  method?: string
  credentials?: RequestCredentials
  headers?: HeadersInit
  body?: BodyInit | null
  [key: string]: unknown
}

export class TextReq {
  private url: string
  private method: string = 'GET'
  private credentials: RequestCredentials = 'include'
  private retryTimes: number = 3
  private timeoutTime: number = 15 // seconds
  private curRetryTimes: number = 0
  private retryInterval: number = 3 // seconds
  private fetchSetting: FetchSettings | null = null
  private noCache: boolean = false
  private rejectError: boolean = true

  constructor(url: string, noCache = false, rejectError = true) {
    this.url = url
    this.noCache = noCache
    this.rejectError = rejectError
  }

  setMethod(method: string): this {
    this.method = method
    return this
  }

  setCredentials(credentials: RequestCredentials): this {
    this.credentials = credentials
    return this
  }

  setFetchSetting(setting: FetchSettings): this {
    this.fetchSetting = setting
    return this
  }

  setRetryTimes(times: number): this {
    this.retryTimes = times
    return this
  }

  setRetryInterval(secs: number): this {
    this.retryInterval = secs
    return this
  }

  setTimeoutTime(secs: number): this {
    this.timeoutTime = secs
    return this
  }

  request(): Promise<string> {
    return new Promise((resolve, reject) => {
      this._request(
        (text: string) => resolve(text),
        (err: unknown) => {
          if (this.rejectError) {
            reject(err)
          } else {
            console.error(err)
          }
        },
      )
    })
  }

  private printErrorLog(err: unknown): void {
    console.error(
      `TextReq: request error in ${this.url}, retry:(${this.curRetryTimes}/${this.retryTimes}), error: ${err}`,
    )
  }

  private _request(
    successCallback: (text: string) => void,
    failureCallback: (err: unknown) => void,
  ): void {
    this.curRetryTimes++

    // Build full URL for relative paths
    let url = this.url.includes('http')
      ? this.url
      : `${window.location.protocol}//${window.location.host}${this.url}`

    // Add cache-busting timestamp parameter
    if (this.noCache) {
      const separator = url.includes('?') ? '&' : '?'
      url = `${url}${separator}_t=${Date.now()}`
    }

    // Timeout duration scales with retry number
    const timeoutMs = this.timeoutTime * 1000 * this.curRetryTimes

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

    const fetchOptions: RequestInit = this.fetchSetting
      ? { ...this.fetchSetting, signal: controller.signal }
      : {
          method: this.method,
          credentials: this.credentials,
          signal: controller.signal,
        }

    fetch(url, fetchOptions)
      .then((res) => {
        clearTimeout(timeoutId)
        if (res.status === 200) {
          return res.text()
        } else {
          throw new Error(`${url}: ${res.status}`)
        }
      })
      .then((text) => {
        successCallback(text!)
      })
      .catch((err) => {
        clearTimeout(timeoutId)
        const errorMsg =
          err instanceof DOMException && err.name === 'AbortError'
            ? 'request timed out'
            : err
        this.printErrorLog(errorMsg)

        if (this.curRetryTimes < this.retryTimes) {
          setTimeout(() => {
            this._request(successCallback, failureCallback)
          }, this.retryInterval * 1000)
        } else {
          failureCallback(errorMsg)
        }
      })
  }
}
