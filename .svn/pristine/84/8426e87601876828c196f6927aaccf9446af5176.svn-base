import { BrowserQRCodeReader } from "@zxing/browser";
import { DecodeHintType } from "@zxing/library";

const DEFAULT_DEBOUNCE_MS = 1500;
const DEFAULT_SCAN_INTERVAL_MS = 80;
const DEFAULT_MAX_DECODE_SIDE = 640;
const DEFAULT_DEEP_SCAN_EVERY = 5;
const SNAPSHOT_QUALITY = 0.86;
const DETECTOR_ZERO_STREAK_LIMIT = 3;
const PRE_DEGRADE_COMPAT_START = 2;
const QUICK_COMPAT_MAX_CROPS = 6;
const COMPAT_MERGE_WINDOW_MS = 700;
const COMPAT_GRID_CROPS = [
  [0, 0, 1, 1], // full
  [0.05, 0.05, 0.9, 0.9],
  [0.12, 0.12, 0.76, 0.76],
  // 0.6 window, 3x3 sliding
  [0, 0, 0.6, 0.6],
  [0.2, 0, 0.6, 0.6],
  [0.4, 0, 0.6, 0.6],
  [0, 0.2, 0.6, 0.6],
  [0.2, 0.2, 0.6, 0.6],
  [0.4, 0.2, 0.6, 0.6],
  [0, 0.4, 0.6, 0.6],
  [0.2, 0.4, 0.6, 0.6],
  [0.4, 0.4, 0.6, 0.6],
  // 0.5 window, 2x2 sliding
  [0.15, 0.15, 0.5, 0.5],
  [0.35, 0.15, 0.5, 0.5],
  [0.15, 0.35, 0.5, 0.5],
  [0.35, 0.35, 0.5, 0.5]
];

export function createScanDecoder(options = {}) {
  const {
    videoEl,
    frameEl,
    onScanSuccess,
    onDebug,
    forceCompatOnly = false,
    debounceMs = DEFAULT_DEBOUNCE_MS,
    scanIntervalMs = DEFAULT_SCAN_INTERVAL_MS,
    maxDecodeSide = DEFAULT_MAX_DECODE_SIDE,
    deepScanEvery = DEFAULT_DEEP_SCAN_EVERY
  } = options;

  const qrHints = new Map();
  qrHints.set(DecodeHintType.TRY_HARDER, true);

  const qrReader = new BrowserQRCodeReader(qrHints);
  let qrDetector = null;
  let detectorEnabled = true;
  let detectorZeroStreak = 0;
  const compatSeenMap = new Map();

  let decoding = false;
  let destroyed = false;
  let rafId = 0;
  let canvas = null;
  let ctx = null;
  let gridCanvas = null;
  let gridCtx = null;

  let processing = false;
  let lastScannedText = "";
  let lastScannedAt = 0;
  let lastDebugAt = 0;
  let lastDecodeAttemptAt = 0;
  let decodeAttemptCount = 0;
  const debugState = {
    frames: 0,
    detectorSupported: null,
    detectorRuns: 0,
    detectorCandidateTotal: 0,
    detectorMultiFrames: 0,
    detectorZeroStreak: 0,
    detectorDegraded: false,
    compatCandidateLast: 0,
    compatMergedWindowSize: 0,
    fallbackRuns: 0,
    fallbackHits: 0,
    lastDetectorCandidates: 0,
    lastDecodedText: ""
  };

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.createElement("canvas");
      ctx = canvas.getContext("2d", {
        willReadFrequently: true
      });
    }
    return { canvas, ctx };
  }

  function ensureGridCanvas() {
    if (!gridCanvas) {
      gridCanvas = document.createElement("canvas");
      gridCtx = gridCanvas.getContext("2d", {
        willReadFrequently: true
      });
    }
    return { canvas: gridCanvas, ctx: gridCtx };
  }

  function getSnapshotDataUrl(targetCanvas, hasResult = true) {
    if (!hasResult || !targetCanvas?.width || !targetCanvas?.height) return "";
    return targetCanvas.toDataURL("image/jpeg", SNAPSHOT_QUALITY);
  }

  function resetRuntimeState() {
    processing = false;
    lastScannedText = "";
    lastScannedAt = 0;
    lastDebugAt = 0;
    lastDecodeAttemptAt = 0;
    decodeAttemptCount = 0;
    debugState.frames = 0;
    debugState.detectorSupported = null;
    debugState.detectorRuns = 0;
    debugState.detectorCandidateTotal = 0;
    debugState.detectorMultiFrames = 0;
    debugState.detectorZeroStreak = 0;
    debugState.detectorDegraded = !detectorEnabled;
    debugState.compatCandidateLast = 0;
    debugState.compatMergedWindowSize = 0;
    debugState.fallbackRuns = 0;
    debugState.fallbackHits = 0;
    debugState.lastDetectorCandidates = 0;
    debugState.lastDecodedText = "";
  }

  function reportDebug(force = false) {
    if (!onDebug) return;
    const now = Date.now();
    if (!force && now - lastDebugAt < 1000) return;
    lastDebugAt = now;
    onDebug({
      ...debugState,
      avgDetectorCandidates:
        debugState.detectorRuns > 0
          ? Number((debugState.detectorCandidateTotal / debugState.detectorRuns).toFixed(2))
          : 0,
      ts: now
    });
  }

  function shouldIgnoreResult(text) {
    const now = Date.now();
    const normalizedText = String(text || "").trim();

    if (!normalizedText) {
      return true;
    }

    if (
      processing ||
      (normalizedText === lastScannedText && now - lastScannedAt < debounceMs)
    ) {
      return true;
    }

    processing = true;
    lastScannedText = normalizedText;
    lastScannedAt = now;
    return false;
  }

  function doneProcessing() {
    processing = false;
  }

  function clearCompatSeen() {
    compatSeenMap.clear();
    debugState.compatMergedWindowSize = 0;
  }

  function buildCompatMergedCandidates(candidates = [], now = Date.now()) {
    for (const item of candidates) {
      const text = String(item?.text || "").trim();
      if (!text) continue;
      const existing = compatSeenMap.get(text);
      compatSeenMap.set(text, {
        text,
        bounds: item?.bounds || existing?.bounds || null,
        lastSeen: now,
        hits: (existing?.hits || 0) + 1
      });
    }

    for (const [key, value] of compatSeenMap.entries()) {
      if (now - value.lastSeen > COMPAT_MERGE_WINDOW_MS) {
        compatSeenMap.delete(key);
      }
    }

    const merged = Array.from(compatSeenMap.values())
      .sort((a, b) => {
        if (b.hits !== a.hits) return b.hits - a.hits;
        return b.lastSeen - a.lastSeen;
      })
      .map(item => ({ text: item.text, bounds: item.bounds }));
    debugState.compatMergedWindowSize = merged.length;
    return merged;
  }

  function isExpectedDecodeMissError(error) {
    const name = String(error?.name || "");
    const message = String(error?.message || "");
    return (
      name === "NotFoundException" ||
      name.startsWith("NotFoundException") ||
      name === "ChecksumException" ||
      name.startsWith("ChecksumException") ||
      name === "FormatException" ||
      name.startsWith("FormatException") ||
      message.includes("ChecksumException") ||
      message.includes("FormatException") ||
      message.includes("No MultiFormat Readers were able to detect the code")
    );
  }

  function buildCandidateBounds(item, canvasWidth, canvasHeight) {
    const boundingBox = item?.boundingBox;
    if (
      boundingBox &&
      Number.isFinite(boundingBox.x) &&
      Number.isFinite(boundingBox.y) &&
      Number.isFinite(boundingBox.width) &&
      Number.isFinite(boundingBox.height)
    ) {
      const left = Math.max(0, boundingBox.x);
      const top = Math.max(0, boundingBox.y);
      const width = Math.max(0, boundingBox.width);
      const height = Math.max(0, boundingBox.height);
      return {
        leftPct: Math.min(100, (left / canvasWidth) * 100),
        topPct: Math.min(100, (top / canvasHeight) * 100),
        widthPct: Math.min(100, (width / canvasWidth) * 100),
        heightPct: Math.min(100, (height / canvasHeight) * 100)
      };
    }

    const cornerPoints = Array.isArray(item?.cornerPoints) ? item.cornerPoints : [];
    if (!cornerPoints.length) return null;
    const xs = cornerPoints.map(point => Number(point?.x)).filter(Number.isFinite);
    const ys = cornerPoints.map(point => Number(point?.y)).filter(Number.isFinite);
    if (!xs.length || !ys.length) return null;
    const minX = Math.max(0, Math.min(...xs));
    const maxX = Math.max(minX, Math.max(...xs));
    const minY = Math.max(0, Math.min(...ys));
    const maxY = Math.max(minY, Math.max(...ys));
    return {
      leftPct: Math.min(100, (minX / canvasWidth) * 100),
      topPct: Math.min(100, (minY / canvasHeight) * 100),
      widthPct: Math.min(100, ((maxX - minX) / canvasWidth) * 100),
      heightPct: Math.min(100, ((maxY - minY) / canvasHeight) * 100)
    };
  }

  function getQrDetector() {
    if (typeof window === "undefined" || typeof window.BarcodeDetector !== "function") {
      return null;
    }
    if (qrDetector) return qrDetector;
    try {
      qrDetector = new window.BarcodeDetector({ formats: ["qr_code"] });
      return qrDetector;
    } catch (error) {
      console.warn("BarcodeDetector 初始化失败，跳过多码检测", error);
      return null;
    }
  }

  async function detectMultipleQrCodes(targetCanvas, decodedText) {
    if (!detectorEnabled) {
      return {
        detectorSupported: false,
        hasMultipleCodes: false,
        candidates: decodedText ? [{ text: String(decodedText || "").trim(), bounds: null }] : [],
        snapshotDataUrl: getSnapshotDataUrl(targetCanvas, Boolean(decodedText))
      };
    }

    const detector = getQrDetector();
    if (!detector) {
      return {
        detectorSupported: false,
        hasMultipleCodes: false,
        candidates: decodedText ? [{ text: String(decodedText || "").trim(), bounds: null }] : [],
        snapshotDataUrl: getSnapshotDataUrl(targetCanvas, Boolean(decodedText))
      };
    }

    try {
      const detected = await detector.detect(targetCanvas);
      const candidatesMap = new Map();
      (detected || []).forEach(item => {
        const value = String(item?.rawValue || "").trim();
        if (!value) return;
        if (!candidatesMap.has(value)) {
          candidatesMap.set(value, {
            text: value,
            bounds: buildCandidateBounds(item, targetCanvas.width, targetCanvas.height)
          });
        }
      });
      const candidates = Array.from(candidatesMap.values());
      const values = candidates.map(item => item.text);
      const normalizedDecodedText = String(decodedText || "").trim();
      if (normalizedDecodedText && !values.includes(normalizedDecodedText)) {
        candidates.unshift({ text: normalizedDecodedText, bounds: null });
      }

      return {
        detectorSupported: true,
        hasMultipleCodes: candidates.length > 1,
        candidates,
        snapshotDataUrl: getSnapshotDataUrl(
          targetCanvas,
          candidates.length > 1 || Boolean(normalizedDecodedText)
        )
      };
    } catch (error) {
      return {
        detectorSupported: true,
        hasMultipleCodes: false,
        candidates: decodedText ? [{ text: String(decodedText || "").trim(), bounds: null }] : [],
        snapshotDataUrl: getSnapshotDataUrl(targetCanvas, Boolean(decodedText))
      };
    }
  }

  function getDecodeOutputSize(sourceWidth, sourceHeight) {
    const limit = Math.max(320, Number(maxDecodeSide) || DEFAULT_MAX_DECODE_SIDE);
    const longestSide = Math.max(sourceWidth, sourceHeight);
    if (!longestSide || longestSide <= limit) {
      return {
        width: sourceWidth,
        height: sourceHeight
      };
    }

    const scale = limit / longestSide;
    return {
      width: Math.max(1, Math.round(sourceWidth * scale)),
      height: Math.max(1, Math.round(sourceHeight * scale))
    };
  }

  async function tryDecodeFromCanvas(targetCanvas, targetReader = qrReader) {
    try {
      return await targetReader.decodeFromCanvas(targetCanvas);
    } catch (error) {
      if (!isExpectedDecodeMissError(error)) {
        throw error;
      }
      return null;
    }
  }

  async function detectByCompatGrid(frameCanvas, maxCrops = Number.POSITIVE_INFINITY) {
    const width = frameCanvas.width;
    const height = frameCanvas.height;
    if (!width || !height) {
      return { candidates: [], snapshotDataUrl: "" };
    }

    const { canvas: tmpCanvas, ctx: tmpCtx } = ensureGridCanvas();
    if (!tmpCtx) {
      return { candidates: [], snapshotDataUrl: "" };
    }

    const candidatesMap = new Map();
    for (let i = 0; i < COMPAT_GRID_CROPS.length; i += 1) {
      if (i >= maxCrops) break;
      const [x, y, w, h] = COMPAT_GRID_CROPS[i];
      const sx = Math.max(0, Math.floor(width * x));
      const sy = Math.max(0, Math.floor(height * y));
      const sw = Math.max(1, Math.floor(width * w));
      const sh = Math.max(1, Math.floor(height * h));
      if (sx + sw > width || sy + sh > height) continue;

      tmpCanvas.width = sw;
      tmpCanvas.height = sh;
      tmpCtx.drawImage(frameCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
      const result = await tryDecodeFromCanvas(tmpCanvas);
      const text = String(result?.getText?.() || "").trim();
      if (!text || candidatesMap.has(text)) continue;

      candidatesMap.set(text, {
        text,
        bounds: {
          leftPct: Number(((sx / width) * 100).toFixed(2)),
          topPct: Number(((sy / height) * 100).toFixed(2)),
          widthPct: Number(((sw / width) * 100).toFixed(2)),
          heightPct: Number(((sh / height) * 100).toFixed(2))
        }
      });

      // 已有多个候选时提前结束，降低单帧耗时
      if (candidatesMap.size >= 3) break;
    }

    return {
      candidates: Array.from(candidatesMap.values()),
      snapshotDataUrl: getSnapshotDataUrl(frameCanvas, candidatesMap.size > 0)
    };
  }

  function drawCenterRegion(video, targetCanvas, targetCtx, cropRatio) {
    const sourceWidth = Math.round(video.videoWidth * cropRatio);
    const sourceHeight = Math.round(video.videoHeight * cropRatio);
    const sx = Math.max(0, Math.floor((video.videoWidth - sourceWidth) / 2));
    const sy = Math.max(0, Math.floor((video.videoHeight - sourceHeight) / 2));
    const outputSize = getDecodeOutputSize(sourceWidth, sourceHeight);

    targetCanvas.width = outputSize.width;
    targetCanvas.height = outputSize.height;

    targetCtx.drawImage(
      video,
      sx,
      sy,
      sourceWidth,
      sourceHeight,
      0,
      0,
      outputSize.width,
      outputSize.height
    );
  }

  function drawFrameRegion(video, targetCanvas, targetCtx) {
    const frame = frameEl?.value;
    const videoRect = video.getBoundingClientRect?.();
    const frameRect = frame?.getBoundingClientRect?.();
    if (
      !frameRect ||
      !videoRect ||
      !Number.isFinite(videoRect.width) ||
      !Number.isFinite(videoRect.height) ||
      videoRect.width <= 0 ||
      videoRect.height <= 0
    ) {
      drawCenterRegion(video, targetCanvas, targetCtx, 0.72);
      return;
    }

    const visibleWidth = videoRect.width;
    const visibleHeight = videoRect.height;
    const sourceWidth = video.videoWidth;
    const sourceHeight = video.videoHeight;
    if (!sourceWidth || !sourceHeight) {
      drawCenterRegion(video, targetCanvas, targetCtx, 0.72);
      return;
    }

    const coverScale = Math.max(visibleWidth / sourceWidth, visibleHeight / sourceHeight);
    const renderedWidth = sourceWidth * coverScale;
    const renderedHeight = sourceHeight * coverScale;
    const offsetX = (renderedWidth - visibleWidth) / 2;
    const offsetY = (renderedHeight - visibleHeight) / 2;

    const frameLeft = Math.min(
      visibleWidth,
      Math.max(0, frameRect.left - videoRect.left)
    );
    const frameTop = Math.min(
      visibleHeight,
      Math.max(0, frameRect.top - videoRect.top)
    );
    const frameWidth = Math.min(visibleWidth - frameLeft, Math.max(0, frameRect.width));
    const frameHeight = Math.min(visibleHeight - frameTop, Math.max(0, frameRect.height));

    if (frameWidth <= 0 || frameHeight <= 0) {
      drawCenterRegion(video, targetCanvas, targetCtx, 0.72);
      return;
    }

    const sx = Math.max(0, Math.floor((frameLeft + offsetX) / coverScale));
    const sy = Math.max(0, Math.floor((frameTop + offsetY) / coverScale));
    const sw = Math.max(1, Math.floor(frameWidth / coverScale));
    const sh = Math.max(1, Math.floor(frameHeight / coverScale));
    const outputSize = getDecodeOutputSize(sw, sh);

    targetCanvas.width = outputSize.width;
    targetCanvas.height = outputSize.height;
    targetCtx.drawImage(video, sx, sy, sw, sh, 0, 0, outputSize.width, outputSize.height);
  }

  async function tryDecodeInCenterRegion(
    video,
    targetCanvas,
    targetCtx,
    cropRatio,
    targetReader = qrReader
  ) {
    drawCenterRegion(video, targetCanvas, targetCtx, cropRatio);
    return tryDecodeFromCanvas(targetCanvas, targetReader);
  }

  function recordDetectorInfo(detectorInfo) {
    debugState.detectorSupported = detectorInfo.detectorSupported;
    debugState.detectorRuns += 1;
    debugState.lastDetectorCandidates = detectorInfo.candidates.length;
    debugState.detectorCandidateTotal += detectorInfo.candidates.length;
    if (detectorInfo.candidates.length > 1) {
      debugState.detectorMultiFrames += 1;
    }

    if (detectorInfo.detectorSupported) {
      detectorZeroStreak = detectorInfo.candidates.length > 0 ? 0 : detectorZeroStreak + 1;
    } else {
      detectorZeroStreak = 0;
    }
    if (detectorEnabled && detectorZeroStreak >= DETECTOR_ZERO_STREAK_LIMIT) {
      detectorEnabled = false;
    }
    debugState.detectorZeroStreak = detectorZeroStreak;
    debugState.detectorDegraded = !detectorEnabled;
  }

  function shouldRunDeepScan() {
    const every = Math.max(1, Number(deepScanEvery) || DEFAULT_DEEP_SCAN_EVERY);
    return decodeAttemptCount % every === 0;
  }

  async function emitDecodedPayload(payload) {
    const text = String(payload?.text || "").trim();
    if (!text) return false;

    debugState.fallbackHits += 1;
    debugState.lastDecodedText = text;
    if (shouldIgnoreResult(text)) {
      return true;
    }

    try {
      await onScanSuccess?.({
        ...payload,
        text
      });
    } finally {
      doneProcessing();
    }

    return true;
  }

  async function tryQrFastPath(currentCanvas) {
    debugState.fallbackRuns += 1;
    const result = await tryDecodeFromCanvas(currentCanvas, qrReader);
    const text = String(result?.getText?.() || "").trim();
    if (!text) return false;

    const multipleInfo = await detectMultipleQrCodes(currentCanvas, text);
    recordDetectorInfo(multipleInfo);

    return emitDecodedPayload({
      text,
      detectorSupported: multipleInfo.detectorSupported,
      hasMultipleCodes: multipleInfo.hasMultipleCodes,
      candidates: multipleInfo.candidates.length
        ? multipleInfo.candidates
        : [{ text, bounds: null }],
      snapshotDataUrl: multipleInfo.snapshotDataUrl,
      requiresConfirm: multipleInfo.hasMultipleCodes,
      source: "qr-fast"
    });
  }

  async function decodeFrame() {
    if (!decoding || destroyed) return;

    const video = videoEl?.value;
    if (!video || video.readyState < 2 || video.videoWidth <= 0 || video.videoHeight <= 0) {
      rafId = requestAnimationFrame(decodeFrame);
      return;
    }

    const now = Date.now();
    if (now - lastDecodeAttemptAt < scanIntervalMs) {
      rafId = requestAnimationFrame(decodeFrame);
      return;
    }
    lastDecodeAttemptAt = now;
    decodeAttemptCount += 1;

    try {
      const { canvas: currentCanvas, ctx: currentCtx } = ensureCanvas();
      debugState.frames += 1;

      currentCtx.imageSmoothingEnabled = false;
      // 优先按真实取景框区域解码，和用户看到的扫描框保持一致
      drawFrameRegion(video, currentCanvas, currentCtx);

      if (!forceCompatOnly) {
        if (await tryQrFastPath(currentCanvas)) {
          reportDebug();
          return;
        }

        if (!shouldRunDeepScan()) {
          reportDebug();
          return;
        }
      }

      if (forceCompatOnly) {
        debugState.detectorSupported = false;
        debugState.detectorDegraded = true;
        debugState.detectorZeroStreak = 0;
        debugState.detectorRuns += 1;

        const quickCompatInfo = await detectByCompatGrid(currentCanvas, QUICK_COMPAT_MAX_CROPS);
        debugState.compatCandidateLast = quickCompatInfo.candidates.length;
        const quickMergedCandidates = buildCompatMergedCandidates(
          quickCompatInfo.candidates,
          Date.now()
        );

        if (quickMergedCandidates.length) {
          const primaryText = String(quickMergedCandidates[0]?.text || "").trim();
          if (!primaryText) {
            reportDebug();
            return;
          }
          debugState.fallbackRuns += 1;
          debugState.fallbackHits += 1;
          debugState.lastDecodedText = primaryText;
          if (!shouldIgnoreResult(primaryText)) {
            try {
              await onScanSuccess?.({
                text: primaryText,
                detectorSupported: false,
                hasMultipleCodes: quickMergedCandidates.length > 1,
                candidates: quickMergedCandidates,
                snapshotDataUrl: quickCompatInfo.snapshotDataUrl
              });
            } finally {
              doneProcessing();
            }
          }
          reportDebug();
          return;
        }
      }

      /**
       * 先尝试原生多码检测：可一次拿到取景框内全部二维码（更接近微信体验）。
       * 如果浏览器不支持或本帧未检出，再退回 ZXing 单码解码。
       */
      const detectorInfo = await detectMultipleQrCodes(currentCanvas, "");
      debugState.detectorSupported = detectorInfo.detectorSupported;
      debugState.detectorRuns += 1;
      debugState.lastDetectorCandidates = detectorInfo.candidates.length;
      debugState.detectorCandidateTotal += detectorInfo.candidates.length;
      if (detectorInfo.candidates.length > 1) {
        debugState.detectorMultiFrames += 1;
      }

      if (detectorInfo.detectorSupported) {
        detectorZeroStreak = detectorInfo.candidates.length > 0 ? 0 : detectorZeroStreak + 1;
      } else {
        detectorZeroStreak = 0;
      }
      if (detectorEnabled && detectorZeroStreak >= DETECTOR_ZERO_STREAK_LIMIT) {
        detectorEnabled = false;
      }
      debugState.detectorZeroStreak = detectorZeroStreak;
      debugState.detectorDegraded = !detectorEnabled;

      if (detectorEnabled && detectorZeroStreak >= PRE_DEGRADE_COMPAT_START) {
        const quickCompatInfo = await detectByCompatGrid(currentCanvas, QUICK_COMPAT_MAX_CROPS);
        const quickMergedCandidates = buildCompatMergedCandidates(
          quickCompatInfo.candidates,
          Date.now()
        );
        debugState.compatCandidateLast = quickCompatInfo.candidates.length;
        if (quickMergedCandidates.length) {
          const primaryText = String(quickMergedCandidates[0]?.text || "").trim();
          if (!primaryText) {
            reportDebug();
            return;
          }
          debugState.fallbackRuns += 1;
          debugState.fallbackHits += 1;
          debugState.lastDecodedText = primaryText;
          if (!shouldIgnoreResult(primaryText)) {
            try {
              await onScanSuccess?.({
                text: primaryText,
                detectorSupported: false,
                hasMultipleCodes: quickMergedCandidates.length > 1,
                candidates: quickMergedCandidates,
                snapshotDataUrl: quickCompatInfo.snapshotDataUrl
              });
            } finally {
              doneProcessing();
            }
          }
          reportDebug();
          return;
        }
      }

      if (!detectorEnabled) {
        const compatInfo = await detectByCompatGrid(currentCanvas);
        debugState.compatCandidateLast = compatInfo.candidates.length;
        const mergedCandidates = buildCompatMergedCandidates(compatInfo.candidates, Date.now());
        if (mergedCandidates.length) {
          const primaryText = String(mergedCandidates[0]?.text || "").trim();
          if (!primaryText) {
            reportDebug();
            return;
          }

          debugState.fallbackRuns += 1;
          debugState.fallbackHits += 1;
          debugState.lastDecodedText = primaryText;
          if (!shouldIgnoreResult(primaryText)) {
            try {
              await onScanSuccess?.({
                text: primaryText,
                detectorSupported: false,
                hasMultipleCodes: mergedCandidates.length > 1,
                candidates: mergedCandidates,
                snapshotDataUrl: compatInfo.snapshotDataUrl
              });
            } finally {
              doneProcessing();
            }
          }
          reportDebug();
          return;
        }
      }

      if (detectorInfo.detectorSupported && detectorInfo.candidates.length) {
        clearCompatSeen();
        const primaryText = String(detectorInfo.candidates[0]?.text || "").trim();
        if (!primaryText) {
          reportDebug();
          return;
        }

        if (!shouldIgnoreResult(primaryText)) {
          try {
            debugState.lastDecodedText = primaryText;
            await onScanSuccess?.({
              text: primaryText,
              detectorSupported: true,
              hasMultipleCodes: detectorInfo.candidates.length > 1,
              candidates: detectorInfo.candidates,
              snapshotDataUrl: detectorInfo.snapshotDataUrl
            });
          } finally {
            doneProcessing();
          }
        }
        reportDebug();
        return;
      }

      debugState.fallbackRuns += 1;
      let result = await tryDecodeFromCanvas(currentCanvas);
      if (!result) {
        result = await tryDecodeInCenterRegion(video, currentCanvas, currentCtx, 0.58);
      }

      if (result?.getText) {
        const text = String(result.getText() || "").trim();
        if (!text) {
          reportDebug();
          return;
        }

        debugState.fallbackHits += 1;
        debugState.lastDecodedText = text;
        if (!shouldIgnoreResult(text)) {
          try {
            const multipleInfo = await detectMultipleQrCodes(currentCanvas, text);
            await onScanSuccess?.({
              text,
              detectorSupported: multipleInfo.detectorSupported,
              hasMultipleCodes: multipleInfo.hasMultipleCodes,
              candidates: multipleInfo.candidates,
              snapshotDataUrl: multipleInfo.snapshotDataUrl
            });
          } finally {
            doneProcessing();
          }
        }
      }
      reportDebug();
    } catch (error) {
      console.warn("扫码解析异常", error);
      reportDebug(true);
    } finally {
      if (decoding && !destroyed) {
        rafId = requestAnimationFrame(decodeFrame);
      }
    }
  }

  function start() {
    if (decoding) return;
    destroyed = false;
    decoding = true;
    detectorEnabled = !forceCompatOnly;
    detectorZeroStreak = 0;
    clearCompatSeen();
    resetRuntimeState();
    rafId = requestAnimationFrame(decodeFrame);
  }

  function stop() {
    decoding = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function destroy() {
    stop();
    destroyed = true;
    resetRuntimeState();

    try {
      qrReader.reset?.();
    } catch (error) {
      console.warn("重置 reader 失败", error);
    }

    canvas = null;
    ctx = null;
    gridCanvas = null;
    gridCtx = null;
    clearCompatSeen();
  }

  return {
    start,
    stop,
    destroy
  };
}
