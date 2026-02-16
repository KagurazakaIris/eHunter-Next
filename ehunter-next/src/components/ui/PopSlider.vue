<template>
  <div class="pop-slider" v-if="visible">
    <div class="backdrop" @click="close"></div>
    <div class="popover-content" @click.stop @keydown="stopArrowEvent">
      <input
        ref="inputRef"
        class="value-input"
        type="number"
        v-model.number="inputValue"
        @keydown.enter="handleInput"
      />
      <Slider
        class="slider"
        :model-value="sliderValue"
        :min="min"
        :max="max"
        :step="step"
        @update:model-value="onSliderChange"
      />
      <FlatButton
        class="confirm-btn"
        label="OK"
        type="positive"
        @click="handleConfirm"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import Slider from './Slider.vue'
import FlatButton from './FlatButton.vue'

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

const visible = ref(false)
const inputRef = ref<HTMLInputElement | null>(null)
const inputValue = ref(props.modelValue)
const sliderValue = ref(props.modelValue)

watch(
  () => props.modelValue,
  (newVal) => {
    inputValue.value = newVal
    sliderValue.value = newVal
  }
)

function show() {
  visible.value = true
  inputValue.value = props.modelValue
  sliderValue.value = props.modelValue
}

function close() {
  visible.value = false
}

function onSliderChange(val: number) {
  sliderValue.value = val
  inputValue.value = val
  emit('update:modelValue', val)
}

function handleInput() {
  inputRef.value?.blur()
  let val = inputValue.value

  // Snap to integer if step is integer
  if (props.step >= 1) {
    val = Math.floor(val)
  }

  if (val < props.min || val > props.max) {
    // Reset to current model value if out of range
    inputValue.value = props.modelValue
    return
  }

  sliderValue.value = val
  inputValue.value = val
  emit('update:modelValue', val)
}

function handleConfirm() {
  handleInput()
  close()
}

function stopArrowEvent(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.stopPropagation()
  }
}

defineExpose({
  show,
  close,
})
</script>

<style lang="scss" scoped>
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

input[type='number'] {
  -moz-appearance: textfield;
}

.pop-slider {
  position: relative;
  display: inline-flex;
}

.backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9;
}

.popover-content {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 4px;
  display: flex;
  align-items: center;
  padding: 7px 10px 7px 15px;
  background: #3a3a3a;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
  z-index: 10;

  > .value-input {
    background: transparent;
    border: none;
    width: 30px;
    color: #2ecc70;
    margin-right: 7px;
    font-size: 13px;
    text-align: center;

    &:focus {
      outline-width: 0;
      color: #fff;
    }
  }

  > .slider {
    width: 160px;
  }

  > .confirm-btn {
    margin-left: 8px;
  }
}
</style>
