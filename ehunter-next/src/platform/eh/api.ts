// EH API URL construction helpers

/**
 * Build the URL for fetching an intro/gallery page's HTML.
 * @param introUrl - Base intro URL (e.g. "/g/12345/abcdef/")
 * @param page - 1-based page number
 */
export function getIntroHtml(introUrl: string, page: number): string {
  return page > 1 ? `${introUrl}?p=${page - 1}` : introUrl
}

/**
 * Build the URL for fetching an individual image page's HTML.
 * @param baseUrl - Base image page URL (e.g. "/s/xxxxx/12345")
 * @param pageNum - Page number suffix
 */
export function getImgHtml(baseUrl: string, pageNum: number): string {
  return `${baseUrl}-${pageNum}`
}
