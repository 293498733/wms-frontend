<template>
  <div
    class="scan-camera-view"
    :class="{ 'scan-camera-view--compact': compact }"
  >
    <video
      ref="videoRef"
      class="scan-camera-view__video"
      autoPlay
      muted
      playsInline
    ></video>

    <div class="scan-camera-view__overlay">
      <div class="scan-camera-view__mask scan-camera-view__mask--top"></div>
      <div class="scan-camera-view__mask scan-camera-view__mask--left"></div>
      <div class="scan-camera-view__mask scan-camera-view__mask--right"></div>
      <div class="scan-camera-view__mask scan-camera-view__mask--bottom"></div>

      <div ref="frameRef" class="scan-camera-view__frame">
        <div class="scan-camera-view__corner scan-camera-view__corner--lt"></div>
        <div class="scan-camera-view__corner scan-camera-view__corner--rt"></div>
        <div class="scan-camera-view__corner scan-camera-view__corner--lb"></div>
        <div class="scan-camera-view__corner scan-camera-view__corner--rb"></div>

        <div
          v-if="active"
          class="scan-camera-view__scan-line"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup name="ScanCameraView">
import { onBeforeUnmount, onMounted, ref } from "vue";

const emit = defineEmits(["ready"]);

defineProps({
  active: {
    type: Boolean,
    default: false
  },
  compact: {
    type: Boolean,
    default: false
  }
});

const videoRef = ref(null);
const frameRef = ref(null);

onMounted(() => {
  emit("ready", videoRef.value || null);
});

onBeforeUnmount(() => {
  emit("ready", null);
});

defineExpose({
  videoRef,
  frameRef
});
</script>

<style scoped lang="scss">
.scan-camera-view {
  position: relative;
  width: 100%;
  height: 56vh;
  height: min(56vh, calc(100dvh - 158px));
  min-height: 360px;
  overflow: hidden;
  border-radius: 8px;
  background: #000;

  &--compact {
    min-height: 320px;
  }

  &__video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    background: #000;
  }

  &__overlay {
    pointer-events: none;
    position: absolute;
    inset: 0;
  }

  &__frame {
    position: absolute;
    left: 50%;
    top: 50%;
    width: min(72vw, 320px);
    height: min(72vw, 320px);
    transform: translate(-50%, -50%);
    border: 2px solid rgba(64, 158, 255, 0.95);
    border-radius: 8px;
    box-sizing: border-box;
    z-index: 3;
    overflow: hidden;
  }

  &__mask {
    position: absolute;
    background: rgba(0, 0, 0, 0.45);
    z-index: 2;

    &--top {
      left: 0;
      top: 0;
      width: 100%;
      height: calc(50% - min(36vw, 160px));
    }

    &--bottom {
      left: 0;
      bottom: 0;
      width: 100%;
      height: calc(50% - min(36vw, 160px));
    }

    &--left {
      left: 0;
      top: calc(50% - min(36vw, 160px));
      width: calc(50% - min(36vw, 160px));
      height: min(72vw, 320px);
    }

    &--right {
      right: 0;
      top: calc(50% - min(36vw, 160px));
      width: calc(50% - min(36vw, 160px));
      height: min(72vw, 320px);
    }
  }

  &__corner {
    position: absolute;
    width: 22px;
    height: 22px;
    border-color: #67c23a;
    border-style: solid;
    border-width: 0;

    &--lt {
      top: -2px;
      left: -2px;
      border-top-width: 4px;
      border-left-width: 4px;
      border-top-left-radius: 12px;
    }

    &--rt {
      top: -2px;
      right: -2px;
      border-top-width: 4px;
      border-right-width: 4px;
      border-top-right-radius: 12px;
    }

    &--lb {
      left: -2px;
      bottom: -2px;
      border-bottom-width: 4px;
      border-left-width: 4px;
      border-bottom-left-radius: 12px;
    }

    &--rb {
      right: -2px;
      bottom: -2px;
      border-bottom-width: 4px;
      border-right-width: 4px;
      border-bottom-right-radius: 12px;
    }
  }

  &__scan-line {
    position: absolute;
    left: 8px;
    right: 8px;
    top: 10px;
    height: 2px;
    border-radius: 999px;
    background: linear-gradient(90deg, transparent, #67c23a, transparent);
    box-shadow: 0 0 10px rgba(103, 194, 58, 0.85);
    animation: scan-line-move 2.1s linear infinite;
  }
}

@keyframes scan-line-move {
  0% {
    top: 10px;
  }
  50% {
    top: calc(100% - 12px);
  }
  100% {
    top: 10px;
  }
}

@media (max-height: 640px) {
  .scan-camera-view {
    height: calc(100dvh - 136px);
    min-height: 280px;
  }
}
</style>
