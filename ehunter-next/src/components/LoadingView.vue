<template>
  <div class="loading-view">
    <div class="spinner">
      <div class="bounce1"></div>
      <div class="bounce2"></div>
      <div class="bounce3"></div>
    </div>
    <span class="brand">eHunter</span>
  </div>
</template>

<script setup lang="ts">
</script>

<style lang="scss" scoped>
.loading-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  min-height: 200px;
  background: #333;
}

.brand {
  margin-top: 16px;
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
  font-weight: 300;
  letter-spacing: 2px;
  user-select: none;
}

.spinner {
  display: flex;
  align-items: center;
  gap: 4px;

  > div {
    width: 10px;
    height: 10px;
    background-color: #2ecc70;
    border-radius: 50%;
    display: inline-block;
    animation: bounce 1.4s infinite ease-in-out both;
  }

  > .bounce1 {
    animation-delay: -0.32s;
  }

  > .bounce2 {
    animation-delay: -0.16s;
  }

  > .bounce3 {
    animation-delay: 0s;
  }
}

@keyframes bounce {
  0%,
  80%,
  100% {
    transform: scale(0);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}
</style>
