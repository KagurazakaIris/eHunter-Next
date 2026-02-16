<template>
  <div class="drop-option" @click.stop>
    <div class="text" ref="triggerRef" @click="toggleDropdown">
      {{ displayValue }}
    </div>
    <svg
      class="icon-drop-down"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      @click="toggleDropdown"
    >
      <path d="M7 10l5 5 5-5z" />
      <path d="M0 0h24v24H0z" fill="none" />
    </svg>
    <Transition name="slide-fade">
      <div v-if="active" class="popover" :style="popoverStyle">
        <div class="options">
          <div
            v-for="(item, index) in options"
            :key="item.name"
            class="option-item"
            @click="selectItem(index)"
          >
            <span>{{ item.name }}</span>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'

interface OptionItem {
  name: string
  val: any
}

const props = defineProps<{
  options: OptionItem[]
  modelValue: any
}>()

const emit = defineEmits<{
  'update:modelValue': [value: any]
}>()

const active = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const popoverStyle = ref<Record<string, string>>({})

const displayValue = computed(() => {
  const found = props.options.find((opt) => opt.val === props.modelValue)
  return found ? found.name : String(props.modelValue)
})

function updatePopoverPosition() {
  if (triggerRef.value) {
    const rect = triggerRef.value.getBoundingClientRect()
    popoverStyle.value = {
      top: `${rect.bottom + 4}px`,
      left: `${rect.left}px`,
    }
  }
}

function toggleDropdown() {
  active.value = !active.value
  if (active.value) {
    nextTick(() => updatePopoverPosition())
  }
}

function selectItem(index: number) {
  active.value = false
  emit('update:modelValue', props.options[index].val)
}

function onDocumentClick() {
  if (active.value) {
    active.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', onDocumentClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
})
</script>

<style lang="scss" scoped>
$accent_color: #2ecc70;

.drop-option {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  overflow: visible;

  > .text {
    margin-left: 7px;
    padding: 3px 5px;
    background: rgba(255, 255, 255, 0.1);
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    color: rgba(255, 255, 255, 0.85);
    border-radius: 3px;
    font-size: 13px;
  }

  > .icon-drop-down {
    fill: rgba(255, 255, 255, 0.85);
    height: 18px;
    width: 18px;
    margin-left: 2px;
    cursor: pointer;
  }

  > .popover {
    position: fixed;
    background: #3a3a3a;
    border-radius: 4px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
    z-index: 1000;
    overflow: hidden;

    .options {
      display: flex;
      flex-direction: column;

      .option-item {
        padding: 7px 11px;
        white-space: nowrap;
        color: rgba(255, 255, 255, 0.8);
        min-width: 52px;
        transition: all 0.2s ease;
        cursor: pointer;
        font-size: 13px;

        > span {
          transition: all 0.2s ease;
        }

        &:hover {
          background: rgba(255, 255, 255, 0.08);

          > span {
            color: $accent_color;
            margin-left: 5px;
            margin-right: -5px;
          }
        }
      }
    }
  }
}

.slide-fade-enter-active {
  transition: all 0.2s ease;
}

.slide-fade-leave-active {
  transition: all 0.15s ease;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
