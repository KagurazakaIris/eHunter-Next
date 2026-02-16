<template>
  <div class="scroll-container" ref="containerRef" @scroll="handleScroll">
    <slot />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  scroll: [scrollTop: number]
}>()

const containerRef = ref<HTMLDivElement | null>(null)

function handleScroll() {
  if (containerRef.value) {
    emit('scroll', containerRef.value.scrollTop)
  }
}

function scrollTo(top: number, smooth = true) {
  if (containerRef.value) {
    containerRef.value.scrollTo({
      top,
      behavior: smooth ? 'smooth' : 'auto',
    })
  }
}

function getScrollTop(): number {
  return containerRef.value?.scrollTop ?? 0
}

function getScrollHeight(): number {
  return containerRef.value?.scrollHeight ?? 0
}

function getClientHeight(): number {
  return containerRef.value?.clientHeight ?? 0
}

function getElement(): HTMLDivElement | null {
  return containerRef.value
}

defineExpose({
  scrollTo,
  getScrollTop,
  getScrollHeight,
  getClientHeight,
  getElement,
})
</script>

<style lang="scss" scoped>
.scroll-container {
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  position: relative;

  // Custom scrollbar styling for dark theme
  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.15);
    border-radius: 3px;

    &:hover {
      background: rgba(255, 255, 255, 0.25);
    }
  }
}
</style>
