<template>
<section class="album-book-view">
    <div
        :class="['screen', { animation: showBookScreenAnimation, rtl: bookDirection === 0 }]"
        v-for="screen in activeScreens"
        :style="getScreenStyle(screen)"
        :key="screenKey(screen)">
        <div
            class="page-container"
            v-for="(page, i) in screen"
            :style="getPageStyle(page)"
            :key="page.id">
            <PageView
                v-if="page.type === TYPE_NORMAL"
                :index="page.imgPageInfo.index"
                :active="true"
                :albumId="albumId"
                :onClick="getPageClickAction(i)"
                @update="updateImgPageInfo"
                :data="page.imgPageInfo"
            />
            <div class="page start-page" v-if="page.type === TYPE_START" @click="getPageClickAction(i)()">
                <div :class="['ehunter-tag', { left: bookDirection === 1 }]">
                    EHUNTER
                </div>
                <h1>{{ title }}</h1>
            </div>
            <div class="page end-page" v-if="page.type === TYPE_END" @click="getPageClickAction(i)()">
                <div :class="['ehunter-tag', { left: bookDirection === 0 }]">
                    EHUNTER
                </div>
                <h1>END</h1>
            </div>
        </div>
    </div>
    <transition name="center-horizontal-fade">
        <div v-if="showBookPagination" class="bottom-pagination">
            <Pagination
                :total="screens.length"
                :current="bookIndex"
                @select="selectBookIndex"
            />
        </div>
    </transition>
</section>
</template>

<script setup lang="ts">
import { ref, computed, watch, inject, onMounted, onBeforeUnmount } from 'vue'
import { storeToRefs } from 'pinia'
import { useAlbumViewStore } from '@/stores/album-view'
import { AlbumService } from '@/services/AlbumService'
import * as SettingService from '@/services/SettingService'
import * as InfoService from '@/services/InfoService'
import type { ImgPageInfo } from '@/types'
import PageView from './PageView.vue'
import Pagination from '@/components/ui/Pagination.vue'

const TYPE_NORMAL = 'TYPE_NORMAL'
const TYPE_START = 'TYPE_START'
const TYPE_END = 'TYPE_END'
const ID_START = 'ID_START'
const ID_END = 'ID_END'

interface BookPage {
  id: string | number
  type: string
  imgPageInfo: ImgPageInfo | { heightOfWidth: number; preciseHeightOfWidth?: number }
}

const props = defineProps<{
  pageCount: number
  curPageNum: number
  title: string
  imgPageInfos: ImgPageInfo[]
  albumId: string
}>()

const albumService = inject<AlbumService>('albumService')!
const store = useAlbumViewStore()
const {
  bookScreenSize,
  bookIndex,
  showTopBar,
  topBarHeight,
  bookLoadNum,
  showBookScreenAnimation,
  bookDirection,
  showBookPagination,
  reverseFlip,
  autoFlip,
  autoFlipFrequency,
  showMoreSettings,
  showThumbViewInBook,
  thumbWidth,
  wheelDirection,
  wheelSensitivity,
  oddEven,
} = storeToRefs(store)

const appSize = ref({ height: 0, width: 0 })
let autoFlipTimer: ReturnType<typeof setInterval> | undefined
let vueContainer: HTMLElement | null = null
let resizeTimeoutId: ReturnType<typeof setTimeout> | undefined
let _wheelDeltaYUp = 0
let _wheelDeltaYDown = 0
let _wheelDeltaYUpTimer: ReturnType<typeof setTimeout> | undefined
let _wheelDeltaYDownTimer: ReturnType<typeof setTimeout> | undefined

const screenSize = computed(() => {
  const height = appSize.value.height - (showTopBar.value ? topBarHeight.value.value : 0)
  const width = appSize.value.width - (showThumbViewInBook.value ? thumbWidth.value : 0)
  return {
    height,
    width,
    screenRatio: width > 0 ? height / width : 1,
  }
})

const pages = computed<BookPage[]>(() => {
  const result: BookPage[] = [
    ...props.imgPageInfos.map(i => ({
      id: i.id,
      type: TYPE_NORMAL,
      imgPageInfo: i,
    })),
    { id: ID_END, type: TYPE_END, imgPageInfo: { heightOfWidth: 1.45 } },
  ]
  if (!oddEven.value) {
    result.unshift({ id: ID_START, type: TYPE_START, imgPageInfo: { heightOfWidth: 1.45 } })
  }
  return result
})

const screens = computed(() => {
  const _pages = pages.value.concat()
  const pageList: BookPage[][] = []
  while (_pages.length > 0) {
    pageList.push(_pages.splice(0, bookScreenSize.value))
  }
  return pageList
})

const activeScreens = computed(() => {
  const begin = bookIndex.value - bookLoadNum.value
  return screens.value.slice(begin >= 0 ? begin : 0, bookIndex.value + bookLoadNum.value)
})

const pageSizes = computed(() => {
  const sizes: Array<{ id: string | number; height: number; width: number }> = []
  for (const pageGroup of screens.value) {
    let maxPageRatio = pageGroup.reduce((max, i) => {
      const how = (i.imgPageInfo as any).preciseHeightOfWidth
        ? (i.imgPageInfo as any).preciseHeightOfWidth
        : i.imgPageInfo.heightOfWidth
      return how > max ? how : max
    }, 0)
    const pagesRatio = maxPageRatio / pageGroup.length
    let width: number
    if (pagesRatio >= screenSize.value.screenRatio) {
      width = screenSize.value.height / maxPageRatio
    } else {
      width = screenSize.value.width / pageGroup.length
    }
    pageGroup.forEach(page => {
      const how = (page.imgPageInfo as any).preciseHeightOfWidth
        ? (page.imgPageInfo as any).preciseHeightOfWidth
        : page.imgPageInfo.heightOfWidth
      sizes.push({
        id: page.id,
        height: width * how,
        width,
      })
    })
  }
  return sizes
})

function getAppSize() {
  if (!vueContainer) {
    vueContainer = document.querySelector('.vue-container') || document.documentElement
  }
  return {
    height: vueContainer.offsetHeight,
    width: vueContainer.offsetWidth,
  }
}

function getScreenStyle(screen: BookPage[]) {
  const style: Record<string, string> = {}
  const index = screens.value.indexOf(screen)
  if (index < bookIndex.value) {
    style.left = '-100%'
  } else if (index > bookIndex.value) {
    style.left = '100%'
  }
  style['padding-top'] = showTopBar.value ? `${topBarHeight.value.value}px` : 'initial'
  return style
}

function getPageStyle(page: BookPage) {
  const pageSize = pageSizes.value.find(i => i.id === page.id)
  if (pageSize) {
    return { height: `${pageSize.height}px`, width: `${pageSize.width}px` }
  }
  return {}
}

function prevPage() {
  if (bookIndex.value > 0) {
    store.setBookIndex(bookIndex.value - 1)
  }
}

function nextPage(isAuto = false) {
  if (bookIndex.value < screens.value.length - 1) {
    store.setBookIndex(bookIndex.value + 1)
  }
  if (!isAuto && autoFlip.value) {
    restartAutoFlip()
  }
}

function getPageClickAction(index: number): () => void {
  if (bookScreenSize.value === 1) {
    return () => nextPage()
  } else if (index === 0) {
    return reverseFlip.value ? () => nextPage() : () => prevPage()
  } else if (index === bookScreenSize.value - 1) {
    return reverseFlip.value ? () => prevPage() : () => nextPage()
  } else {
    return () => {}
  }
}

function watchKeyboard(e: KeyboardEvent) {
  if (e.metaKey || e.ctrlKey) {
    return
  }
  switch (e.key) {
    case 'ArrowLeft':
    case 'a':
      prevPage()
      break
    case 'ArrowRight':
    case 'd':
    case ' ':
      nextPage()
      break
    case 'Shift':
      SettingService.setShowMoreSettings(!showMoreSettings.value.value)
      break
    case 'Escape':
      SettingService.setShowTopBar(!showTopBar.value)
      break
  }
}

function watchWheel(e: WheelEvent) {
  let wheelDeltaY = e.deltaY !== undefined ? -e.deltaY : (e as any).wheelDeltaY
  if (typeof wheelDeltaY === 'undefined') {
    wheelDeltaY = -e.deltaY
  }
  if (e.metaKey || e.ctrlKey || wheelDeltaY === 0) {
    return
  }

  let action = wheelDeltaY > 0 ? prevPage : () => nextPage()
  if (wheelDirection.value) {
    action = wheelDeltaY > 0 ? () => nextPage() : prevPage
  }

  if (wheelDeltaY > 0) {
    _wheelDeltaYUp += Math.abs(wheelDeltaY)
    window.clearTimeout(_wheelDeltaYUpTimer)
    _wheelDeltaYUpTimer = window.setTimeout(() => {
      _wheelDeltaYUp = 0
    }, 100)
    if (_wheelDeltaYUp > wheelSensitivity.value) {
      _wheelDeltaYUp = 0
      action()
    }
  } else {
    _wheelDeltaYDown += Math.abs(wheelDeltaY)
    window.clearTimeout(_wheelDeltaYDownTimer)
    _wheelDeltaYDownTimer = window.setTimeout(() => {
      _wheelDeltaYDown = 0
    }, 100)
    if (_wheelDeltaYDown > wheelSensitivity.value) {
      _wheelDeltaYDown = 0
      action()
    }
  }
}

function watchResize() {
  window.clearTimeout(resizeTimeoutId)
  resizeTimeoutId = window.setTimeout(() => {
    appSize.value = getAppSize()
  }, 250)
}

function selectBookIndex(index: number) {
  store.setBookIndex(index)
  if (autoFlip.value) {
    restartAutoFlip()
  }
}

async function checkInstructions() {
  if (await SettingService.getFirstOpenBookMode()) {
    InfoService.showBookInstruction()
    SettingService.setFirstOpenBookMode(false)
  }
}

function screenKey(screen: BookPage[]): string {
  return screen.reduce((sum, i) => sum + String(i.id), '')
}

function restartAutoFlip() {
  stopAutoFlip()
  autoFlipTimer = window.setInterval(() => {
    nextPage(true)
  }, autoFlipFrequency.value * 1000)
}

function stopAutoFlip() {
  if (autoFlipTimer) {
    window.clearInterval(autoFlipTimer)
    autoFlipTimer = undefined
  }
}

function updateImgPageInfo(index: number, newImgPageInfo: ImgPageInfo) {
  props.imgPageInfos[index] = newImgPageInfo
}

// Watch autoFlip
watch(autoFlip, () => {
  if (autoFlip.value) {
    restartAutoFlip()
  } else {
    stopAutoFlip()
  }
})

watch(autoFlipFrequency, () => {
  if (autoFlip.value) {
    restartAutoFlip()
  }
})

// Lifecycle
appSize.value = getAppSize()
window.addEventListener('resize', watchResize)
document.addEventListener('keydown', watchKeyboard)
document.addEventListener('wheel', watchWheel, { passive: true })
checkInstructions()

onBeforeUnmount(() => {
  window.removeEventListener('resize', watchResize)
  document.removeEventListener('keydown', watchKeyboard)
  document.removeEventListener('wheel', watchWheel)
  if (autoFlip.value) {
    stopAutoFlip()
    store.setAutoFlip(false)
  }
})
</script>

<style lang="scss" scoped>
div {
    display: flex;
}

.album-book-view {
    flex-direction: column;
    position: relative;
    overflow: hidden;
    display: flex;
    > .screen {
        box-sizing: border-box;
        width: 100%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        position: absolute;
        top: 0;
        left: 0;
        transition: padding 0.3s ease;
        &.animation {
            transition: left 0.5s ease, padding 0.3s ease;
        }
        &.rtl {
            flex-direction: row-reverse;
        }
        > .page-container {
            position: relative;
            transition: all 0.3s ease;
            user-select: none;
            > .page {
                background: #1a1a1a;
                display: flex;
                flex: 1;
                align-self: stretch;
                overflow: hidden;
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                > .ehunter-tag {
                    position: absolute;
                    right: 8vh;
                    bottom: 8vh;
                    padding: 1vh 10vh;
                    background: rgba(76, 175, 80, 0.3);
                    color: rgba(255, 255, 255, 0.5);
                    font-size: 1.8vh;
                    transform-origin: center;
                    transform: translate(50%, 50%) rotate(-45deg);
                    &.left {
                        left: 7vh;
                        right: initial;
                        transform: translate(-50%, 50%) rotate(45deg);
                    }
                }
                &.start-page {
                    position: relative;
                    justify-content: center;
                    > h1 {
                        font-size: 4vh;
                        font-weight: lighter;
                        margin: 40% 20px;
                        text-align: left;
                        color: rgba(255, 255, 255, 0.7);
                    }
                }
                &.end-page {
                    position: relative;
                    justify-content: center;
                    align-items: center;
                    > h1 {
                        color: rgba(255, 255, 255, 0.4);
                        font-size: 6vh;
                        padding-bottom: 20%;
                    }
                }
            }
        }
    }

    > .bottom-pagination {
        position: absolute;
        bottom: 5%;
        left: 50%;
        transform: translateX(-50%);
        display: flex;
        background: rgba(50, 50, 50, 0.8);
        border-radius: 3px;
        padding: 4px 8px;
        opacity: 0.5;
        box-shadow: 1px 1px 5px 1px rgba(0, 0, 0, 0.1);
        transition: all 0.3s ease;
        z-index: 5;
        &:hover {
            opacity: 1;
        }
    }
}

.center-horizontal-fade-enter-active,
.center-horizontal-fade-leave-active {
    transition: all 0.8s ease;
}
.center-horizontal-fade-enter-from,
.center-horizontal-fade-leave-to {
    transform: translateX(-40%) !important;
    opacity: 0 !important;
}
</style>
