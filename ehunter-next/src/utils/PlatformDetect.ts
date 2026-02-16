// Detect if running in Tampermonkey
export function isUserscript(): boolean {
  return typeof (window as any).GM_info !== 'undefined'
}

// Cross-platform fetch that works in both extension and userscript contexts
export async function platformFetch(url: string, options?: RequestInit): Promise<Response> {
  if (isUserscript() && typeof (window as any).GM_xmlhttpRequest !== 'undefined') {
    return gmFetch(url, options)
  }
  return fetch(url, options)
}

function gmFetch(url: string, options?: RequestInit): Promise<Response> {
  return new Promise((resolve, reject) => {
    (window as any).GM_xmlhttpRequest({
      method: options?.method || 'GET',
      url,
      headers: options?.headers as Record<string, string>,
      onload: (res: any) => {
        resolve(new Response(res.responseText, {
          status: res.status,
          statusText: res.statusText,
        }))
      },
      onerror: (err: any) => reject(err),
    })
  })
}
