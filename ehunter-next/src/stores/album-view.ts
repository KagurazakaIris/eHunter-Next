import { defineStore } from 'pinia'
import { computed, reactive } from 'vue'
import * as tags from '@/types/tags'

export const useAlbumViewStore = defineStore('albumView', () => {
  // State
  const curIndex = reactive({ val: 0, updater: '' })
  const readingMode = reactive({ value: 1 }) // 0: scroll, 1: book
  const volumeSize = reactive({ value: 10 })
  const volumePreloadCount = reactive({ value: 2 })
  const topBarHeight = reactive({ value: 40 })
  const thumb = reactive({ width: 150, thumbView: true })
  const album = reactive({
    width: 80,
    toggleSyncScroll: true,
    showTopBar: true,
    loadNum: 3,
    scrolledPageMargin: 70,
    autoReload: false,
  })
  const book = reactive({
    bookIndex: 0,
    screenSize: 2,
    showBookScreenAnimation: false,
    showBookPagination: true,
    direction: 0, // 0: RTL, 1: LTR
    reverseFlip: false,
    autoFlip: false,
    autoFlipFrequency: 10,
    showThumbViewInBook: false,
    wheelSensitivity: 100,
    wheelDirection: false,
    oddEven: false,
  })
  const showMoreSettings = reactive({ value: false })

  // Getters
  const albumWidth = computed(() => album.width)
  const thumbWidth = computed(() => thumb.width)
  const showThumbView = computed(() => thumb.thumbView)
  const showTopBar = computed(() => album.showTopBar)
  const loadNum = computed(() => album.loadNum)
  const scrolledPageMargin = computed(() => album.scrolledPageMargin)
  const autoReload = computed(() => album.autoReload)

  const curVolume = computed(() => {
    const remainder = curIndex.val % volumeSize.value
    return (curIndex.val - remainder) / volumeSize.value
  })

  const volFirstIndex = computed(() => curVolume.value * volumeSize.value)

  const bookIndex = computed(() => {
    if (curIndex.val <= book.screenSize - 2) {
      return 0
    } else {
      const num = curIndex.val + 2
      const remainder = num % book.screenSize
      if (remainder === 0) {
        return (num - (num % book.screenSize)) / book.screenSize - 1
      } else {
        return (num - (num % book.screenSize)) / book.screenSize
      }
    }
  })

  const bookLoadNum = computed(() => Math.ceil(album.loadNum / book.screenSize))

  const bookScreenSize = computed(() => book.screenSize)
  const bookDirection = computed(() => book.direction)
  const showBookScreenAnimation = computed(() => book.showBookScreenAnimation)
  const showBookPagination = computed(() => book.showBookPagination)
  const reverseFlip = computed(() => book.reverseFlip)
  const autoFlip = computed(() => book.autoFlip)
  const autoFlipFrequency = computed(() => book.autoFlipFrequency)
  const showThumbViewInBook = computed(() => book.showThumbViewInBook)
  const wheelSensitivity = computed(() => book.wheelSensitivity)
  const wheelDirection = computed(() => book.wheelDirection)
  const oddEven = computed(() => book.oddEven)

  // Actions
  function setIndex(val: number, updater: string) {
    curIndex.val = val
    curIndex.updater = updater
    // Also update bookIndex in book state
    if (curIndex.val <= book.screenSize - 2) {
      book.bookIndex = 0
    } else {
      const num = curIndex.val + 2
      const remainder = num % book.screenSize
      if (remainder === 0) {
        book.bookIndex = (num - (num % book.screenSize)) / book.screenSize - 1
      } else {
        book.bookIndex = (num - (num % book.screenSize)) / book.screenSize
      }
    }
  }

  function setAlbumWidth(width: number) {
    album.width = width
  }

  function toggleThumbView(show: boolean) {
    thumb.thumbView = show
  }

  function toggleTopBar(show: boolean) {
    album.showTopBar = show
  }

  function setLoadNum(num: number) {
    album.loadNum = num
  }

  function setVolumeSize(num: number) {
    volumeSize.value = num
    curIndex.val = 0
    curIndex.updater = tags.UPDATER_TOP_BAR
  }

  function setBookIndex(index: number) {
    const i = index * book.screenSize - 1
    curIndex.val = i < 0 ? 0 : i
    curIndex.updater = tags.UPDATER_BOOK_VIEW
  }

  function setReadingMode(mode: number) {
    readingMode.value = mode
  }

  function setBookScreenAnimation(show: boolean) {
    book.showBookScreenAnimation = show
  }

  function setBookPagination(show: boolean) {
    book.showBookPagination = show
  }

  function setBookDirection(mode: number) {
    book.direction = mode
  }

  function setBookScreenSize(num: number) {
    book.screenSize = num
  }

  function toggleMoreSettings(show: boolean) {
    showMoreSettings.value = show
  }

  function setReverseFlip(val: boolean) {
    book.reverseFlip = val
  }

  function setAutoFlip(val: boolean) {
    book.autoFlip = val
  }

  function setAutoFlipFrequency(val: number) {
    book.autoFlipFrequency = val
  }

  function toggleThumbViewInBook(val: boolean) {
    book.showThumbViewInBook = val
  }

  function setWheelSensitivity(val: number) {
    book.wheelSensitivity = val
  }

  function setWheelDirection(val: boolean) {
    book.wheelDirection = val
  }

  function setScrolledPageMargin(val: number) {
    album.scrolledPageMargin = val
  }

  function setOddEven(val: boolean) {
    book.oddEven = val
  }

  function setAutoReload(val: boolean) {
    album.autoReload = val
  }

  return {
    // State
    curIndex,
    readingMode,
    volumeSize,
    volumePreloadCount,
    topBarHeight,
    thumb,
    album,
    book,
    showMoreSettings,
    // Getters
    albumWidth,
    thumbWidth,
    showThumbView,
    showTopBar,
    loadNum,
    scrolledPageMargin,
    curVolume,
    volFirstIndex,
    bookIndex,
    bookLoadNum,
    bookScreenSize,
    bookDirection,
    showBookScreenAnimation,
    showBookPagination,
    reverseFlip,
    autoFlip,
    autoFlipFrequency,
    showThumbViewInBook,
    wheelSensitivity,
    wheelDirection,
    oddEven,
    autoReload,
    // Actions
    setIndex,
    setAlbumWidth,
    toggleThumbView,
    toggleTopBar,
    setLoadNum,
    setVolumeSize,
    setBookIndex,
    setReadingMode,
    setBookScreenAnimation,
    setBookPagination,
    setBookDirection,
    setBookScreenSize,
    toggleMoreSettings,
    setReverseFlip,
    setAutoFlip,
    setAutoFlipFrequency,
    toggleThumbViewInBook,
    setWheelSensitivity,
    setWheelDirection,
    setScrolledPageMargin,
    setOddEven,
    setAutoReload,
  }
})
