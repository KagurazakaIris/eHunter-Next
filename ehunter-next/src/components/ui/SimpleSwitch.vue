<template>
  <div class="switch" @click="handleClick">
    <div :class="['track', { active: modelValue }]"></div>
    <div :class="['thumb', { active: modelValue }]"></div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
}>()

function handleClick() {
  emit('update:modelValue', !props.modelValue)
}
</script>

<style lang="scss" scoped>
$switch_track_disabled_color: rgba(255, 255, 255, 0.2);
$switch_track_enabled_color: rgba(46, 204, 112, 0.5);
$switch_thumb_disabled_color: #bdbdbd;
$switch_thumb_enabled_color: #2ecc70;

.switch {
  width: 28px;
  margin: auto 15px;
  position: relative;
  cursor: pointer;
  display: flex;
  align-items: center;

  > .track {
    height: 14px;
    width: 100%;
    border-radius: 30px;
    background: $switch_track_disabled_color;
    transition: all 0.45s cubic-bezier(0.23, 1, 0.32, 1);

    &.active {
      background: $switch_track_enabled_color;
    }
  }

  > .thumb {
    position: absolute;
    width: 20px;
    height: 20px;
    background: $switch_thumb_disabled_color;
    border-radius: 50%;
    transition: all 0.45s cubic-bezier(0.23, 1, 0.32, 1);
    left: 0;
    top: 50%;
    transform: translate(-50%, -50%);
    box-shadow: 0 1px 6px rgba(0, 0, 0, 0.12), 0 1px 4px rgba(0, 0, 0, 0.12);

    &.active {
      background: $switch_thumb_enabled_color;
      left: 100%;
    }
  }
}
</style>
