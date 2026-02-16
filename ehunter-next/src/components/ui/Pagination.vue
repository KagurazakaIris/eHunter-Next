<template>
  <section class="pagination">
    <div :class="['item', { disable: current === 0 }]" @click="prev">
      <svg class="icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M15.41 16.09l-4.58-4.59 4.58-4.59L14 5.5l-6 6 6 6z" />
        <path d="M0-.5h24v24H0z" fill="none" />
      </svg>
    </div>
    <span
      v-for="n in pages"
      :key="n"
      :class="['item', { active: n === current }]"
      @click="selectPage(n)"
    >
      {{ showNum(n) }}
    </span>
    <div :class="['item', { disable: current === total - 1 }]" @click="next">
      <svg class="icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <path d="M8.59 16.34l4.58-4.59-4.58-4.59L10 5.75l6 6-6 6z" />
        <path d="M0-.25h24v24H0z" fill="none" />
      </svg>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  total: number
  current: number
}>()

const emit = defineEmits<{
  select: [index: number]
}>()

const pageRange = 3

const pages = computed(() => {
  let list: number[] = []

  // Add pages around the current page
  for (let i = 1; i <= pageRange; i++) {
    if (props.current - i > 0) {
      list.push(props.current - i)
    }
  }
  for (let i = 1; i <= pageRange; i++) {
    if (props.current + i < props.total - 1) {
      list.push(props.current + i)
    }
  }

  // Always include first, current, and last
  list.push(0)
  list.push(props.current)
  list.push(props.total - 1)

  // Deduplicate and sort
  list = [...new Set(list)].sort((a, b) => a - b)

  // Add midpoints for large gaps
  if (list.length >= 2 && list[1] - list[0] > 1) {
    const centerNum1 = Math.floor((list[1] - list[0]) / 2 + list[0])
    list.unshift(centerNum1)
  }
  if (list.length >= 2 && list[list.length - 1] - list[list.length - 2] > 1) {
    const centerNum2 = Math.floor(
      (list[list.length - 1] - list[list.length - 2]) / 2 +
        list[list.length - 2]
    )
    list.push(centerNum2)
  }

  // Deduplicate and sort again
  return [...new Set(list)].sort((a, b) => a - b)
})

function showNum(val: number): string {
  if (Math.abs(val - props.current) <= pageRange) {
    return String(val + 1)
  } else if (val === 0 || val === props.total - 1) {
    return String(val + 1)
  } else {
    return '...'
  }
}

function selectPage(n: number) {
  emit('select', n)
}

function prev() {
  if (props.current !== 0) {
    emit('select', props.current - 1)
  }
}

function next() {
  if (props.current !== props.total - 1) {
    emit('select', props.current + 1)
  }
}
</script>

<style lang="scss" scoped>
$font_size: 14px;
$item_size: 28px;
$icon_size: 24px;
$item_margin: 4px;
$transition: all 0.3s ease;

$pagination_item_text_normal_color: rgba(255, 255, 255, 0.6);
$pagination_item_text_hovered_color: rgba(255, 255, 255, 0.9);
$pagination_item_text_active_color: #fff;
$pagination_item_bg_hovered: rgba(255, 255, 255, 0.1);
$pagination_item_bg_active: #2ecc70;
$pagination_icon_active_color: rgba(255, 255, 255, 0.8);
$pagination_icon_hovered_color: #fff;
$pagination_icon_disabled_color: rgba(255, 255, 255, 0.2);

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  transition: $transition;

  > span {
    font-size: $font_size;
    line-height: $item_size;
    text-align: center;
    color: $pagination_item_text_normal_color;
    transition: $transition;

    &:hover {
      color: $pagination_item_text_hovered_color;
    }
  }

  > .item {
    display: flex;
    margin: 0 $item_margin;
    width: $item_size;
    height: $item_size;
    justify-content: center;
    align-items: center;
    border-radius: 4px;
    cursor: pointer;
    user-select: none;
    background: transparent;
    transition: $transition;

    &:hover {
      background: $pagination_item_bg_hovered;
    }

    &.active {
      color: $pagination_item_text_active_color;
      background: $pagination_item_bg_active;
    }

    > .icon {
      fill: $pagination_icon_active_color;
      width: $icon_size;
      height: $icon_size;

      &:hover {
        fill: $pagination_icon_hovered_color;
      }
    }

    &.disable {
      cursor: not-allowed;

      &:hover {
        background: transparent;
      }

      > .icon {
        fill: $pagination_icon_disabled_color;

        &:hover {
          fill: $pagination_icon_disabled_color;
        }
      }
    }
  }
}
</style>
