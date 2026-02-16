<template>
  <div :class="['flat-button', type]">
    <a :class="[type]" @click="handleClick">{{ label }}</a>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    type?: string
  }>(),
  {
    type: 'default',
  }
)

const emit = defineEmits<{
  click: [e: MouseEvent]
}>()

function handleClick(e: MouseEvent) {
  emit('click', e)
}
</script>

<style lang="scss" scoped>
$flat_button_plain_color: rgba(255, 255, 255, 0.7);
$flat_button_plain_light_color: rgba(255, 255, 255, 0.9);
$flat_button_plain_dark_color: rgba(255, 255, 255, 0.5);

$flat_button_positive_color: #2ecc70;
$flat_button_positive_light_color: #4cd787;
$flat_button_positive_dark_color: #27ae60;

$flat_button_negative_color: #e74c3c;
$flat_button_negative_light_color: #ec7063;
$flat_button_negative_dark_color: #c0392b;

$flat_button_warning_color: #f39c12;
$flat_button_warning_light_color: #f5b041;
$flat_button_warning_dark_color: #e67e22;

.flat-button {
  display: inline-flex;

  > a {
    font-size: 14px;
    cursor: pointer;
    user-select: none;
    white-space: nowrap;
    transition: all 0.2s ease;
    padding: 5px 10px;
    border-radius: 3px;
  }

  > .default,
  > .plain {
    color: $flat_button_plain_color;

    &:hover {
      color: $flat_button_plain_light_color;
    }

    &:active {
      color: $flat_button_plain_dark_color;
    }
  }

  > .positive {
    color: $flat_button_positive_color;

    &:hover {
      color: $flat_button_positive_light_color;
    }

    &:active {
      color: $flat_button_positive_dark_color;
    }
  }

  > .negative {
    color: $flat_button_negative_color;

    &:hover {
      color: $flat_button_negative_light_color;
    }

    &:active {
      color: $flat_button_negative_dark_color;
    }
  }

  > .warning {
    color: $flat_button_warning_color;

    &:hover {
      color: $flat_button_warning_light_color;
    }

    &:active {
      color: $flat_button_warning_dark_color;
    }
  }
}
</style>
