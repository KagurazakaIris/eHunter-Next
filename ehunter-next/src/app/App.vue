<template>
  <div class="app normalize">
    <transition name="loading-horizontal-fade">
      <LoadingView v-if="!isDone && !isFailed" class="loading-view" />
    </transition>
    <transition name="slow-horizontal-fade">
      <div class="failed-view" v-if="isFailed">
        <h4>{{ string.loadingFailedAndRefresh }}</h4>
        <article>
          <p>{{ string.failedMsg }}: {{ failedMsg }}</p>
          <p>{{ string.version }}: {{ config.version }}</p>
          <p>{{ string.ContractAuthor }}: Create issue on {{ config.homePage }} or email {{ config.email }}</p>
        </article>
      </div>
    </transition>
    <template v-if="isDone">
      <transition name="slow-horizontal-fade">
        <ThumbScrollView
          v-if="supportThumbView"
          class="thumb-column"
          :style="thumbStyle"
          :thumbInfos="thumbInfos"
          :pageCount="pageCount"
        />
      </transition>
      <transition name="slow-horizontal-fade">
        <ReaderView
          class="reader-column"
          :pageCount="pageCount"
          :curPageNum="curPageNum"
          :title="title"
          :imgPageInfos="imgPageInfos"
          :albumId="albumId"
        />
      </transition>
    </template>
    <ModalManager class="modal" />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, inject, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useAlbumViewStore } from '@/stores/album-view'
import { useI18nStore } from '@/stores/i18n'
import { AlbumService } from '@/services/AlbumService'
import * as SettingService from '@/services/SettingService'
import * as InfoService from '@/services/InfoService'
import type { EHunterService, AppConfig, ImgPageInfo, ThumbInfo } from '@/types'
import { LANG_CN, LANG_JP } from '@/types/tags'
import ThumbScrollView from '@/components/ThumbScrollView.vue'
import ReaderView from '@/components/ReaderView.vue'
import ModalManager from '@/components/ModalManager.vue'
import LoadingView from '@/components/LoadingView.vue'

const albumService = inject<AlbumService>('albumService')!
const eHunterService = inject<EHunterService>('eHunterService')!
const config = inject<AppConfig>('config')!

const albumStore = useAlbumViewStore()
const i18nStore = useI18nStore()
const { string } = storeToRefs(i18nStore)
const { showThumbView, thumbWidth, readingMode, showThumbViewInBook } = storeToRefs(albumStore)

const pageCount = ref(0)
const curPageNum = ref(0)
const title = ref('')
const imgPageInfos = ref<ImgPageInfo[]>([])
const thumbInfos = ref<ThumbInfo[]>([])
const albumId = ref('')
const isDone = ref(false)
const isFailed = ref(false)
const failedMsg = ref('')
const supportThumbView = ref(false)

const thumbStyle = computed(() => {
  if (supportThumbView.value) {
    if (readingMode.value.value === 0 && showThumbView.value) {
      return ''
    } else if (readingMode.value.value === 1 && showThumbViewInBook.value) {
      return ''
    }
  }
  return { 'margin-left': `${-thumbWidth.value}px` }
})

async function checkInstructions() {
  if (await SettingService.getFirstOpen()) {
    const lang = navigator.language.toLowerCase()
    if (lang.includes('zh')) {
      await SettingService.setLang(LANG_CN)
    } else if (lang.includes('jp')) {
      await SettingService.setLang(LANG_JP)
    }
    // No longer show instruction dialog on first open
    setTimeout(() => SettingService.setFirstOpen(false), 2000)
  }
}

async function checkVersion() {
  await new Promise(resolve => setTimeout(resolve, 5000))
  InfoService.checkUpdate(config)
  InfoService.checkNewVersion(config)
}

// Load album data on creation
Promise.all([
  albumService.getPageCount(),
  albumService.getCurPageNum(),
  albumService.getTitle(),
  albumService.getImgPageInfos(),
  albumService.getThumbInfos(),
  albumService.getAlbumId(),
]).then(
  (values) => {
    pageCount.value = values[0]
    curPageNum.value = values[1]
    title.value = values[2]
    imgPageInfos.value = values[3]
    thumbInfos.value = values[4]
    albumId.value = values[5]
    supportThumbView.value = albumService.supportThumbView()
    isDone.value = true
  },
  (reason) => {
    console.error('[Ehunter init error]', reason)
    failedMsg.value = String(reason)
    isFailed.value = true
  }
)

checkInstructions()
// checkVersion() - disabled: no startup dialogs
</script>

<style lang="scss">
$change_mode_time: 0.8s;
$fast_change_mode_time: 0.4s;
$general_animation_time: 0.2s;

.app {
    font-family: PingFang SC, Microsoft YaHei, Arial, Hiragino Sans GB, Heiti SC, Droid Sans,
        WenQuanYi Micro Hei, sans-serif !important;
    display: flex;
    height: 100%;
    text-align: initial;
    background: #333333;
    > .loading-view {
        position: absolute;
        top: 0;
        left: 0;
        bottom: 0;
        right: 0;
        z-index: 1;
    }

    > .failed-view {
        display: flex;
        flex: 1;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        > h4 {
            color: #ffffff;
            text-align: center;
            text-transform: uppercase;
            font-size: 20px;
        }
        > article {
            > p {
                font-size: 12px;
                color: #eeeeee;
            }
        }
    }

    > .thumb-column {
        transition: all $change_mode_time ease;
        &.hide {
            margin: -100%;
        }
    }
    > .reader-column {
        flex: 1;
    }
    > .modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 100;
        overflow-y: auto;
    }

    section,
    header,
    nav {
        display: flex;
    }

    p {
        padding: 0;
    }

    h1,
    h2,
    h3,
    h4,
    h5,
    h6 {
        margin: 0;
    }

    .clickable {
        cursor: pointer;
    }

    .no-select {
        user-select: none;
    }

    .tips {
        position: relative;
        &:hover {
            &:after {
                content: attr(title-content);
                position: absolute;
                top: -110%;
                left: 50%;
                transform: translate(-50%, 0);
                font-size: 12px;
                white-space: nowrap;
                padding: 4px 6px 5px 6px;
                border-radius: 2px;
                min-width: 50px;
                text-align: center;
                background: rgba(0, 0, 0, 0.8);
                box-shadow: 0 1px 6px rgba(0, 0, 0, 0.117647), 0 1px 4px rgba(0, 0, 0, 0.117647);
                color: white;
            }
        }
        &.tips-down {
            &:hover {
                &:after {
                    top: 130%;
                }
            }
        }
        &.tips-right {
            &:hover {
                &:after {
                    left: -10%;
                    transform: initial;
                }
            }
        }
        &.tips-left {
            &:hover {
                &:after {
                    right: -20%;
                    left: initial;
                    transform: initial;
                }
            }
        }
    }

    // Transition effects
    .slide-fade-enter-active,
    .slide-fade-leave-active {
        transition: all $general_animation_time ease;
    }
    .slide-fade-enter-from,
    .slide-fade-leave-to {
        transform: translateX(10px);
        opacity: 0;
    }

    .center-horizontal-fade-enter-active,
    .center-horizontal-fade-leave-active {
        transition: all $change_mode_time ease;
    }
    .center-horizontal-fade-enter-from,
    .center-horizontal-fade-leave-to {
        transform: translateX(-40%) !important;
        opacity: 0 !important;
    }

    .slow-horizontal-fade-enter-active,
    .slow-horizontal-fade-leave-active {
        transition: all $change_mode_time ease;
    }
    .slow-horizontal-fade-enter-from,
    .slow-horizontal-fade-leave-to {
        transform: translateX(20%);
        opacity: 0;
    }

    .loading-horizontal-fade-enter-active,
    .loading-horizontal-fade-leave-active {
        transition: all 0.5s ease;
    }
    .loading-horizontal-fade-enter-from,
    .loading-horizontal-fade-leave-to {
        transform: translateX(20%);
        opacity: 0;
    }

    .fast-horizontal-fade-enter-active,
    .fast-horizontal-fade-leave-active {
        transition: all $fast_change_mode_time ease;
    }
    .fast-horizontal-fade-enter-from,
    .fast-horizontal-fade-leave-to {
        transform: translateX(20%);
        opacity: 0;
    }

    .slow-vertical-fade-enter-active,
    .slow-vertical-fade-leave-active {
        transition: all $change_mode_time ease;
    }
    .slow-vertical-fade-enter-from,
    .slow-vertical-fade-leave-to {
        transform: translate(-20%, 20%);
        opacity: 0;
    }

    .slow-opacity-fade-enter-active,
    .slow-opacity-fade-leave-active {
        transition: all 0.3s ease;
    }
    .slow-opacity-fade-enter-from,
    .slow-opacity-fade-leave-to {
        opacity: 0;
    }

    .vertical-list-enter-active,
    .vertical-list-leave-active {
        transition: all 0.5s;
    }
    .vertical-list-enter-from,
    .vertical-list-leave-to {
        opacity: 0;
        transform: translateY(10%);
    }
}
</style>
