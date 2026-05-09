import "webrtc-adapter";

const CAMERA_STORAGE_KEY = "receipt_scan_camera_id";
const IDEAL_VIDEO_WIDTH = 1280;
const IDEAL_VIDEO_HEIGHT = 720;
const IDEAL_FRAME_RATE = 30;

function safeGetMediaDevices() {
  return navigator.mediaDevices || null;
}

function safeEnumerateDevices() {
  const mediaDevices = safeGetMediaDevices();
  if (!mediaDevices || typeof mediaDevices.enumerateDevices !== "function") {
    return [];
  }
  return mediaDevices.enumerateDevices();
}

function safeGetUserMedia(constraints) {
  const mediaDevices = safeGetMediaDevices();
  if (!mediaDevices || typeof mediaDevices.getUserMedia !== "function") {
    throw new Error("当前浏览器不支持 getUserMedia");
  }
  return mediaDevices.getUserMedia(constraints);
}

function saveSelectedCameraId(cameraId) {
  try {
    localStorage.setItem(CAMERA_STORAGE_KEY, cameraId || "");
  } catch (error) {
    console.warn("保存镜头选择失败", error);
  }
}

function getSavedCameraId() {
  try {
    return localStorage.getItem(CAMERA_STORAGE_KEY) || "";
  } catch (error) {
    return "";
  }
}

function normalizeCameraLabel(label) {
  return String(label || "").trim();
}

function formatCameraLabel(camera) {
  const rawLabel = normalizeCameraLabel(camera?.label);
  const lowerLabel = rawLabel.toLowerCase();

  if (!rawLabel) return "未命名镜头";

  if (
    lowerLabel.includes("back") ||
    lowerLabel.includes("rear") ||
    lowerLabel.includes("environment") ||
    lowerLabel.includes("后置") ||
    lowerLabel.includes("主摄")
  ) {
    return `后置：${rawLabel}`;
  }

  if (
    lowerLabel.includes("front") ||
    lowerLabel.includes("user") ||
    lowerLabel.includes("前置")
  ) {
    return `前置：${rawLabel}`;
  }

  return rawLabel;
}

function getCameraScore(camera) {
  const label = normalizeCameraLabel(camera?.label).toLowerCase();
  let score = 0;

  if (!label) return score;

  if (label.includes("back")) score += 200;
  if (label.includes("rear")) score += 200;
  if (label.includes("environment")) score += 200;
  if (label.includes("后置")) score += 220;
  if (label.includes("主摄")) score += 260;
  if (label.includes("main")) score += 180;
  if (label.includes("standard")) score += 80;

  if (label.includes("front")) score -= 300;
  if (label.includes("user")) score -= 300;
  if (label.includes("前置")) score -= 300;

  if (label.includes("ultra")) score -= 120;
  if (label.includes("wide")) score -= 70;
  if (label.includes("macro")) score -= 180;
  if (label.includes("微距")) score -= 180;
  if (label.includes("tele")) score -= 40;
  if (label.includes("长焦")) score -= 40;

  return score;
}

function sortCameras(cameras) {
  return [...(cameras || [])].sort((a, b) => getCameraScore(b) - getCameraScore(a));
}

async function getVideoInputDevices() {
  const devices = await safeEnumerateDevices();
  return devices
    .filter(item => item.kind === "videoinput")
    .map(item => ({
      id: item.deviceId,
      label: item.label || "未命名镜头"
    }));
}

function stopMediaStream(stream) {
  if (!stream) return;
  stream.getTracks?.().forEach(track => {
    try {
      track.stop();
    } catch (error) {
      console.warn("停止 track 失败", error);
    }
  });
}

async function preloadPermissionForLabels() {
  let stream = null;

  try {
    stream = await safeGetUserMedia({
      video: {
        facingMode: { ideal: "environment" },
        width: { ideal: IDEAL_VIDEO_WIDTH },
        height: { ideal: IDEAL_VIDEO_HEIGHT },
        frameRate: { ideal: IDEAL_FRAME_RATE, max: IDEAL_FRAME_RATE }
      },
      audio: false
    });
  } finally {
    stopMediaStream(stream);
  }
}

function buildConstraints(cameraId) {
  if (cameraId) {
    return {
      video: {
        deviceId: { exact: cameraId },
        width: { ideal: IDEAL_VIDEO_WIDTH },
        height: { ideal: IDEAL_VIDEO_HEIGHT },
        frameRate: { ideal: IDEAL_FRAME_RATE, max: IDEAL_FRAME_RATE }
      },
      audio: false
    };
  }

  return {
    video: {
      facingMode: { ideal: "environment" },
      width: { ideal: IDEAL_VIDEO_WIDTH },
      height: { ideal: IDEAL_VIDEO_HEIGHT },
      frameRate: { ideal: IDEAL_FRAME_RATE, max: IDEAL_FRAME_RATE }
    },
    audio: false
  };
}

async function enhanceVideoTrack(track) {
  if (!track || typeof track.applyConstraints !== "function") return;

  try {
    const capabilities = track.getCapabilities?.() || {};
    const advanced = [];

    if (Array.isArray(capabilities.focusMode) && capabilities.focusMode.includes("continuous")) {
      advanced.push({ focusMode: "continuous" });
    }

    if (capabilities.zoom && typeof capabilities.zoom.max === "number") {
      const minZoom = Number(capabilities.zoom.min || 1);
      const maxZoom = Number(capabilities.zoom.max || minZoom);
      const targetZoom = Math.min(Math.max(1.4, minZoom), maxZoom);

      if (targetZoom > minZoom) {
        advanced.push({ zoom: targetZoom });
      }
    }

    if (advanced.length) {
      await track.applyConstraints({ advanced });
    }
  } catch (error) {
    const name = String(error?.name || "");
    const message = String(error?.message || "");
    const isExpectedInvalidState =
      name === "OperationError" &&
      (message.includes("invalid state") || track?.readyState !== "live");
    if (!isExpectedInvalidState) {
      console.warn("增强摄像头参数失败", error);
    }
  }
}

function scheduleDeferredTrackEnhance(track) {
  if (!track || typeof window === "undefined") return;
  const delays = [320, 680];
  delays.forEach(delay => {
    window.setTimeout(() => {
      if (track.readyState !== "live") return;
      enhanceVideoTrack(track);
    }, delay);
  });
}

export function createScannerStreamManager(options = {}) {
  const {
    videoEl,
    onCameraListChange,
    onCurrentCameraChange
  } = options;

  let currentStream = null;
  let currentCameraId = "";
  let cameraList = [];
  let permissionWarmupDone = false;
  let permissionWarmupPromise = null;

  function hasAnyLabeledCamera(cameras = []) {
    return cameras.some(item => normalizeCameraLabel(item?.label));
  }

  async function warmupCameraPermissionOnce() {
    if (permissionWarmupDone) return;
    if (permissionWarmupPromise) {
      await permissionWarmupPromise;
      return;
    }

    permissionWarmupPromise = (async () => {
      try {
        await preloadPermissionForLabels();
      } catch (error) {
        console.warn("预取摄像头权限失败", error);
      } finally {
        permissionWarmupDone = true;
        permissionWarmupPromise = null;
      }
    })();

    await permissionWarmupPromise;
  }

  async function refreshCameras() {
    const cameras = await getVideoInputDevices();
    cameraList = sortCameras(cameras);

    if (typeof onCameraListChange === "function") {
      onCameraListChange(cameraList);
    }

    return cameraList;
  }

  async function initCameraList() {
    const initialCameras = await refreshCameras();
    if (hasAnyLabeledCamera(initialCameras)) {
      permissionWarmupDone = true;
      return initialCameras;
    }

    await warmupCameraPermissionOnce();
    return refreshCameras();
  }

  function getPreferredCameraId() {
    const savedCameraId = getSavedCameraId();
    const matchedSaved = cameraList.find(item => item.id === savedCameraId);
    if (matchedSaved) return matchedSaved.id;

    const first = cameraList[0];
    return first?.id || "";
  }

  async function start(cameraId = "") {
    const targetVideo = videoEl?.value;
    if (!targetVideo) {
      throw new Error("video 元素未准备好");
    }

    stop();

    if (!cameraList.length) {
      await initCameraList();
    }

    let finalCameraId = cameraId || getPreferredCameraId();
    let constraints = buildConstraints(finalCameraId);
    let stream;

    try {
      stream = await safeGetUserMedia(constraints);
    } catch (firstError) {
      const name = firstError?.name || "";
      const retriable =
        name === "NotFoundError" ||
        name === "OverconstrainedError" ||
        name === "ConstraintNotSatisfiedError";
      if (retriable && finalCameraId) {
        try {
          localStorage.removeItem(CAMERA_STORAGE_KEY);
        } catch (e) {
          console.warn("清除已保存镜头失败", e);
        }
        finalCameraId = getPreferredCameraId();
        constraints = buildConstraints(finalCameraId);
        stream = await safeGetUserMedia(constraints);
      } else {
        throw firstError;
      }
    }

    currentStream = stream;

    targetVideo.srcObject = stream;
    targetVideo.setAttribute("playsinline", "true");
    targetVideo.muted = true;

    await targetVideo.play();

    const track = stream.getVideoTracks?.()[0];
    await enhanceVideoTrack(track);
    scheduleDeferredTrackEnhance(track);

    const settings = track?.getSettings?.() || {};
    currentCameraId = settings.deviceId || finalCameraId || "";

    if (currentCameraId) {
      saveSelectedCameraId(currentCameraId);
    }

    await refreshCameras();

    const currentCamera = cameraList.find(item => item.id === currentCameraId) || null;

    if (typeof onCurrentCameraChange === "function") {
      onCurrentCameraChange(currentCamera);
    }

    return {
      stream,
      currentCameraId,
      currentCamera
    };
  }

  function stop() {
    const targetVideo = videoEl?.value;

    stopMediaStream(currentStream);
    currentStream = null;

    if (targetVideo) {
      try {
        targetVideo.pause?.();
      } catch (error) {
        console.warn("暂停 video 失败", error);
      }
      targetVideo.srcObject = null;
    }
  }

  async function switchCamera(cameraId) {
    if (!cameraId) return null;
    return start(cameraId);
  }

  return {
    initCameraList,
    refreshCameras,
    start,
    stop,
    switchCamera,
    formatCameraLabel
  };
}
