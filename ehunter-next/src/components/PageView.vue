<template>
<section class="page-view" ref="pageRef" @click="onClickBg">
    <div class="layer preview-layer" :style="previewStyle"></div>
    <div class="layer loading-layer">
        <h6 class="index">{{ index + 1 }}</h6>
        <article class="loading-info-panel" v-if="active">
            <transition name="slide-fade">
                <p class="loading-info" v-if="curLoadStatus !== STATE_LOADED" @click.stop>
                    <span class="text">{{ loadingInfo }}</span>
                    <span class="operation">
                        <FlatButton
                            class="no-margin"
                            :label="string.originImg"
                            type="positive"
                            v-if="albumService.supportOriginImg()"
                            @click="getNewImgSrc(MODE_ORIGIN)"
                        />
                        <FlatButton
                            :label="string.refresh"
                            type="positive"
                            @click="getNewImgSrc()"
                        />
                        <FlatButton
                            :label="string.refreshByOtherSource"
                            type="positive"
                            v-if="albumService.supportImgChangeSource()"
                            @click="getNewImgSrc(MODE_CHANGE_SOURCE)"
                        />
                    </span>
                </p>
            </transition>
        </article>
    </div>
    <div class="layer img-layer">
        <img
            class="album-item"
            v-if="active && imgPageInfo.src"
            :src="imgPageInfo.src"
            @load="onLoaded"
            @error="onFailLoad">
    </div>
</section>
</template>

<script setup lang="ts">
import { ref, computed, watch, inject, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { storeToRefs } from 'pinia'
import { useI18nStore } from '@/stores/i18n'
import { useAlbumViewStore } from '@/stores/album-view'
import { AlbumService } from '@/services/AlbumService'
import type { ImgPageInfo, PreviewThumbnailStyle } from '@/types'
import {
  STATE_WAITING, STATE_LOADING, STATE_LOADED, STATE_ERROR,
  MODE_FAST, MODE_ORIGIN, MODE_CHANGE_SOURCE, ERROR_NO_ORIGIN
} from '@/types/tags'
import { log } from '@/utils/Logger'
import FlatButton from '@/components/ui/FlatButton.vue'

const props = defineProps<{
  data: ImgPageInfo
  index: number
  active: boolean
  albumId: string
  onClick?: () => void
}>()

const emit = defineEmits<{
  (e: 'update', index: number, newImgPageInfo: ImgPageInfo): void
}>()

const albumService = inject<AlbumService>('albumService')!
const i18nStore = useI18nStore()
const albumStore = useAlbumViewStore()
const { string } = storeToRefs(i18nStore)
const { autoReload } = storeToRefs(albumStore)

const pageRef = ref<HTMLElement | null>(null)
const imgPageInfo = ref<ImgPageInfo & { isFirstLoad?: boolean }>({ ...JSON.parse(JSON.stringify(props.data)), isFirstLoad: true })
const reloadTimes = ref(0)
const message = ref('')
const curLoadStatus = ref(STATE_WAITING)
const previewStyle = ref<Record<string, string> | PreviewThumbnailStyle>({})

let resizeObserver: ResizeObserver | null = null
let autoReloadTimer: ReturnType<typeof setTimeout> | null = null
const AUTO_RELOAD_DELAY = 3000

const loadingInfo = computed(() => {
  const s = string.value
  const reloadInfo = reloadTimes.value ? `[${s.reload}-${reloadTimes.value}] ` : ''
  if (message.value) {
    return reloadInfo + message.value
  }
  switch (curLoadStatus.value) {
    case STATE_ERROR:
      return reloadInfo + s.loadingImgFailed
    case STATE_LOADED:
      return reloadInfo + s.imgLoaded
    case STATE_WAITING:
      return reloadInfo + s.waiting
    case STATE_LOADING:
    default:
      return reloadInfo + s.loadingImg
  }
})

async function getImgSrc() {
  if (curLoadStatus.value !== STATE_LOADING) {
    const newImgPageInfoOrErr = await albumService.getImgSrc(props.index, MODE_FAST)
    if (newImgPageInfoOrErr instanceof Error) {
      console.error('getImgSrc', newImgPageInfoOrErr)
      return
    }
    if (imgPageInfo.value.src !== (newImgPageInfoOrErr as ImgPageInfo).src) {
      imgPageInfo.value = newImgPageInfoOrErr as ImgPageInfo & { isFirstLoad?: boolean }
      emit('update', props.index, newImgPageInfoOrErr as ImgPageInfo)
    }
    curLoadStatus.value = STATE_LOADING
  }
}

async function getNewImgSrc(mode?: string) {
  reloadTimes.value++
  message.value = ''
  imgPageInfo.value = { ...imgPageInfo.value, src: '' }
  curLoadStatus.value = STATE_LOADING
  const newImgPageInfoOrErr = await albumService.getNewImgSrc(props.index, mode)
  if (!(newImgPageInfoOrErr instanceof Error)) {
    await nextTick()
    await new Promise(resolve => setTimeout(resolve, 300))
    imgPageInfo.value = newImgPageInfoOrErr as ImgPageInfo & { isFirstLoad?: boolean }
    emit('update', props.index, newImgPageInfoOrErr as ImgPageInfo)
  } else {
    switch ((newImgPageInfoOrErr as Error).message) {
      case ERROR_NO_ORIGIN:
        message.value = string.value.noOriginalImg
        break
      default:
        message.value = string.value.loadingFailed
    }
  }
}

function onFailLoad(e: Event) {
  e.preventDefault()
  if (imgPageInfo.value.src) {
    curLoadStatus.value = STATE_ERROR
    log('LOADING', 'loading image failed')
    if (imgPageInfo.value.isFirstLoad) {
      imgPageInfo.value.isFirstLoad = false
      log('LOADING', 'reloading image')
      // First failure: try change source if supported, otherwise fast retry
      if (albumService.supportImgChangeSource()) {
        getNewImgSrc(MODE_CHANGE_SOURCE)
      } else {
        getNewImgSrc(MODE_FAST)
      }
    } else if (autoReload.value) {
      log('LOADING', 'auto reloading image with source change')
      autoReloadTimer = setTimeout(() => {
        if (curLoadStatus.value === STATE_ERROR) {
          // Auto reload always tries change source when supported (server may be down)
          if (albumService.supportImgChangeSource()) {
            getNewImgSrc(MODE_CHANGE_SOURCE)
          } else {
            getNewImgSrc()
          }
        }
      }, AUTO_RELOAD_DELAY)
    }
  }
}

function onLoaded() {
  curLoadStatus.value = STATE_LOADED
}

function onClickBg() {
  if (props.onClick) {
    props.onClick()
  }
}

watch(() => props.active, (val) => {
  if (val) {
    getImgSrc()
  }
})

// Initialize: if already active, begin loading
if (props.active) {
  getImgSrc()
}

onMounted(async () => {
  const pageDiv = pageRef.value
  if (!pageDiv) return

  const resizeCallback = async () => {
    const width = pageDiv.offsetWidth
    const height = pageDiv.offsetHeight
    try {
      const thumbInfo = await albumService.getThumbInfo(props.index)
      const style = await albumService.getPreviewThumbnailStyle(props.index, imgPageInfo.value, thumbInfo, width, height)
      if (typeof style === 'string') {
        // parse inline style string
        previewStyle.value = {}
      } else {
        previewStyle.value = style
      }
    } catch {
      // ignore thumbnail style errors
    }
  }
  resizeCallback()
  resizeObserver = new ResizeObserver(() => {
    resizeCallback()
  })
  resizeObserver.observe(pageDiv)
})

onBeforeUnmount(() => {
  if (resizeObserver) {
    resizeObserver.disconnect()
  }
  if (autoReloadTimer) {
    clearTimeout(autoReloadTimer)
  }
})
</script>

<style lang="scss" scoped>
div,
span {
    display: flex;
}

.page-view {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    right: 0;
    transition: all 0.3s ease;
    overflow: hidden;
    > .layer {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
    }

    > .preview-layer {
        overflow: hidden;
        background-color: black;
        background-repeat: no-repeat;
        &:after {
            display: block;
            content: '';
            position: absolute;
            top: 0;
            bottom: 0;
            left: 0;
            right: 0;
            background: rgba(0, 0, 0, 0.5);
        }
    }

    > .loading-layer {
        box-shadow: inset 0px 0px 0px 5px rgba(255, 255, 255, 0.03);
        > .index {
            position: absolute;
            color: rgba(255, 255, 255, 0.05);
            font-weight: bolder;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 80px;
            margin: 0;
        }
        > .loading-info-panel {
            position: absolute;
            top: calc(50% + 80px);
            left: 50%;
            transform: translate(-50%, -50%);
            color: rgba(255, 255, 255, 0.6);
            font-size: 14px;
            z-index: 1;
            .loading-info {
                padding: 20px;
                display: flex;
                align-items: center;
                flex-direction: column;
                > .operation {
                    margin-top: 2px;
                    > .no-margin {
                        margin-left: 0;
                    }
                }
            }
        }
    }

    > .img-layer {
        > .album-item {
            width: inherit;
            min-width: inherit;
            height: inherit;
        }
    }
}

.slide-fade-enter-active,
.slide-fade-leave-active {
    transition: all 0.2s ease;
}
.slide-fade-enter-from,
.slide-fade-leave-to {
    transform: translateX(10px);
    opacity: 0;
}
</style>
