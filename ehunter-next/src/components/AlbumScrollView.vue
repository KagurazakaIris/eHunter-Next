<template>
  <div class="album-scroll-view">
    <div class="preload">
      <img :src="src" width="100" height="144" v-for="src of preloadImgs" :key="src">
    </div>
    <!-- scroll view -->
    <div
        ref="scrollViewRef"
        class="scroll-view"
        v-if="props.imgPageInfos.length > 0"
        @scroll="onScroll">
        <h1>{{ title }}</h1>
        <div class="pagination-wrap" v-if="volumeSum !== 1">
            <Pagination
                :total="volumeSum"
                :current="curVolume"
                @select="selectVol"
            />
        </div>
        <div
            class="page-container"
            ref="pageContainerRefs"
            v-for="(imgPageInfo, i) of volImgPageInfos"
            :key="imgPageInfo.id"
            :style="{
              width: `${widthScale}%`,
              'padding-bottom': `${widthScale * (imgPageInfo.preciseHeightOfWidth ? imgPageInfo.preciseHeightOfWidth : imgPageInfo.heightOfWidth)}%`,
              margin: `${scrolledPageMargin}px auto`
            }">
            <PageView
                :index="imgPageInfo.index"
                :active="nearbyArray.indexOf(toAlbumIndex(i)) > -1"
                :albumId="albumId"
                @update="updateImgPageInfo"
                :data="imgPageInfo"
            />
        </div>
        <div class="pagination-wrap" v-if="volumeSum !== 1">
            <Pagination
                :total="volumeSum"
                :current="curVolume"
                @select="selectVol"
            />
        </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, inject, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { storeToRefs } from 'pinia'
import { useAlbumViewStore } from '@/stores/album-view'
import { AlbumService } from '@/services/AlbumService'
import * as SettingService from '@/services/SettingService'
import type { ImgPageInfo } from '@/types'
import {
  UPDATER_SCROLL_VIEW, UPDATER_KEYBOARD, UPDATER_TOP_BAR
} from '@/types/tags'
import { log } from '@/utils/Logger'
import PageView from './PageView.vue'
import Pagination from '@/components/ui/Pagination.vue'

const SCROLL_VIEW_VOL = 'SCROLL_VIEW_VOL'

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
  curIndex: centerIndex,
  albumWidth: widthScale,
  loadNum,
  volumeSize,
  volFirstIndex,
  curVolume,
  volumePreloadCount,
  showMoreSettings,
  showTopBar,
  scrolledPageMargin,
} = storeToRefs(store)

const scrollViewRef = ref<HTMLElement | null>(null)
const pageContainerRefs = ref<HTMLElement[]>([])
const scrollTop = ref(0)
const preloadImgs = ref<string[]>([])
let scrollStopTimer: ReturnType<typeof setTimeout> | null = null

const realCurIndex = computed(() => {
  return albumService.getRealCurIndexInfo(props.pageCount, centerIndex.value)
})

const nearbyArray = computed(() => {
  const cur = realCurIndex.value.val
  const ln = loadNum.value
  const start = Math.max(0, cur - ln)
  const end = Math.min(props.imgPageInfos.length - 1, cur + ln)
  const arr: number[] = []
  for (let i = start; i <= end; i++) {
    arr.push(i)
  }
  return arr
})

const volImgPageInfos = computed(() => {
  return props.imgPageInfos.slice(volFirstIndex.value, volFirstIndex.value + volumeSize.value.value)
})

const volumeSum = computed(() => {
  return Math.ceil(props.pageCount / volumeSize.value.value)
})

function toAlbumIndex(i: number): number {
  return volFirstIndex.value + i
}

function toVolIndex(i: number): number {
  return i - volFirstIndex.value
}

function smoothScrollTo(container: HTMLElement, target: number, duration: number) {
  const start = container.scrollTop
  const change = target - start
  const startTime = performance.now()
  function animate(currentTime: number) {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    const eased = progress < 0.5
      ? 2 * progress * progress
      : -1 + (4 - 2 * progress) * progress
    container.scrollTop = start + change * eased
    if (progress < 1) {
      requestAnimationFrame(animate)
    }
  }
  requestAnimationFrame(animate)
}

function onScroll() {
  if (scrollStopTimer) {
    clearTimeout(scrollStopTimer)
  }
  scrollStopTimer = setTimeout(() => {
    if (scrollViewRef.value) {
      scrollTop.value = scrollViewRef.value.scrollTop
    }
  }, 150)
}

function selectVol(index: number) {
  const newIndex = index * volumeSize.value.value
  store.setIndex(newIndex, SCROLL_VIEW_VOL)
}

async function preload(index: number) {
  if (preloadImgs.value.length === volumePreloadCount.value.value) {
    preloadImgs.value = []
  }
  const result = await albumService.getImgSrc(index)
  if (!(result instanceof Error) && typeof result !== 'string') {
    preloadImgs.value.push((result as ImgPageInfo).src)
  }
}

function preloadVolume() {
  if (volumeSum.value > curVolume.value + 1) {
    const volLastIndex = volFirstIndex.value + volumeSize.value.value - 1
    for (let i = 1; i <= volumePreloadCount.value.value; i++) {
      if (props.pageCount - 1 >= volLastIndex + i) {
        preload(volLastIndex + i)
      }
    }
    log('Album', 'preload volume')
  }
}

async function changeTopBar(val: boolean) {
  if (await SettingService.getShowTopBar()) {
    store.toggleTopBar(val)
  }
}

function watchKeyboard(e: KeyboardEvent) {
  if (e.metaKey || e.ctrlKey) {
    return
  }
  switch (e.key) {
    case 'ArrowLeft':
    case 'a':
      if (centerIndex.value.val !== 0) {
        store.setIndex(centerIndex.value.val - 1, UPDATER_KEYBOARD)
      }
      break
    case 'ArrowRight':
    case 'd':
      if (centerIndex.value.val !== props.pageCount - 1) {
        store.setIndex(centerIndex.value.val + 1, UPDATER_KEYBOARD)
      }
      break
    case 'Shift':
      SettingService.setShowMoreSettings(!showMoreSettings.value.value)
      break
    case 'Escape':
      store.toggleTopBar(!showTopBar.value)
      break
  }
}

function updateImgPageInfo(index: number, newImgPageInfo: ImgPageInfo) {
  // Vue 3 reactivity: direct assignment works
  props.imgPageInfos[index] = newImgPageInfo
}

// Watch centerIndex for scroll sync
watch(centerIndex, async () => {
  if (realCurIndex.value.updater !== UPDATER_SCROLL_VIEW && pageContainerRefs.value.length > 0 && scrollViewRef.value) {
    if (realCurIndex.value.val === volFirstIndex.value) {
      smoothScrollTo(scrollViewRef.value, 0, 1000)
    } else {
      await nextTick()
      const containers = pageContainerRefs.value
      const volIdx = toVolIndex(realCurIndex.value.val)
      if (containers[volIdx]) {
        smoothScrollTo(scrollViewRef.value, containers[volIdx].offsetTop - 100, 1000)
      }
    }
  }
  // preload next volume when at end of current volume
  if (centerIndex.value.val === volFirstIndex.value + volumeSize.value.value - 1) {
    preloadVolume()
  }
}, { deep: true })

// Watch scrollTop to track current page
watch(scrollTop, () => {
  const containers = pageContainerRefs.value
  if (!containers || containers.length === 0) return

  const sorted = [...containers].sort((a, b) => a.offsetTop - b.offsetTop)
  let index: number

  if (scrollTop.value !== 0) {
    const reversed = [...sorted].reverse()
    const found = reversed.find(item => item.offsetTop <= scrollTop.value + window.innerHeight)
    const result = found ? sorted.indexOf(found) : -1
    const volIdx = result === -1 ? containers.length - 1 : result
    index = volIdx + volFirstIndex.value
  } else {
    index = volFirstIndex.value
  }

  if (index !== realCurIndex.value.val) {
    store.setIndex(index, UPDATER_SCROLL_VIEW)
  }
})

// Lifecycle
setTimeout(() => store.setIndex(realCurIndex.value.val, SCROLL_VIEW_VOL), 200)
document.addEventListener('keydown', watchKeyboard)

onBeforeUnmount(() => {
  document.removeEventListener('keydown', watchKeyboard)
})
</script>

<style lang="scss" scoped>
.album-scroll-view {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    > .preload {
        position: absolute;
        top: 0;
        left: 0;
        width: 200px;
        height: 144px;
        z-index: -10;
        opacity: 0;
    }
    > .scroll-view {
        height: 100%;
        width: 100%;
        overflow-y: auto;
        overflow-x: hidden;
        h1 {
            color: #c9cacf;
            padding: 10px 20px;
            font-size: 18px;
            text-align: center;
            margin-top: 60px;
        }
        > .pagination-wrap {
            display: flex;
            justify-content: center;
            margin: 15px 0;
        }
        .page-container {
            transition: all 0.3s ease;
            height: 0;
            position: relative;
            &:first-of-type {
                margin-top: 35px;
            }
            &:last-of-type {
                margin-bottom: 35px;
            }
        }
    }
}
</style>
