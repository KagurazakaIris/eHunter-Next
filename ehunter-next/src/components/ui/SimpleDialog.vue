<template>
  <div class="simple-dialog" @click.stop @wheel.stop>
    <div class="background" @click="close"></div>
    <article>
      <h4>{{ dialog.title }}</h4>
      <p class="content" v-html="dialog.text"></p>
      <div class="operation-bar">
        <FlatButton
          v-for="(operation, index) in dialog.operations"
          :key="index"
          class="operation"
          :label="operation.label"
          type="positive"
          @click="onOperationClick(operation)"
        />
      </div>
    </article>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount } from 'vue'
import type { DialogBean, DialogOperation } from '@/types'
import FlatButton from './FlatButton.vue'

const props = defineProps<{
  dialog: DialogBean
}>()

const emit = defineEmits<{
  close: []
}>()

function onOperationClick(operation: DialogOperation) {
  if (operation.onClick) {
    operation.onClick()
  }
  emit('close')
}

function close() {
  emit('close')
}

function handleEnter(e: KeyboardEvent) {
  if (e.key === 'Enter' && props.dialog.operations.length === 1) {
    const op = props.dialog.operations[0]
    if (op.onClick) {
      op.onClick()
    }
    emit('close')
  }
}

let enterTimer: ReturnType<typeof setTimeout> | null = null

onMounted(() => {
  // Delay adding the listener to avoid triggering it immediately
  enterTimer = setTimeout(() => {
    document.addEventListener('keydown', handleEnter)
  }, 500)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleEnter)
  if (enterTimer !== null) {
    clearTimeout(enterTimer)
  }
})
</script>

<style lang="scss" scoped>
$modal_view_bg: rgba(0, 0, 0, 0.55);

.simple-dialog {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  z-index: 9999;
  box-shadow: 1px 1px 5px 1px rgba(0, 0, 0, 0.1);

  > .background {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: $modal_view_bg;
  }

  > article {
    display: flex;
    flex-direction: column;
    position: absolute;
    background: #2a2a2a;
    border-radius: 6px;
    min-width: 400px;
    min-height: 110px;
    max-width: 50%;
    max-height: 88%;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    padding: 19px 22px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);

    > h4 {
      box-sizing: border-box;
      font-size: 20px;
      text-align: left;
      padding-bottom: 10px;
      color: #e0e0e0;
      font-weight: 400;
      margin: 0;
    }

    > .content {
      color: rgba(255, 255, 255, 0.75);
      text-align: left;
      font-size: 14px;
      line-height: 1.6;
      overflow: auto;
      flex: 1;
      margin: 0;

      :deep(a) {
        color: #2ecc70;
      }

      :deep(code) {
        background: rgba(255, 255, 255, 0.1);
        padding: 1px 4px;
        border-radius: 3px;
        font-size: 13px;
      }
    }

    > .operation-bar {
      display: flex;
      flex-direction: row-reverse;
      margin-top: 14px;
      flex-shrink: 0;
      gap: 8px;
    }
  }
}
</style>
