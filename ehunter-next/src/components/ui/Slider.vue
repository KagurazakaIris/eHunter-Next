<template>
  <div
    class="slider"
    @mousedown="handleMouseDown"
    @click="handleClick"
    ref="sliderRef"
  >
    <div class="track"></div>
    <div class="fill" :style="{ width: fillScale + '%' }"></div>
    <div
      class="thumb"
      :style="{
        left: fillScale + '%',
        width: isHolding ? '15px' : undefined,
        height: isHolding ? '15px' : undefined,
      }"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onUnmounted } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: number
    min: number
    max: number
    step?: number
  }>(),
  {
    step: 1,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

const sliderRef = ref<HTMLDivElement | null>(null)
const val = ref(props.modelValue)
const isHolding = ref(false)
const oldMouseX = ref(0)
const oldVal = ref(0)
const widthRatio = ref(0)

const stepPrecision = computed(() => {
  const s = String(props.step)
  const dotIndex = s.indexOf('.')
  if (dotIndex === -1) return 0
  return s.length - dotIndex - 1
})

const fillScale = computed(() => {
  return ((val.value - props.min) / (props.max - props.min)) * 100
})

watch(
  () => props.modelValue,
  (newVal) => {
    val.value = newVal
  }
)

function getWidthRatio(): number {
  if (!sliderRef.value) return 1
  return sliderRef.value.offsetWidth / (props.max - props.min)
}

function getValByStep(x: number): number {
  for (let i = props.min; i <= props.max; i += props.step) {
    if (i > x) {
      if (i === props.min) {
        return Number(i.toFixed(stepPrecision.value))
      } else {
        return Number((i - props.step).toFixed(stepPrecision.value))
      }
    }
  }
  return props.max
}

function onChange(x: number) {
  if (x > props.max) {
    val.value = getValByStep(props.max)
  } else {
    val.value = getValByStep(x < props.min ? props.min : x)
  }
  emit('update:modelValue', val.value)
}

function handleClick(e: MouseEvent) {
  const x = props.min + e.offsetX / getWidthRatio()
  onChange(x)
}

function handleMouseDown(e: MouseEvent) {
  isHolding.value = true
  handleClick(e)
  oldMouseX.value = e.clientX
  oldVal.value = val.value
  widthRatio.value = getWidthRatio()
  document.addEventListener('mousemove', handleMouseMove)
  document.addEventListener('mouseup', handleMouseUp)
  e.preventDefault()
}

function handleMouseMove(e: MouseEvent) {
  if (isHolding.value) {
    const x = oldVal.value + (e.clientX - oldMouseX.value) / widthRatio.value
    onChange(x)
  }
  e.preventDefault()
}

function handleMouseUp(e: MouseEvent) {
  isHolding.value = false
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
  e.preventDefault()
}

onUnmounted(() => {
  document.removeEventListener('mousemove', handleMouseMove)
  document.removeEventListener('mouseup', handleMouseUp)
})
</script>

<style lang="scss" scoped>
$slider_track_bg: rgba(255, 255, 255, 0.2);
$slider_track_fill_color: #2ecc70;
$slider_thumb_color: #2ecc70;

.slider {
  position: relative;
  width: 200px;
  height: 20px;
  cursor: pointer;
  display: flex;
  align-items: center;

  > .track {
    position: absolute;
    left: 0;
    height: 2px;
    width: 100%;
    top: 50%;
    transform: translateY(-50%);
    background: $slider_track_bg;
  }

  > .fill {
    position: absolute;
    left: 0;
    height: 2px;
    top: 50%;
    transform: translateY(-50%);
    background: $slider_track_fill_color;
  }

  > .thumb {
    position: absolute;
    width: 12px;
    height: 12px;
    top: 50%;
    border-radius: 50%;
    transform: translate(-50%, -50%);
    background: $slider_thumb_color;
    pointer-events: none;
    transition: width 0.1s ease, height 0.1s ease;
  }
}
</style>
