<template>
    <nav class="top-bar">
        <div class="float-content" :style="floatBtnStyle">
            <transition name="fast-horizontal-fade">
                <CircleIconButton
                    v-if="showTopBar"
                    icon="expand"
                    :title="string.toggleMoreSettings"
                    @click="toggleMoreSettingsClick"
                />
            </transition>
            <CircleIconButton
                icon="menu"
                :title="string.toggleTopBar"
                @click="changeTopBar"
            />
            <CircleIconButton
                icon="close"
                :title="string.closeEHunter"
                @click="closeEHunter"
            />
        </div>
        <div :class="['inner-content', { hide: !showTopBar, 'more-settings': showMoreSettings.value }]" :style="topBarStyle">
            <template v-for="(item, ci) of configuration" :key="item.title + ci">
                <div class="item" v-if="item.show">
                    <span class="label" :title="item.tip">{{ item.title }}:</span>
                    <DropOption
                        v-if="item.type === 'SELECT' || item.type === 'SLIDER_SELECT'"
                        :options="item.list!"
                        :model-value="item.curModelVal"
                        @update:model-value="(val: any) => onDropOptionChange(item, val)"
                    />
                    <PopSlider
                        v-if="item.type === 'SLIDER_SELECT'"
                        ref="popSliderRefs"
                        :model-value="item.slider!.init"
                        :min="item.slider!.min"
                        :max="item.slider!.max"
                        :step="item.slider!.step"
                        @update:model-value="(val: number) => item.slider!.change(val)"
                    />
                    <div v-if="item.type === 'SWITCH'" class="bar-switch">
                        <SimpleSwitch :model-value="item.curVal!" @update:model-value="(val: boolean) => item.change!(val)" />
                    </div>
                </div>
            </template>
            <div class="item less-margin">
                <span class="label icon" title="Change language/切换语言/言語を変更">
                    <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M0 0h24v24H0z" fill="none"/>
                        <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2 0-.68.07-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z"/>
                    </svg>
                :</span>
                <DropOption
                    :options="langList"
                    :model-value="i18nStore.currentLang"
                    @update:model-value="onLangChange"
                />
            </div>
            <div class="item icon-margin">
                <a class="label icon clickable" :title="string.resetTip" @click="resetCache">
                    <svg class="reset" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                        <path d="M12 6v3l4-4-4-4v3c-4.42 0-8 3.58-8 8 0 1.57.46 3.03 1.24 4.26L6.7 14.8c-.45-.83-.7-1.79-.7-2.8 0-3.31 2.69-6 6-6zm6.76 1.74L17.3 9.2c.44.84.7 1.79.7 2.8 0 3.31-2.69 6-6 6v-3l-4 4 4 4v-3c4.42 0 8-3.58 8-8 0-1.57-.46-3.03-1.24-4.26z"/>
                        <path d="M0 0h24v24H0z" fill="none"/>
                    </svg>
                </a>
            </div>
            <div class="item icon-margin">
                <a class="label icon clickable" :title="string.infoTip" @click="showInfoDialog">
                    <svg class="info" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path d="M0 0h24v24H0z" fill="none"/>
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                    </svg>
                </a>
            </div>
            <div class="item">
                <a class="label icon clickable" :title="string.githubTip" target="_blank" href="https://github.com/hanFengSan/eHunter">
                    <svg class="github" version="1.1" viewBox="0 0 16 16">
                        <path fill-rule="evenodd" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"></path>
                    </svg>
                </a>
            </div>
        </div>
    </nav>
</template>

<script setup lang="ts">
import { ref, reactive, computed, inject } from 'vue'
import { storeToRefs } from 'pinia'
import { useAlbumViewStore } from '@/stores/album-view'
import { useI18nStore } from '@/stores/i18n'
import { AlbumService } from '@/services/AlbumService'
import * as SettingService from '@/services/SettingService'
import * as InfoService from '@/services/InfoService'
import type { EHunterService, AppConfig } from '@/types'
import { LANG_EN, LANG_CN, LANG_JP } from '@/types/tags'
import CircleIconButton from '@/components/ui/CircleIconButton.vue'
import DropOption from '@/components/ui/DropOption.vue'
import SimpleSwitch from '@/components/ui/SimpleSwitch.vue'
import PopSlider from '@/components/ui/PopSlider.vue'

const albumService = inject<AlbumService>('albumService')!
const eHunterService = inject<EHunterService>('eHunterService')!
const config = inject<AppConfig>('config')!

const albumStore = useAlbumViewStore()
const i18nStore = useI18nStore()
const { string } = storeToRefs(i18nStore)

const {
  showTopBar,
  topBarHeight,
  albumWidth,
  loadNum,
  showThumbView,
  volumeSize,
  readingMode,
  showBookScreenAnimation,
  showBookPagination,
  bookScreenSize,
  bookDirection,
  showMoreSettings,
  reverseFlip,
  autoFlip,
  autoFlipFrequency,
  showThumbViewInBook,
  wheelSensitivity,
  wheelDirection,
  scrolledPageMargin,
  oddEven,
  autoReload,
} = storeToRefs(albumStore)

const popSliderRefs = ref<InstanceType<typeof PopSlider>[]>([])

const langList = [
  { name: 'English', val: LANG_EN },
  { name: '简体中文', val: LANG_CN },
  { name: '日本語', val: LANG_JP },
]

const floatBtnStyle = computed(() => ({
  height: `${topBarHeight.value.value}px`,
}))

const topBarStyle = computed(() => ({
  height: showMoreSettings.value.value ? `${topBarHeight.value.value * 2}px` : `${topBarHeight.value.value}px`,
}))

interface ConfigItem {
  title: string
  tip: string
  show: boolean
  type: string
  curValTitle?: string
  curVal?: any
  curModelVal?: any
  list?: Array<{ name: string; sname?: string; val: any }>
  select?: (index: number) => void
  change?: (val: any) => void
  customVal?: number
  slider?: {
    active: boolean
    min: number
    max: number
    step: number
    init: any
    isFloat: boolean
    close: () => void
    change: (val: any) => void
  }
}

function onDropOptionChange(item: ConfigItem, val: any) {
  if (item.type === 'SLIDER_SELECT' && val === -1) {
    // Show the pop slider for this item -- find the associated PopSlider ref
    // For simplicity, directly call change with -1 as a signal
    // The PopSlider will be shown via its internal state
    const idx = configuration.value.indexOf(item)
    if (popSliderRefs.value[idx]) {
      popSliderRefs.value[idx].show()
    }
  } else if (item.change) {
    item.change(val)
  }
}

const configuration = computed<ConfigItem[]>(() => {
  const s = string.value
  const rm = readingMode.value.value
  const moreSettings = showMoreSettings.value.value

  const readingModeConfig: ConfigItem = {
    title: s.readingMode,
    tip: s.readingModeTip,
    show: true,
    type: 'SELECT',
    curModelVal: rm,
    list: [{ name: s.scrollMode, val: 0 }, { name: s.bookMode, val: 1 }],
    change: (val) => SettingService.setReadingMode(val),
  }

  const loadNumConfig: ConfigItem = {
    title: s.loadNum,
    tip: s.loadNumTip,
    show: true,
    type: 'SLIDER_SELECT',
    curModelVal: loadNum.value,
    list: [
      { name: '1P', val: 1 }, { name: '2P', val: 2 }, { name: '3P', val: 3 },
      { name: '5P', val: 5 }, { name: '10P', val: 10 }, { name: '20P', val: 20 },
      { name: '30P', val: 30 }, { name: '40P', val: 40 }, { name: '50P', val: 50 },
      { name: '100P', val: 100 }, { name: s.custom, val: -1 },
    ],
    slider: {
      active: false, min: 1, max: 100, step: 1, init: loadNum.value, isFloat: false,
      close: () => {}, change: (val) => SettingService.setLoadNum(val),
    },
    change: (val) => SettingService.setLoadNum(val),
  }

  const widthConfig: ConfigItem = {
    title: s.widthScale,
    tip: s.widthScaleTip,
    show: rm === 0,
    type: 'SLIDER_SELECT',
    curModelVal: albumWidth.value,
    list: [
      { name: '40%', val: 40 }, { name: '50%', val: 50 }, { name: '55%', val: 55 },
      { name: '60%', val: 60 }, { name: '65%', val: 65 }, { name: '70%', val: 70 },
      { name: '75%', val: 75 }, { name: '80%', val: 80 }, { name: '85%', val: 85 },
      { name: '90%', val: 90 }, { name: '95%', val: 95 }, { name: '100%', val: 100 },
      { name: s.custom, val: -1 },
    ],
    slider: {
      active: false, min: 30, max: 100, step: 1, init: albumWidth.value, isFloat: true,
      close: () => {}, change: (val) => SettingService.setAlbumWidth(val),
    },
    change: (val) => SettingService.setAlbumWidth(val),
  }

  const volSizeConfig: ConfigItem = {
    title: s.volSize,
    tip: s.volSizeTip,
    show: rm === 0,
    type: 'SLIDER_SELECT',
    curModelVal: volumeSize.value.value,
    list: [
      { name: '10P', val: 10 }, { name: '20P', val: 20 }, { name: '30P', val: 30 },
      { name: '50P', val: 50 }, { name: '100P', val: 100 }, { name: s.custom, val: -1 },
    ],
    slider: {
      active: false, min: 1, max: 200, step: 1, init: volumeSize.value.value, isFloat: false,
      close: () => {}, change: (val) => SettingService.setVolumeSize(val),
    },
    change: (val) => SettingService.setVolumeSize(val),
  }

  const thumbViewConfig: ConfigItem = {
    title: s.thumbView,
    tip: s.thumbViewTip,
    show: rm === 0 && albumService.supportThumbView(),
    type: 'SWITCH',
    curVal: showThumbView.value,
    change: (val) => SettingService.toggleThumbView(val),
  }

  const screenSizeConfig: ConfigItem = {
    title: s.screenSize,
    tip: s.screenSizeTip,
    show: rm === 1,
    type: 'SLIDER_SELECT',
    curModelVal: bookScreenSize.value,
    list: [
      { name: '1P', val: 1 }, { name: '2P', val: 2 }, { name: '3P', val: 3 },
      { name: '4P', val: 4 }, { name: '5P', val: 5 },
    ],
    slider: {
      active: false, min: 1, max: 10, step: 1, init: bookScreenSize.value, isFloat: false,
      close: () => {}, change: (val) => SettingService.setBookScreenSize(val),
    },
    change: (val) => SettingService.setBookScreenSize(val),
  }

  const bookDirectionConfig: ConfigItem = {
    title: s.bookDirection,
    tip: s.bookDirectionTip,
    show: rm === 1,
    type: 'SELECT',
    curModelVal: bookDirection.value,
    list: [{ name: s.rtl, sname: 'RTL', val: 0 }, { name: s.ltr, sname: 'LTR', val: 1 }],
    change: (val) => SettingService.setBookDirection(val),
  }

  const paginationConfig: ConfigItem = {
    title: s.pagination,
    tip: s.paginationTip,
    show: rm === 1,
    type: 'SWITCH',
    curVal: showBookPagination.value,
    change: (val) => SettingService.setBookPagination(val),
  }

  const oddEvenConfig: ConfigItem = {
    title: s.oddEven,
    tip: s.oddEvenTip,
    show: rm === 1 && moreSettings,
    type: 'SWITCH',
    curVal: oddEven.value,
    change: (val) => albumStore.setOddEven(val),
  }

  const reverseFlipConfig: ConfigItem = {
    title: s.reverseFlip,
    tip: s.reverseFlipTip,
    show: rm === 1 && moreSettings,
    type: 'SWITCH',
    curVal: reverseFlip.value,
    change: (val) => SettingService.setReverseFlip(val),
  }

  const autoFlipConfig: ConfigItem = {
    title: s.autoFlip,
    tip: s.autoFlipTip,
    show: rm === 1 && moreSettings,
    type: 'SWITCH',
    curVal: autoFlip.value,
    change: (val) => albumStore.setAutoFlip(val),
  }

  const autoFlipFrequencyConfig: ConfigItem = {
    title: s.autoFlipFrequency,
    tip: s.autoFlipFrequencyTip,
    show: rm === 1 && moreSettings,
    type: 'SLIDER_SELECT',
    curModelVal: autoFlipFrequency.value,
    list: [
      { name: '3 sec', val: 3 }, { name: '5 sec', val: 5 }, { name: '8 sec', val: 8 },
      { name: '10 sec', val: 10 }, { name: '15 sec', val: 15 }, { name: '20 sec', val: 20 },
      { name: '30 sec', val: 30 }, { name: '45 sec', val: 45 }, { name: '1 min', val: 60 },
      { name: '1 min 30s', val: 90 }, { name: '2 min', val: 120 }, { name: '3 min', val: 180 },
      { name: '5 min', val: 300 }, { name: s.custom, val: -1 },
    ],
    slider: {
      active: false, min: 1, max: 240, step: 1, init: autoFlipFrequency.value, isFloat: false,
      close: () => {}, change: (val) => SettingService.setAutoFlipFrequency(val),
    },
    change: (val) => SettingService.setAutoFlipFrequency(val),
  }

  const thumbViewInBookConfig: ConfigItem = {
    title: s.thumbView,
    tip: s.thumbViewTip,
    show: rm === 1 && moreSettings,
    type: 'SWITCH',
    curVal: showThumbViewInBook.value,
    change: (val) => SettingService.setShowThumbViewInBook(val),
  }

  const wheelSensitivityConfig: ConfigItem = {
    title: s.wheelSensitivity,
    tip: s.wheelSensitivityTip,
    show: rm === 1 && moreSettings,
    type: 'SLIDER_SELECT',
    curModelVal: wheelSensitivity.value,
    list: [
      { name: '10', val: 10 }, { name: '30', val: 30 }, { name: '50', val: 50 },
      { name: '80', val: 80 }, { name: '100', val: 100 }, { name: '120', val: 120 },
      { name: '150', val: 150 }, { name: '170', val: 170 }, { name: '200', val: 200 },
      { name: '220', val: 220 }, { name: '250', val: 250 }, { name: s.custom, val: -1 },
    ],
    slider: {
      active: false, min: 1, max: 240, step: 1, init: wheelSensitivity.value, isFloat: false,
      close: () => {}, change: (val) => SettingService.setWheelSensitivity(val),
    },
    change: (val) => SettingService.setWheelSensitivity(val),
  }

  const wheelDirectionConfig: ConfigItem = {
    title: s.wheelDirection,
    tip: s.wheelDirectionTip,
    show: rm === 1 && moreSettings,
    type: 'SWITCH',
    curVal: wheelDirection.value,
    change: (val) => SettingService.setWheelDirection(val),
  }

  const scrolledPageMarginConfig: ConfigItem = {
    title: s.pageMargin,
    tip: s.pageMarginTip,
    show: rm === 0 && moreSettings,
    type: 'SLIDER_SELECT',
    curModelVal: scrolledPageMargin.value,
    list: [
      { name: '0px', val: 0 }, { name: '30px', val: 30 }, { name: '70px', val: 70 },
      { name: '100px', val: 100 }, { name: '150px', val: 150 }, { name: s.custom, val: -1 },
    ],
    slider: {
      active: false, min: 0, max: 300, step: 1, init: scrolledPageMargin.value, isFloat: true,
      close: () => {}, change: (val) => SettingService.setScrolledPageMargin(val),
    },
    change: (val) => SettingService.setScrolledPageMargin(val),
  }

  const autoReloadConfig: ConfigItem = {
    title: s.autoReload,
    tip: s.autoReloadTip,
    show: true,
    type: 'SWITCH',
    curVal: autoReload.value,
    change: (val) => SettingService.setAutoReload(val),
  }

  return [
    readingModeConfig,
    widthConfig,
    loadNumConfig,
    volSizeConfig,
    thumbViewConfig,
    screenSizeConfig,
    bookDirectionConfig,
    paginationConfig,
    oddEvenConfig,
    reverseFlipConfig,
    autoFlipConfig,
    autoFlipFrequencyConfig,
    thumbViewInBookConfig,
    wheelDirectionConfig,
    wheelSensitivityConfig,
    scrolledPageMarginConfig,
    autoReloadConfig,
  ]
})

async function onLangChange(val: any) {
  await SettingService.setLang(val)
  InfoService.showInstruction(config)
}

function changeTopBar() {
  SettingService.setShowTopBar(!showTopBar.value)
}

function closeEHunter() {
  SettingService.toggleEHunter(false)
  eHunterService.showEHunterView(false)
}

function showInfoDialog() {
  InfoService.showInstruction(config)
}

function resetCache() {
  localStorage.clear()
  window.location.reload()
}

function toggleMoreSettingsClick() {
  SettingService.setShowMoreSettings(!showMoreSettings.value.value)
}
</script>

<style lang="scss" scoped>
$accent_color: #28af60;

div {
    display: flex;
}

.top-bar {
    width: 100%;
    padding: 0;
    margin: 0;
    background: transparent;
    position: relative;
    > .float-content {
        position: absolute;
        top: 0;
        right: 0;
        display: flex;
        align-items: center;
        z-index: 10;
    }

    > .inner-content {
        color: white;
        display: flex;
        flex-grow: 1;
        background: $accent_color;
        font-size: 14px;
        transition: all 0.4s cubic-bezier(0.62, -0.62, 0.28, 1.55);
        overflow: hidden;
        align-items: center;
        > .item {
            margin-left: 18px;
            position: relative;
            height: 40px;
            display: flex;
            align-items: center;
            &.less-margin {
                margin-left: 10px;
            }
            &.icon-margin {
                margin-left: 15px;
            }
            > .label {
                display: flex;
                align-items: center;
                font-size: 14px;
                margin: auto;
                white-space: nowrap;
                cursor: default;
                &.icon {
                    > svg {
                        fill: white;
                        height: 18px;
                        width: 18px;
                        &.reset {
                            height: 18px;
                            width: 18px;
                        }
                        &.info {
                            height: 20px;
                            width: 20px;
                        }
                        &.github {
                            height: 17px;
                            width: 17px;
                        }
                    }
                }
                &.clickable {
                    cursor: pointer;
                }
            }
        }
        &.hide {
            transform: translateY(-100%);
        }
        &.more-settings {
            flex-wrap: wrap;
            align-content: flex-start;
            padding-right: 120px;
        }
    }
}

.bar-switch {
    margin-left: 6px;
}

.fast-horizontal-fade-enter-active,
.fast-horizontal-fade-leave-active {
    transition: all 0.4s ease;
}
.fast-horizontal-fade-enter-from,
.fast-horizontal-fade-leave-to {
    transform: translateX(20%);
    opacity: 0;
}
</style>
