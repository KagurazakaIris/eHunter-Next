import * as tags from '@/types/tags'
import { useAlbumViewStore } from '@/stores/album-view'
import { useI18nStore } from '@/stores/i18n'

const STORAGE_KEY = 'eHunterSettings'
const STORAGE_VERSION_KEY = 'eHunterSettingsVersion'
const CURRENT_VERSION = '3.0'

interface SettingItem {
  eventName?: string
  val: any
}

interface Settings {
  [key: string]: SettingItem
}

// Mapping from setting eventName to Pinia store action
function dispatchToStore(eventName: string, val: any) {
  const albumStore = useAlbumViewStore()
  const i18nStore = useI18nStore()

  const actionMap: Record<string, (val: any) => void> = {
    setAlbumWidth: (v) => albumStore.setAlbumWidth(v),
    toggleThumbView: (v) => albumStore.toggleThumbView(v),
    setLoadNum: (v) => albumStore.setLoadNum(v),
    setVolumeSize: (v) => albumStore.setVolumeSize(v),
    setBookScreenAnimation: (v) => albumStore.setBookScreenAnimation(v),
    setBookPagination: (v) => albumStore.setBookPagination(v),
    setReadingMode: (v) => albumStore.setReadingMode(v),
    setBookDirection: (v) => albumStore.setBookDirection(v),
    setBookScreenSize: (v) => albumStore.setBookScreenSize(v),
    toggleTopBar: (v) => albumStore.toggleTopBar(v),
    toggleMoreSettings: (v) => albumStore.toggleMoreSettings(v),
    setReverseFlip: (v) => albumStore.setReverseFlip(v),
    setAutoFlipFrequency: (v) => albumStore.setAutoFlipFrequency(v),
    toggleThumbViewInBook: (v) => albumStore.toggleThumbViewInBook(v),
    setWheelSensitivity: (v) => albumStore.setWheelSensitivity(v),
    setWheelDirection: (v) => albumStore.setWheelDirection(v),
    setScrolledPageMargin: (v) => albumStore.setScrolledPageMargin(v),
    setOddEven: (v) => albumStore.setOddEven(v),
    setAutoReload: (v) => albumStore.setAutoReload(v),
    setString: (v) => i18nStore.setLang(v),
  }

  const action = actionMap[eventName]
  if (action) {
    action(val)
  }
}

function getDefaultSettings(): Settings {
  return {
    albumWidth: { eventName: 'setAlbumWidth', val: 80 },
    toggleEHunter: { val: true },
    toggleThumbView: { eventName: 'toggleThumbView', val: true },
    loadNum: { eventName: 'setLoadNum', val: 3 },
    volumeSize: { eventName: 'setVolumeSize', val: 50 },
    showBookScreenAnimation: { eventName: 'setBookScreenAnimation', val: false },
    showBookPagination: { eventName: 'setBookPagination', val: true },
    readingMode: { eventName: 'setReadingMode', val: 0 },
    bookDirection: { eventName: 'setBookDirection', val: 0 },
    bookScreenSize: { eventName: 'setBookScreenSize', val: 2 },
    lang: { eventName: 'setString', val: tags.LANG_EN },
    updateTime: { val: 0 },
    firstOpen: { val: true },
    firstOpenBookMode: { val: true },
    showTopBar: { eventName: 'toggleTopBar', val: true },
    isNormalMode: { val: true },
    version: { val: '' },
    showMoreSettings: { eventName: 'toggleMoreSettings', val: false },
    reverseFlip: { eventName: 'setReverseFlip', val: false },
    autoFlipFrequency: { eventName: 'setAutoFlipFrequency', val: 10 },
    showThumbViewInBook: { eventName: 'toggleThumbViewInBook', val: false },
    wheelSensitivity: { eventName: 'setWheelSensitivity', val: 100 },
    wheelDirection: { eventName: 'setWheelDirection', val: false },
    scrolledPageMargin: { eventName: 'setScrolledPageMargin', val: 70 },
    oddEven: { eventName: 'setOddEven', val: false },
    autoReload: { eventName: 'setAutoReload', val: false },
  }
}

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw)
    }
  } catch {
    // ignore parse errors
  }
  return getDefaultSettings()
}

function saveSettings(settings: Settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
}

function migrate() {
  const storedVersion = localStorage.getItem(STORAGE_VERSION_KEY)
  localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_VERSION)
  if (storedVersion !== CURRENT_VERSION) {
    const settings = loadSettings()
    const defaults = getDefaultSettings()
    // Add new settings that don't exist yet
    for (const key in defaults) {
      if (!settings.hasOwnProperty(key)) {
        settings[key] = defaults[key]
      }
    }
    saveSettings(settings)
  }
}

async function setSettingItem(key: string, val: any) {
  const settings = loadSettings()
  if (!settings.hasOwnProperty(key)) {
    settings[key] = getDefaultSettings()[key]
  }
  settings[key].val = val
  saveSettings(settings)
  if (settings[key].eventName) {
    dispatchToStore(settings[key].eventName!, val)
  }
}

async function getSettingItem(key: string): Promise<any> {
  const settings = loadSettings()
  if (settings.hasOwnProperty(key)) {
    return settings[key].val
  }
  return getDefaultSettings()[key]?.val
}

// Initialize: run migration and sync all settings to Pinia stores
export function initSettings() {
  migrate()
  const settings = loadSettings()
  for (const key in settings) {
    if (settings[key].eventName) {
      dispatchToStore(settings[key].eventName!, settings[key].val)
    }
  }
}

// Public API - setters
export const setAlbumWidth = (val: number) => setSettingItem('albumWidth', val)
export const toggleEHunter = (val: boolean) => setSettingItem('toggleEHunter', val)
export const toggleThumbView = (val: boolean) => setSettingItem('toggleThumbView', val)
export const setLoadNum = (val: number) => setSettingItem('loadNum', val)
export const setVolumeSize = (val: number) => setSettingItem('volumeSize', val)
export const setBookScreenAnimation = (val: boolean) => setSettingItem('showBookScreenAnimation', val)
export const setBookPagination = (val: boolean) => setSettingItem('showBookPagination', val)
export const setReadingMode = (val: number) => setSettingItem('readingMode', val)
export const setBookDirection = (val: number) => setSettingItem('bookDirection', val)
export const setBookScreenSize = (val: number) => setSettingItem('bookScreenSize', val)
export const setLang = (val: string) => setSettingItem('lang', val)
export const setUpdateTime = (val: number) => setSettingItem('updateTime', val)
export const setFirstOpen = (val: boolean) => setSettingItem('firstOpen', val)
export const setFirstOpenBookMode = (val: boolean) => setSettingItem('firstOpenBookMode', val)
export const setShowTopBar = (val: boolean) => setSettingItem('showTopBar', val)
export const setNormalMode = (val: boolean) => setSettingItem('isNormalMode', val)
export const setVersion = (val: string) => setSettingItem('version', val)
export const setShowMoreSettings = (val: boolean) => setSettingItem('showMoreSettings', val)
export const setReverseFlip = (val: boolean) => setSettingItem('reverseFlip', val)
export const setAutoFlipFrequency = (val: number) => setSettingItem('autoFlipFrequency', val)
export const setShowThumbViewInBook = (val: boolean) => setSettingItem('showThumbViewInBook', val)
export const setWheelSensitivity = (val: number) => setSettingItem('wheelSensitivity', val)
export const setWheelDirection = (val: boolean) => setSettingItem('wheelDirection', val)
export const setScrolledPageMargin = (val: number) => setSettingItem('scrolledPageMargin', val)
export const setOddEven = (val: boolean) => setSettingItem('oddEven', val)
export const setAutoReload = (val: boolean) => setSettingItem('autoReload', val)

// Public API - getters
export const getAlbumWidth = () => getSettingItem('albumWidth')
export const getEHunterStatus = () => getSettingItem('toggleEHunter')
export const getThumbViewStatus = () => getSettingItem('toggleThumbView')
export const getLoadNum = () => getSettingItem('loadNum')
export const getVolumeSize = () => getSettingItem('volumeSize')
export const getBookScreenAnimation = () => getSettingItem('showBookScreenAnimation')
export const getBookPagination = () => getSettingItem('showBookPagination')
export const getReadingMode = () => getSettingItem('readingMode')
export const getBookDirection = () => getSettingItem('bookDirection')
export const getBookScreenSize = () => getSettingItem('bookScreenSize')
export const getLang = () => getSettingItem('lang')
export const getUpdateTime = () => getSettingItem('updateTime')
export const getFirstOpen = () => getSettingItem('firstOpen')
export const getFirstOpenBookMode = () => getSettingItem('firstOpenBookMode')
export const getShowTopBar = () => getSettingItem('showTopBar')
export const getNormalMode = () => getSettingItem('isNormalMode')
export const getVersion = () => getSettingItem('version')
export const getShowMoreSettings = () => getSettingItem('showMoreSettings')
export const getReverseFlip = () => getSettingItem('reverseFlip')
export const getAutoFlipFrequency = () => getSettingItem('autoFlipFrequency')
export const getShowThumbViewInBook = () => getSettingItem('showThumbViewInBook')
export const getWheelSensitivity = () => getSettingItem('wheelSensitivity')
export const getWheelDirection = () => getSettingItem('wheelDirection')
export const getScrolledPageMargin = () => getSettingItem('scrolledPageMargin')
export const getOddEven = () => getSettingItem('oddEven')
export const getAutoReload = () => getSettingItem('autoReload')
