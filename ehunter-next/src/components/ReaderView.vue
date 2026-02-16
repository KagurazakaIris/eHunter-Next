<template>
<div class="reader-view">
    <!-- top bar view -->
    <TopBar class="top-bar" />
    <!-- panel view -->
    <div class="panel">
        <h4 class="location">{{ location }}</h4>
        <div class="full-screen" :title="string.fullScreen" @click="fullscreen">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M0 0h24v24H0z" fill="none"/>
                <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z"/>
            </svg>
        </div>
    </div>
    <transition name="slow-horizontal-fade">
        <AlbumScrollView
            class="content scroll-mode"
            v-if="readingMode.value === 0"
            :pageCount="pageCount"
            :curPageNum="curPageNum"
            :title="title"
            :imgPageInfos="imgPageInfos"
            :albumId="albumId"
        />
    </transition>
    <transition name="slow-vertical-fade">
        <AlbumBookView
            class="content book-mode"
            v-if="readingMode.value === 1"
            :pageCount="pageCount"
            :curPageNum="curPageNum"
            :title="title"
            :imgPageInfos="imgPageInfos"
            :albumId="albumId"
        />
    </transition>
</div>
</template>

<script setup lang="ts">
import { computed, inject } from 'vue'
import { storeToRefs } from 'pinia'
import { useAlbumViewStore } from '@/stores/album-view'
import { useI18nStore } from '@/stores/i18n'
import { AlbumService } from '@/services/AlbumService'
import type { ImgPageInfo } from '@/types'
import { UPDATER_READER_VIEW } from '@/types/tags'
import AlbumScrollView from './AlbumScrollView.vue'
import AlbumBookView from './AlbumBookView.vue'
import TopBar from './TopBar.vue'

const props = defineProps<{
  pageCount: number
  curPageNum: number
  title: string
  imgPageInfos: ImgPageInfo[]
  albumId: string
}>()

const albumService = inject<AlbumService>('albumService')!
const albumStore = useAlbumViewStore()
const i18nStore = useI18nStore()
const { string } = storeToRefs(i18nStore)
const { curIndex, readingMode, bookIndex, bookScreenSize } = storeToRefs(albumStore)

// Set initial page index
albumStore.setIndex(props.curPageNum - 1, UPDATER_READER_VIEW)

const location = computed(() => {
  const bookScreenCount = albumService.getBookScreenCount(props.pageCount, bookScreenSize.value)
  switch (readingMode.value.value) {
    case 0:
      return `${curIndex.value.val + 1} / ${props.pageCount}`
    case 1:
      return `${bookIndex.value + 1} / ${bookScreenCount}`
    default:
      return ''
  }
})

function fullscreen() {
  const elem = document.querySelector('.vue-container') || document.documentElement
  if (document.fullscreenElement) {
    document.exitFullscreen?.()
  } else {
    elem.requestFullscreen?.()
  }
}
</script>

<style lang="scss" scoped>
div {
    display: flex;
}

.reader-view {
    position: relative;
    flex-direction: column;
    align-items: center;
    > .top-bar {
        position: absolute;
        z-index: 10;
        left: 0;
        top: 0;
        width: 100%;
    }
    > .panel {
        display: flex;
        align-items: center;
        justify-content: center;
        position: absolute;
        bottom: 2vh;
        right: 2vh;
        z-index: 10;
        opacity: 0.5;
        transition: all 0.2s ease;
        &:hover {
            opacity: 1;
        }
        > .location {
            color: rgba(255, 255, 255, 0.7);
            display: inline-block;
            font-size: 16px;
            line-height: 16px;
            margin-top: 2px;
        }
        > .full-screen {
            cursor: pointer;
            margin-left: 5px;
            > svg {
                fill: rgba(255, 255, 255, 0.7);
                width: 26px;
                height: 26px;
            }
        }
    }

    > .content {
        position: absolute;
        left: 0;
        top: 0;
        height: 100%;
        width: 100%;
    }
}

.slow-horizontal-fade-enter-active,
.slow-horizontal-fade-leave-active {
    transition: all 0.8s ease;
}
.slow-horizontal-fade-enter-from,
.slow-horizontal-fade-leave-to {
    transform: translateX(20%);
    opacity: 0;
}

.slow-vertical-fade-enter-active,
.slow-vertical-fade-leave-active {
    transition: all 0.8s ease;
}
.slow-vertical-fade-enter-from,
.slow-vertical-fade-leave-to {
    transform: translate(-20%, 20%);
    opacity: 0;
}
</style>
