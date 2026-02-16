<template>
  <div
    class="circle-icon-button"
    :style="{ width: size + 'px', height: size + 'px' }"
    :title="title"
    @click="handleClick"
  >
    <svg
      v-if="icon === 'menu'"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      :style="{ width: iconSize + 'px', height: iconSize + 'px' }"
    >
      <path d="M0 0h24v24H0z" fill="none" />
      <path d="M3 18h18v-2H3v2zm0-5h18v-2H3v2zm0-7v2h18V6H3z" />
    </svg>
    <svg
      v-else-if="icon === 'close'"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      :style="{ width: iconSize + 'px', height: iconSize + 'px' }"
    >
      <path
        d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
      />
      <path d="M0 0h24v24H0z" fill="none" />
    </svg>
    <svg
      v-else-if="icon === 'expand'"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      :style="{ width: iconSize + 'px', height: iconSize + 'px' }"
    >
      <path fill="none" d="M0 0h24v24H0V0z" />
      <path
        d="M12 5.83L15.17 9l1.41-1.41L12 3 7.41 7.59 8.83 9 12 5.83zm0 12.34L8.83 15l-1.41 1.41L12 21l4.59-4.59L15.17 15 12 18.17z"
      />
    </svg>
    <span v-else class="icon-text">{{ icon }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    icon: string
    title?: string
    size?: number
  }>(),
  {
    title: '',
    size: 26,
  }
)

const emit = defineEmits<{
  click: [e: MouseEvent]
}>()

const iconSize = computed(() => Math.round(props.size * 0.7))

function handleClick(e: MouseEvent) {
  emit('click', e)
}
</script>

<style lang="scss" scoped>
$btn_bg: rgba(255, 255, 255, 0.1);
$btn_hover_bg: rgba(255, 255, 255, 0.2);
$btn_active_bg: rgba(255, 255, 255, 0.3);
$icon_color: rgba(255, 255, 255, 0.75);
$icon_hover_color: rgba(255, 255, 255, 0.95);
$icon_active_color: #fff;

.circle-icon-button {
  display: flex;
  background: $btn_bg;
  border-radius: 50%;
  justify-content: center;
  align-items: center;
  margin-right: 8px;
  cursor: pointer;
  user-select: none;
  transition: all 0.2s;

  > svg {
    fill: $icon_color;
    transition: all 0.2s;
  }

  > .icon-text {
    color: $icon_color;
    font-size: 14px;
    line-height: 1;
    transition: all 0.2s;
  }

  &:hover {
    background: $btn_hover_bg;

    > svg {
      fill: $icon_hover_color;
    }

    > .icon-text {
      color: $icon_hover_color;
    }
  }

  &:active {
    background: $btn_active_bg;

    > svg {
      fill: $icon_active_color;
    }

    > .icon-text {
      color: $icon_active_color;
    }
  }
}
</style>
