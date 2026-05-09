<template>
  <el-dialog
    :model-value="modelValue"
    width="100%"
    top="0"
    destroy-on-close
    :close-on-click-modal="false"
    class="scan-receipt-dialog"
    @opened="handleOpened"
    @close="handleClose"
  >
    <template #header>
      <div class="scan-receipt-dialog__header">
        <div class="scan-receipt-dialog__header-left">
          <div class="scan-receipt-dialog__title">扫码</div>
          <div class="scan-receipt-dialog__subtitle">
            {{ subtitleText }}
          </div>
        </div>

        <div class="scan-receipt-dialog__header-actions">
          <button
            type="button"
            class="scan-receipt-dialog__camera-trigger"
            :title="cameraTriggerTitle"
            :aria-label="cameraTriggerTitle"
            :disabled="switchingCamera || startingScanner || !displayCameraList.length"
            @click="toggleCameraPanel"
          >
            <el-icon class="scan-receipt-dialog__camera-trigger-icon">
              <Camera />
            </el-icon>
          </button>
        </div>
      </div>
    </template>

    <div class="scan-receipt-dialog__body">
      <div class="scan-receipt-dialog__stage">
        <ScanCameraView
          ref="cameraViewRef"
          :active="scannerRunning"
          :compact="true"
          @ready="handleCameraViewReady"
        />

        <div
          v-if="cameraPanelVisible"
          class="scan-receipt-dialog__camera-panel"
        >
          <div class="scan-receipt-dialog__camera-panel-title">切换镜头</div>

          <div class="scan-receipt-dialog__camera-list">
            <button
              v-for="item in displayCameraList"
              :key="item.id"
              type="button"
              class="scan-receipt-dialog__camera-item"
              :class="{
                'scan-receipt-dialog__camera-item--active': selectedCameraId === item.id
              }"
              :disabled="switchingCamera || startingScanner"
              @click="handleCameraChange(item.id)"
            >
              {{ item.displayLabel }}
            </button>
          </div>
        </div>

        <div v-if="pendingConfirmVisible" class="scan-receipt-dialog__confirm-overlay">
          <div class="scan-receipt-dialog__confirm">
            <div class="scan-receipt-dialog__confirm-title">{{ confirmTitle }}</div>
            <div v-if="pendingSnapshotDataUrl" class="scan-receipt-dialog__snapshot">
              <img :src="pendingSnapshotDataUrl" alt="扫码截图" class="scan-receipt-dialog__snapshot-image" />
              <button
                v-for="(candidate, idx) in pendingCandidates"
                :key="`${candidate.text}_${idx}`"
                type="button"
                class="scan-receipt-dialog__snapshot-target"
                :class="{
                  'scan-receipt-dialog__snapshot-target--active': pendingConfirmText === candidate.text
                }"
                :style="getCandidateStyle(candidate)"
                @click="selectCandidate(candidate.text)"
              >
                选中
              </button>
            </div>
            <div
              class="scan-receipt-dialog__confirm-code"
              :title="pendingConfirmText"
            >
              {{ pendingConfirmText || "请点击截图中的目标二维码" }}
            </div>
            <div v-if="pendingCandidates.length" class="scan-receipt-dialog__candidate-list">
              <el-tag
                v-for="(candidate, idx) in pendingCandidates"
                :key="`tag_${candidate.text}_${idx}`"
                :title="candidate.text"
                :type="pendingConfirmText === candidate.text ? 'success' : 'info'"
                class="scan-receipt-dialog__candidate-tag"
                @click="selectCandidate(candidate.text)"
              >
                {{ formatCandidateText(candidate.text) }}
              </el-tag>
            </div>
            <div class="scan-receipt-dialog__confirm-actions">
              <el-button size="small" :icon="Refresh" @click="cancelPendingConfirm">重新识别</el-button>
              <el-button
                size="small"
                type="primary"
                :icon="Check"
                :disabled="!pendingConfirmText"
                @click="confirmPendingScan"
              >
                确认录入
              </el-button>
            </div>
          </div>
        </div>

        <div class="scan-receipt-dialog__hint">
          {{ hintText }}
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup name="ScanReceiptDialog">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { Camera, Check, Refresh } from "@element-plus/icons-vue";
import ScanCameraView from "./ScanCameraView.vue";
import { createScannerStreamManager } from "./useScannerStream";
import { createScanDecoder } from "./useScanDecoder";

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(["update:modelValue", "scanned"]);

const SCAN_DEBOUNCE_MS = 1200;
const SCAN_INTERVAL_MS = 80;
const MAX_DECODE_SIDE = 640;
const FORCE_CONFIRM_AFTER_DETECT = false;
const ENABLE_SCAN_DEBUG_LOG = import.meta.env.DEV;

const scannerRunning = ref(false);
const startingScanner = ref(false);
const switchingCamera = ref(false);
const cameraPanelVisible = ref(false);

const cameraList = ref([]);
const selectedCameraId = ref("");
const currentCameraLabel = ref("");
const statusText = ref("正在准备摄像头");
const pendingConfirmVisible = ref(false);
const pendingConfirmText = ref("");
const pendingCandidates = ref([]);
const pendingSnapshotDataUrl = ref("");
const manualConfirmFallback = ref(false);
const decoderDebug = ref(null);
let lastDebugLogAt = 0;
let prepareStartPromise = null;
let scannerSessionId = 0;

const cameraViewRef = ref(null);
const cameraVideoElRef = ref(null);

const videoElementRef = computed(() => cameraVideoElRef.value || cameraViewRef.value?.videoRef?.value || null);
const frameElementRef = computed(() => cameraViewRef.value?.frameRef?.value || null);

const streamManager = createScannerStreamManager({
  videoEl: videoElementRef,
  onCameraListChange(list) {
    cameraList.value = list || [];
  },
  onCurrentCameraChange(camera) {
    selectedCameraId.value = camera?.id || "";
    currentCameraLabel.value = camera ? streamManager.formatCameraLabel(camera) : "";
  }
});

const displayCameraList = computed(() => {
  return (cameraList.value || []).map(item => ({
    ...item,
    displayLabel: streamManager.formatCameraLabel(item)
  }));
});

const subtitleText = computed(() => {
  if (pendingConfirmVisible.value) {
    return pendingCandidates.value.length > 1
      ? "检测到多个码，请选择本次要录入的内容"
      : "已识别到内容，请确认后录入";
  }
  if (switchingCamera.value) return "正在切换镜头";
  if (startingScanner.value) return "正在启动摄像头";
  if (scannerRunning.value) return "请将二维码放入取景框";
  return statusText.value;
});

const cameraTriggerTitle = computed(() => {
  if (!displayCameraList.value.length) return "暂无可切换镜头";
  return cameraPanelVisible.value ? "收起镜头列表" : "切换镜头";
});

const confirmTitle = computed(() =>
  manualConfirmFallback.value
    ? "当前浏览器不支持多码定位，请确认本次录入内容"
    : "请点击目标二维码并确认录入"
);

const hintText = computed(() => {
  if (pendingConfirmVisible.value) {
    return pendingCandidates.value.length > 1
      ? "多个识别结果已暂停，请点选目标后确认"
      : "识别结果已暂停，请确认无误后录入";
  }
  if (manualConfirmFallback.value) {
    return "兼容模式：识别后需手动确认录入";
  }
  return "单个码将自动录入，框内多个码会进入截图确认";
});

const decoder = createScanDecoder({
  videoEl: videoElementRef,
  frameEl: frameElementRef,
  forceCompatOnly: false,
  debounceMs: SCAN_DEBOUNCE_MS,
  scanIntervalMs: SCAN_INTERVAL_MS,
  maxDecodeSide: MAX_DECODE_SIDE,
  onDebug(snapshot) {
    decoderDebug.value = snapshot;
    if (!ENABLE_SCAN_DEBUG_LOG) return;
    const now = Date.now();
    if (now - lastDebugLogAt < 1500) return;
    lastDebugLogAt = now;
    console.info("[scan-debug]", {
      detectorSupported: snapshot?.detectorSupported,
      detectorDegraded: snapshot?.detectorDegraded,
      detectorZeroStreak: snapshot?.detectorZeroStreak,
      compatCandidateLast: snapshot?.compatCandidateLast,
      compatMergedWindowSize: snapshot?.compatMergedWindowSize,
      frames: snapshot?.frames,
      detectorRuns: snapshot?.detectorRuns,
      detectorMultiFrames: snapshot?.detectorMultiFrames,
      avgDetectorCandidates: snapshot?.avgDetectorCandidates,
      fallbackRuns: snapshot?.fallbackRuns,
      fallbackHits: snapshot?.fallbackHits,
      lastDetectorCandidates: snapshot?.lastDetectorCandidates,
      lastDecodedText: snapshot?.lastDecodedText
    });
  },
  async onScanSuccess(payload) {
    if (!props.modelValue) return;
    const normalizedText = String(payload?.text || payload || "").trim();
    if (!normalizedText) return;
    if (pendingConfirmVisible.value) return;
    const fallbackConfirmRequired = payload?.requiresConfirm === true;
    manualConfirmFallback.value = fallbackConfirmRequired;

    if (payload?.hasMultipleCodes || fallbackConfirmRequired || FORCE_CONFIRM_AFTER_DETECT) {
      pendingConfirmVisible.value = true;
      pendingCandidates.value = normalizeCandidates(payload?.candidates, normalizedText);
      pendingSnapshotDataUrl.value = String(payload?.snapshotDataUrl || "");
      pendingConfirmText.value = normalizedText;
      statusText.value = manualConfirmFallback.value
        ? "兼容模式：请确认后录入"
        : "已识别到二维码，请确认后录入";
      decoder.stop();
      return;
    }

    finishScan(normalizedText);
  }
});

/** el-dialog 打开后子组件 ref 可能晚于单次 nextTick 才就绪，避免 start() 读到空 video */
async function waitForCameraViewVideo(timeoutMs = 8000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const el = videoElementRef.value;
    if (el) return true;
    await nextTick();
    await new Promise(resolve => setTimeout(resolve, 80));
  }
  return false;
}

function isActiveSession(sessionId) {
  return props.modelValue && scannerSessionId === sessionId;
}

function resetPendingConfirm(options = {}) {
  const { resetFallback = false } = options;
  pendingConfirmVisible.value = false;
  pendingConfirmText.value = "";
  pendingCandidates.value = [];
  pendingSnapshotDataUrl.value = "";
  if (resetFallback) {
    manualConfirmFallback.value = false;
  }
}

function normalizeCandidates(candidates = [], fallbackText = "") {
  const normalizedFallback = String(fallbackText || "").trim();
  const seen = new Set();
  const result = [];

  (Array.isArray(candidates) ? candidates : []).forEach(candidate => {
    const text = String(candidate?.text || "").trim();
    if (!text || seen.has(text)) return;
    seen.add(text);
    result.push({
      ...candidate,
      text
    });
  });

  if (normalizedFallback && !seen.has(normalizedFallback)) {
    result.unshift({
      text: normalizedFallback,
      bounds: null
    });
  }

  return result;
}

function formatCandidateText(text, maxLength = 28) {
  const value = String(text || "").trim();
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength)}...`;
}

function finishScan(text) {
  const normalizedText = String(text || "").trim();
  if (!normalizedText) return;
  resetPendingConfirm();
  emit("scanned", normalizedText);
  ElMessage.success(`识别成功：${normalizedText}`);
  emit("update:modelValue", false);
}

function handleCameraViewReady(videoEl) {
  cameraVideoElRef.value = videoEl || null;
  if (videoEl && props.modelValue && !scannerRunning.value && !startingScanner.value) {
    ensurePrepareAndStart();
  }
}

function ensurePrepareAndStart() {
  if (prepareStartPromise) return prepareStartPromise;
  const sessionId = scannerSessionId;
  prepareStartPromise = prepareAndStart(sessionId)
    .catch(() => {})
    .finally(() => {
      prepareStartPromise = null;
    });
  return prepareStartPromise;
}

function cancelPendingConfirm() {
  resetPendingConfirm();
  statusText.value = "请将二维码对准识别框";
  if (scannerRunning.value && props.modelValue) {
    decoder.start();
  }
}

function selectCandidate(text) {
  pendingConfirmText.value = String(text || "").trim();
}

function getCandidateStyle(candidate) {
  const bounds = candidate?.bounds;
  if (!bounds) return { display: "none" };
  return {
    left: `${Math.max(0, bounds.leftPct)}%`,
    top: `${Math.max(0, bounds.topPct)}%`,
    width: `${Math.max(6, bounds.widthPct)}%`,
    height: `${Math.max(6, bounds.heightPct)}%`
  };
}

function confirmPendingScan() {
  const text = String(pendingConfirmText.value || "").trim();
  if (!text) return;
  finishScan(text);
}

watch(
  () => props.modelValue,
  async val => {
    if (val) {
      scannerSessionId += 1;
      cameraPanelVisible.value = false;
      statusText.value = "正在准备摄像头";
      resetPendingConfirm({ resetFallback: true });
      prepareStartPromise = null;
      return;
    }

    scannerSessionId += 1;
    await destroyScanner();
    cameraPanelVisible.value = false;
    statusText.value = "已关闭扫码";
  }
);

onBeforeUnmount(async () => {
  scannerSessionId += 1;
  await destroyScanner();
});

async function prepareAndStart(sessionId = scannerSessionId) {
  if (scannerRunning.value || startingScanner.value) return;
  try {
    if (!isActiveSession(sessionId)) return;
    if (!(await waitForCameraViewVideo())) {
      throw new Error("扫码预览区域未就绪，请关闭弹窗后重试");
    }
    if (!isActiveSession(sessionId)) return;
    await streamManager.initCameraList();
    if (!isActiveSession(sessionId)) return;
    await startScanner(sessionId);
  } catch (error) {
    if (!isActiveSession(sessionId)) return;
    console.error("初始化扫码失败", error);
    statusText.value = "摄像头初始化失败";
    ElMessage.error(
      error?.message?.includes("未就绪")
        ? error.message
        : "初始化扫码失败，请检查摄像头权限"
    );
  }
}

async function handleOpened() {
  if (!props.modelValue) return;
  await ensurePrepareAndStart();
}

function handleClose() {
  emit("update:modelValue", false);
}

function toggleCameraPanel() {
  if (!cameraList.value.length) return;
  cameraPanelVisible.value = !cameraPanelVisible.value;
}

async function startScanner(sessionId = scannerSessionId) {
  if (scannerRunning.value || startingScanner.value) return;
  if (!isActiveSession(sessionId)) return;

  try {
    startingScanner.value = true;
    statusText.value = "正在启动摄像头";

    const result = await streamManager.start(selectedCameraId.value);
    if (!isActiveSession(sessionId)) {
      streamManager.stop();
      return;
    }

    selectedCameraId.value = result?.currentCameraId || "";
    currentCameraLabel.value = result?.currentCamera
      ? streamManager.formatCameraLabel(result.currentCamera)
      : "";

    scannerRunning.value = true;
    statusText.value = currentCameraLabel.value
      ? `当前镜头：${currentCameraLabel.value}`
      : "摄像头已启动，正在识别";

    decoder.start();
  } catch (error) {
    if (!isActiveSession(sessionId)) return;
    console.error("启动扫码失败", error);
    scannerRunning.value = false;
    const hint = String(error?.message || "");
    if (hint.includes("未准备好") || hint.includes("未就绪")) {
      statusText.value = "预览未就绪，请关闭后重试";
      ElMessage.error(hint || "预览未就绪，请关闭弹窗后重试");
    } else {
      statusText.value = "无法启动扫码，请检查摄像头权限";
      ElMessage.error(
        hint
          ? `${hint}（请在 HTTPS 或 localhost 下访问，并授予摄像头权限）`
          : "无法启动摄像头：请在安全来源下打开页面并授予摄像头权限"
      );
    }
  } finally {
    startingScanner.value = false;
  }
}

async function destroyScanner() {
  try {
    decoder.destroy();
  } catch (error) {
    console.warn("销毁 decoder 失败", error);
  }

  try {
    streamManager.stop();
  } catch (error) {
    console.warn("停止摄像头流失败", error);
  }

  scannerRunning.value = false;
  switchingCamera.value = false;
  startingScanner.value = false;
  cameraPanelVisible.value = false;
  cameraVideoElRef.value = null;
  resetPendingConfirm({ resetFallback: true });
  decoderDebug.value = null;
  lastDebugLogAt = 0;
  prepareStartPromise = null;
}

async function handleCameraChange(cameraId) {
  const targetCamera = cameraList.value.find(item => item.id === cameraId);
  if (!targetCamera || switchingCamera.value) return;
  if (selectedCameraId.value === targetCamera.id) {
    cameraPanelVisible.value = false;
    return;
  }

  const sessionId = scannerSessionId;
  const previousCameraId = selectedCameraId.value;
  if (!isActiveSession(sessionId)) return;

  try {
    switchingCamera.value = true;
    statusText.value = "正在切换镜头";

    decoder.stop();

    const result = await streamManager.switchCamera(targetCamera.id);
    if (!isActiveSession(sessionId)) {
      streamManager.stop();
      return;
    }

    selectedCameraId.value = result?.currentCameraId || targetCamera.id;
    currentCameraLabel.value = result?.currentCamera
      ? streamManager.formatCameraLabel(result.currentCamera)
      : streamManager.formatCameraLabel(targetCamera);

    scannerRunning.value = true;
    statusText.value = currentCameraLabel.value
      ? `当前镜头：${currentCameraLabel.value}`
      : "镜头已切换，正在识别";

    decoder.start();
    cameraPanelVisible.value = false;
  } catch (error) {
    if (!isActiveSession(sessionId)) return;
    console.error("切换镜头失败", error);
    const recovered = await recoverCameraAfterSwitchFailure(previousCameraId, sessionId);
    statusText.value = recovered ? "切换失败，已恢复原镜头" : "切换镜头失败";
    ElMessage.error(recovered ? "切换镜头失败，已恢复原镜头" : "切换镜头失败，请重新打开扫码");
  } finally {
    switchingCamera.value = false;
  }
}

async function recoverCameraAfterSwitchFailure(cameraId, sessionId) {
  if (!cameraId || !isActiveSession(sessionId)) {
    scannerRunning.value = false;
    return false;
  }

  try {
    const result = await streamManager.start(cameraId);
    if (!isActiveSession(sessionId)) {
      streamManager.stop();
      return false;
    }

    selectedCameraId.value = result?.currentCameraId || cameraId;
    currentCameraLabel.value = result?.currentCamera
      ? streamManager.formatCameraLabel(result.currentCamera)
      : currentCameraLabel.value;
    scannerRunning.value = true;
    decoder.start();
    cameraPanelVisible.value = false;
    return true;
  } catch (recoverError) {
    console.warn("恢复原镜头失败", recoverError);
    scannerRunning.value = false;
    return false;
  }
}
</script>

<style scoped lang="scss" src="./scan-receipt-dialog.scss"></style>
