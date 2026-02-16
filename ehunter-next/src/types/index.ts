// ThumbMode enum
export enum ThumbMode {
  SPIRIT = 0,  // Sprite-based thumbnails (EH) - multiple thumbs in one image
  IMG = 1      // Direct image thumbnails (NH) - individual image files
}

// ImgPageInfo - Image page metadata
export interface ImgPageInfo {
  id: number | string
  index: number          // 0-based page number
  pageUrl: string        // URL to the page on the site
  src: string            // Actual image URL (empty until loaded)
  thumbStyle: string     // CSS for thumbnail positioning
  heightOfWidth: number  // Aspect ratio (height / width)
  thumbHeight?: number
  thumbWidth?: number
  preciseHeightOfWidth?: number  // Precise aspect ratio from actual image
}

// ThumbInfo - Thumbnail metadata
export interface ThumbInfo {
  id: string | number
  src: string            // Image URL or sprite image URL
  mode: ThumbMode
  offset?: number        // Y-offset for sprite mode
  style: string          // Additional CSS styling
  height: number
  width: number
}

// PreviewThumbnailStyle - CSS for preview thumbnail in PageView
export interface PreviewThumbnailStyle {
  'background-image': string
  'background-position': string
  'background-size': string
}

// IndexInfo - Current index with source tracking
export interface IndexInfo {
  val: number
  updater: string
}

// DialogOperation
export interface DialogOperation {
  label: string
  onClick?: () => void
}

// DialogBean
export interface DialogBean {
  title: string
  text: string       // Can be HTML string
  operations: DialogOperation[]
}

// ServerMessage - update notification from server
export interface ServerMessage {
  title: string
  version: string
  text: string
  duration: number
  operations: DialogOperation[]
}

// EHunterService - callbacks for platform control
export interface EHunterService {
  showEHunterView: (show: boolean) => void
}

// AppConfig
export interface AppConfig {
  version: string
  email: string
  homePage: string
  updateServer: string[]
}

// Image loading modes
export enum ImgLoadMode {
  FAST = 'FAST',
  ORIGIN = 'ORIGIN',
  CHANGE_SOURCE = 'CHANGE_SOURCE',
}
