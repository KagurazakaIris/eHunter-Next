<template>
    <aside class="thumb-content">
        <div class="thumb-scroll-view" ref="scrollViewRef">
            <div class="header">
                <span class="app-name">EHUNTER</span>
            </div>
            <div class="indicator" :style="{ top: `${160 * (realCurIndex.val - effectiveVolFirstIndex)}px` }"></div>
            <div
                class="thumb-container"
                @click="select(toAlbumIndex(i))"
                v-for="(item, i) of volThumbs"
                :key="item.id"
                ref="thumbContainerRefs">
                <template v-if="(readingMode.value === 0 && showThumbView) || (readingMode.value === 1 && showThumbViewInBook)">
                    <div class="thumb spirit-mode" v-if="item.mode === 0" :style="getSpriteStyle(item)"></div>
                    <div class="thumb img-mode" v-if="item.mode === 1" :style="{ background: `transparent url(${item.src}) no-repeat`, 'background-size': 'contain' }"></div>
                </template>
                <div class="hover-mask"></div>
                <div class="index">{{ toAlbumIndex(i) + 1 }}</div>
            </div>
        </div>
    </aside>
</template>

<script setup lang="ts">
import { ref, computed, watch, inject, nextTick } from 'vue'
import { storeToRefs } from 'pinia'
import { useAlbumViewStore } from '@/stores/album-view'
import { AlbumService } from '@/services/AlbumService'
import type { ThumbInfo } from '@/types'
import { UPDATER_THUMB_VIEW } from '@/types/tags'

const props = defineProps<{
  thumbInfos: ThumbInfo[]
  pageCount: number
}>()

const albumService = inject<AlbumService>('albumService')!
const store = useAlbumViewStore()
const {
  curIndex: centerIndex,
  volumeSize,
  volFirstIndex: _volFirstIndex,
  readingMode,
  showThumbView,
  showThumbViewInBook,
} = storeToRefs(store)

const scrollViewRef = ref<HTMLElement | null>(null)
const thumbContainerRefs = ref<HTMLElement[]>([])

const effectiveVolFirstIndex = computed(() => {
  if (readingMode.value.value === 0) {
    return _volFirstIndex.value
  }
  // book mode: show all pages (single volume)
  return 0
})

const volThumbs = computed(() => {
  if (readingMode.value.value === 0) {
    return props.thumbInfos.slice(effectiveVolFirstIndex.value, effectiveVolFirstIndex.value + volumeSize.value.value)
  }
  // book mode: all thumbs
  return props.thumbInfos
})

const realCurIndex = computed(() => {
  return albumService.getRealCurIndexInfo(props.pageCount, centerIndex.value)
})

function select(index: number) {
  store.setIndex(index, UPDATER_THUMB_VIEW)
}

function toAlbumIndex(i: number): number {
  return effectiveVolFirstIndex.value + i
}

function toVolIndex(i: number): number {
  return i - effectiveVolFirstIndex.value
}

function getSpriteStyle(item: ThumbInfo): string {
  if (item.height > item.width) {
    return `${item.style}; height: ${item.height}px; width: ${item.width}px; transform: scale(${144 / item.height}); position: absolute;`
  } else {
    return `${item.style}; height: ${item.height}px; width: ${item.width}px; transform: scale(${100 / item.width}); position: absolute;`
  }
}

function scrollTo(element: HTMLElement, position: number, duration: number) {
  const start = element.scrollTop
  const change = position - start
  const startTime = performance.now()

  function animate(currentTime: number) {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)
    // ease in-out
    const eased = progress < 0.5
      ? 2 * progress * progress
      : -1 + (4 - 2 * progress) * progress
    element.scrollTop = start + change * eased
    if (progress < 1) {
      requestAnimationFrame(animate)
    }
  }
  requestAnimationFrame(animate)
}

watch(centerIndex, () => {
  if (realCurIndex.value.updater !== UPDATER_THUMB_VIEW) {
    nextTick(() => {
      const containers = thumbContainerRefs.value
      if (!containers || !scrollViewRef.value) return

      if (realCurIndex.value.val !== effectiveVolFirstIndex.value && containers.length > 0) {
        const sorted = [...containers].sort((a, b) => a.offsetTop - b.offsetTop)
        const volIdx = toVolIndex(realCurIndex.value.val)
        if (sorted[volIdx]) {
          scrollTo(scrollViewRef.value, sorted[volIdx].offsetTop, 1000)
        }
      } else {
        scrollTo(scrollViewRef.value, 0, 1000)
      }
    })
  }
}, { deep: true })
</script>

<style lang="scss" scoped>
$thumb-view-width: 150px;
$thumb-view-height: 160px;
$thumb-view-margin: 5px;
$thumb-width: 100px;
$header-height: 50px;
$header-bg: #2c2c2c;
$indicator_color: #4CAF50;
$body_bg: #333333;

.thumb-content {
    position: relative;
    .thumb-scroll-view {
        position: relative;
        background: #2a2a2a;
        height: 100%;
        display: inline-block;
        width: $thumb-view-width;
        overflow-y: auto;
        overflow-x: hidden;
        &::-webkit-scrollbar {
            width: 0;
        }
        > .header {
            position: relative;
            height: $header-height;
            background: $header-bg;
            > .app-name {
                color: white;
                font-weight: bolder;
                font-size: 18px;
                display: block;
                position: absolute;
                white-space: nowrap;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
            }
        }
        .thumb-container {
            position: relative;
            width: $thumb-view-width;
            padding: $thumb-view-margin 0;
            margin: 0;
            height: $thumb-view-height;
            text-align: center;
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            cursor: pointer;
            > .thumb {
                display: block;
                width: $thumb-width;
                height: calc($thumb-width * 144 / 100);
                transition: all 0.5s ease;
            }
            > .index {
                display: none;
            }
            &:hover {
                > .hover-mask {
                    position: absolute;
                    top: 0;
                    right: 0;
                    left: 0;
                    bottom: 0;
                    background: rgba($indicator_color, 0.2);
                }
                > .index {
                    position: absolute;
                    display: block;
                    font-weight: bolder;
                    font-size: 40px;
                    color: rgba($body_bg, 0.8);
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    z-index: 20;
                    user-select: none;
                    cursor: default;
                }
            }
        }
        .indicator {
            position: absolute;
            box-sizing: border-box;
            margin-top: $header-height;
            height: $thumb-view-height;
            left: 0;
            top: 0;
            right: 0;
            background: rgba($indicator_color, 0.3);
            border-left: 3px solid rgba($indicator_color, 0.5);
            border-right: 3px solid rgba($indicator_color, 0.5);
            transition: all 0.5s ease;
            z-index: 10;
            pointer-events: none;
        }
    }
}
</style>
