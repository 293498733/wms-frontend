<template>
  <el-dialog
    :model-value="visible"
    title="预生成二维码"
    width="980px"
    append-to-body
    destroy-on-close
    @update:model-value="$emit('update:visible', $event)"
    @closed="resetDialog"
  >
    <template v-if="!generated">
      <el-alert
        class="mb12"
        type="info"
        show-icon
        :closable="false"
        title="二维码只会写入预生成表，扫码正式入库后才会写入物品信息表。"
      />

      <el-form :model="form" label-width="90px">
        <el-row :gutter="16">
          <el-col :span="8">
            <el-form-item label="有效期">
              <el-select v-model="form.validDays" style="width: 100%">
                <el-option label="30天" :value="30" />
                <el-option label="60天" :value="60" />
                <el-option label="90天" :value="90" />
                <el-option label="180天" :value="180" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="16">
            <el-form-item label="备注">
              <el-input v-model="form.remark" maxlength="200" show-word-limit placeholder="可填写本次生成用途" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>

      <el-table :data="generateLines" border max-height="420">
        <el-table-column label="规格型号名称" prop="itemName" min-width="220" show-overflow-tooltip />
        <el-table-column label="物品分类名称" min-width="140" show-overflow-tooltip>
          <template #default="{ row }">
            {{ resolveCategoryName(null, row) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="品牌名称" min-width="140" show-overflow-tooltip>
          <template #default="{ row }">
            {{ resolveBrandName(null, row) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="编号" prop="itemCode" min-width="140" show-overflow-tooltip />
        <el-table-column label="单位" prop="unit" width="90" />
        <el-table-column label="当前数量" prop="goodsCount" width="100" align="center" />
        <el-table-column label="生成数量" width="180" align="center">
          <template #default="{ row }">
            <el-input-number v-model="row.quantity" :min="1" :max="1000" :step="1" controls-position="right" />
          </template>
        </el-table-column>
      </el-table>

      <div class="summary-line">
        已选择 {{ generateLines.length }} 个规格型号，本次将预生成 {{ totalQuantity }} 个二维码。
      </div>
    </template>

    <template v-else>
      <div class="result-toolbar">
        <div>
          <div class="batch-no">批次号：{{ result.batchNo }}</div>
          <div class="result-sub">共 {{ qrRecords.length }} 个二维码，有效期 {{ result.validDays }} 天。</div>
        </div>
        <div class="toolbar-actions">
          <el-button icon="Document" @click="exportCsv">导出数据</el-button>
          <el-button icon="Picture" @click="downloadQrSheet">下载二维码合集</el-button>
          <el-button icon="Printer" @click="exportHtml">打印HTML</el-button>
        </div>
      </div>

      <el-table :data="qrRecords" border max-height="520">
        <el-table-column label="二维码" width="120" align="center">
          <template #default="{ row }">
            <img class="qr-preview" :src="row.qrDataUrl" :alt="row.preCode" />
          </template>
        </el-table-column>
        <el-table-column label="预生成编码" prop="preCode" min-width="220" show-overflow-tooltip />
        <el-table-column label="品牌名称" prop="brandName" min-width="140" show-overflow-tooltip />
        <el-table-column label="物品分类名称" prop="categoryName" min-width="150" show-overflow-tooltip />
        <el-table-column label="规格型号名称" prop="itemName" min-width="180" show-overflow-tooltip />
        <el-table-column label="规格型号编号" prop="itemCode" min-width="140" show-overflow-tooltip />
        <el-table-column label="过期时间" prop="expireTime" min-width="170" />
        <el-table-column label="操作" width="120" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="downloadSingle(row)">下载</el-button>
          </template>
        </el-table-column>
      </el-table>
    </template>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="$emit('update:visible', false)">{{ generated ? '关闭' : '取消' }}</el-button>
        <el-button v-if="!generated" type="primary" :loading="loading" @click="handleGenerate">
          确认生成
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, getCurrentInstance, ref, watch } from 'vue'
import QRCode from 'qrcode'
import { saveAs } from 'file-saver'

import { generateItemSkuQrPre } from '@/api/wms/itemSkuQrPre'
import { useWmsStore } from '@/store/modules/wms'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  selectedItems: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:visible', 'success'])

const { proxy } = getCurrentInstance()
const wmsStore = useWmsStore()

const loading = ref(false)
const generated = ref(false)
const generateLines = ref([])
const qrRecords = ref([])
const result = ref({})

const form = ref({
  validDays: 90,
  remark: ''
})

const totalQuantity = computed(() => generateLines.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0))

watch(
  () => props.visible,
  visible => {
    if (visible) {
      generateLines.value = props.selectedItems.map(item => ({
        ...item,
        quantity: 1
      }))
    }
  }
)

async function handleGenerate() {
  if (!generateLines.value.length) {
    proxy?.$modal?.msgWarning?.('请先选择需要生成二维码的规格型号')
    return
  }
  if (totalQuantity.value > 1000) {
    proxy?.$modal?.msgWarning?.('单次最多生成1000个二维码')
    return
  }

  loading.value = true
  try {
    const payload = {
      validDays: form.value.validDays,
      remark: form.value.remark,
      items: generateLines.value.map(item => ({
        itemId: item.id,
        quantity: item.quantity
      }))
    }
    const res = await generateItemSkuQrPre(payload)
    const data = res.data || res
    const records = data.records || []
    const selectedItemMap = new Map(generateLines.value.map(item => [String(item.id), item]))
    qrRecords.value = await Promise.all(records.map(async record => {
      const sourceItem = selectedItemMap.get(String(record.itemId))
      return {
        ...record,
        brandName: resolveBrandName(record, sourceItem),
        categoryName: resolveCategoryName(record, sourceItem),
        itemName: normalizeText(record.itemName) || normalizeText(sourceItem?.itemName),
        itemCode: normalizeText(record.itemCode) || normalizeText(sourceItem?.itemCode),
        qrPayload: record.preCode,
        qrDataUrl: await QRCode.toDataURL(record.preCode, {
          errorCorrectionLevel: 'M',
          margin: 1,
          width: 180
        })
      }
    }))
    result.value = data
    generated.value = true
    emit('success', data)
    proxy?.$modal?.msgSuccess?.('二维码预生成成功')
  } finally {
    loading.value = false
  }
}

function resetDialog() {
  loading.value = false
  generated.value = false
  generateLines.value = []
  qrRecords.value = []
  result.value = {}
  form.value = {
    validDays: 90,
    remark: ''
  }
}

function exportCsv() {
  const header = ['批次号', '预生成编码', '规格型号ID', '品牌名称', '物品分类名称', '规格型号编号', '规格型号名称', '状态', '过期时间']
  const rows = qrRecords.value.map(row => [
    row.batchNo,
    row.preCode,
    row.itemId,
    row.brandName,
    row.categoryName,
    row.itemCode,
    row.itemName,
    row.status,
    row.expireTime
  ])
  const csv = [header, ...rows]
    .map(row => row.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n')
  saveAs(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), `${result.value.batchNo || 'qrcode'}-data.csv`)
}

async function downloadQrSheet() {
  if (!qrRecords.value.length) return
  const pageSize = 80
  const pages = []
  for (let index = 0; index < qrRecords.value.length; index += pageSize) {
    pages.push(qrRecords.value.slice(index, index + pageSize))
  }
  for (let index = 0; index < pages.length; index++) {
    await renderQrSheet(pages[index], index + 1, pages.length)
  }
}

async function renderQrSheet(records, pageNo, totalPages) {
  const cellWidth = 260
  const columns = 4
  const titleMaxWidth = 220
  const codeMaxWidth = 230
  const titleFont = '13px Arial'
  const codeFontSize = 12
  const lineHeight = 17
  const measureCanvas = document.createElement('canvas')
  const measureCtx = measureCanvas.getContext('2d')
  measureCtx.font = titleFont
  const maxTitleLines = Math.max(
    1,
    ...records.map(record => wrapTextLines(measureCtx, getQrTitle(record), titleMaxWidth).length)
  )
  const cellHeight = Math.max(300, 228 + maxTitleLines * lineHeight)
  const rows = Math.ceil(records.length / columns)
  const canvas = document.createElement('canvas')
  canvas.width = columns * cellWidth
  canvas.height = rows * cellHeight
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  ctx.fillStyle = '#1f2937'

  for (let index = 0; index < records.length; index++) {
    const record = records[index]
    const col = index % columns
    const row = Math.floor(index / columns)
    const x = col * cellWidth
    const y = row * cellHeight
    const image = await loadImage(record.qrDataUrl)
    ctx.drawImage(image, x + 40, y + 16, 180, 180)
    ctx.font = titleFont
    const titleLineCount = drawWrappedText(ctx, getQrTitle(record), x + cellWidth / 2, y + 204, titleMaxWidth, lineHeight)
    drawFittedText(ctx, getQrCodeLabel(record), x + cellWidth / 2, y + 204 + titleLineCount * lineHeight + 6, codeMaxWidth, codeFontSize)
  }

  await new Promise(resolve => {
    canvas.toBlob(blob => {
      if (blob) {
        const suffix = totalPages > 1 ? `-${pageNo}` : ''
        saveAs(blob, `${result.value.batchNo || 'qrcode'}-sheet${suffix}.png`)
      }
      resolve()
    })
  })
}

function exportHtml() {
  const cards = qrRecords.value.map(row => `
    <section class="card">
      <img src="${row.qrDataUrl}" alt="${escapeHtml(row.preCode)}" />
      <strong>${escapeHtml(getQrTitle(row))}</strong>
      <span>${escapeHtml(getQrCodeLabel(row))}</span>
    </section>
  `).join('')
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(result.value.batchNo || '二维码')}</title>
<style>
body{font-family:Arial,"Microsoft YaHei",sans-serif;margin:20px;color:#1f2937}
.grid{display:grid;grid-template-columns:repeat(4,180px);gap:18px}
.card{break-inside:avoid;text-align:center;border:1px solid #dcdfe6;padding:10px}
.card img{width:150px;height:150px}
.card strong,.card span{display:block;overflow-wrap:anywhere;word-break:break-word;line-height:1.5}
.card strong{font-size:13px}
.card span{font-size:12px}
@media print{body{margin:10px}.card{page-break-inside:avoid}}
</style>
</head>
<body><h3>批次号：${escapeHtml(result.value.batchNo || '')}</h3><main class="grid">${cards}</main></body>
</html>`
  saveAs(new Blob([html], { type: 'text/html;charset=utf-8' }), `${result.value.batchNo || 'qrcode'}-print.html`)
}

function downloadSingle(row) {
  saveAs(dataUrlToBlob(row.qrDataUrl), `${row.preCode}.png`)
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

function dataUrlToBlob(dataUrl) {
  const parts = dataUrl.split(',')
  const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/png'
  const binary = atob(parts[1])
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new Blob([bytes], { type: mime })
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight) {
  const lines = wrapTextLines(ctx, text, maxWidth)
  if (!lines.length) return 0
  lines.forEach((line, index) => {
    ctx.fillText(line, x, y + index * lineHeight)
  })
  return lines.length
}

function wrapTextLines(ctx, text, maxWidth) {
  const value = normalizeText(text)
  if (!value) return []
  const parts = value.split('-').filter(Boolean)
  if (parts.length <= 1) {
    return breakLongText(ctx, value, maxWidth)
  }
  const lines = []
  let current = ''
  parts.forEach(part => {
    const candidate = current ? `${current}-${part}` : part
    if (!current || ctx.measureText(candidate).width <= maxWidth) {
      current = candidate
      return
    }
    lines.push(...breakLongText(ctx, current, maxWidth))
    current = part
  })
  if (current) {
    lines.push(...breakLongText(ctx, current, maxWidth))
  }
  return lines
}

function breakLongText(ctx, text, maxWidth) {
  const value = normalizeText(text)
  if (!value) return []
  const lines = []
  let current = ''
  Array.from(value).forEach(char => {
    const candidate = current + char
    if (!current || ctx.measureText(candidate).width <= maxWidth) {
      current = candidate
      return
    }
    lines.push(current)
    current = char
  })
  if (current) {
    lines.push(current)
  }
  return lines
}

function drawFittedText(ctx, text, x, y, maxWidth, fontSize) {
  const value = normalizeText(text)
  if (!value) return
  let currentFontSize = fontSize
  ctx.font = `${currentFontSize}px Arial`
  while (ctx.measureText(value).width > maxWidth && currentFontSize > 9) {
    currentFontSize -= 1
    ctx.font = `${currentFontSize}px Arial`
  }
  ctx.fillText(value, x, y)
}

function getQrTitle(row) {
  const brandName = normalizeText(row?.brandName)
  const categoryName = normalizeText(row?.categoryName)
  const itemName = normalizeText(row?.itemName)
  return [brandName, categoryName, itemName].filter(Boolean).join('-') || itemName
}

function getQrCodeLabel(row) {
  return normalizeText(row?.preCode)
}

function normalizeText(value) {
  return String(value ?? '').trim()
}

function resolveBrandName(record, sourceItem) {
  return normalizeText(record?.brandName)
    || normalizeText(record?.itemBrandName)
    || normalizeText(sourceItem?.brandName)
    || normalizeText(sourceItem?.itemBrandName)
    || normalizeText(sourceItem?.itemBrandInfo?.brandName)
    || normalizeText(getMapValue(wmsStore.itemBrandMap, sourceItem?.itemBrand)?.brandName)
}

function resolveCategoryName(record, sourceItem) {
  return normalizeText(record?.categoryName)
    || normalizeText(record?.itemCategoryName)
    || normalizeText(sourceItem?.categoryName)
    || normalizeText(sourceItem?.itemCategoryName)
    || normalizeText(sourceItem?.itemCategoryInfo?.categoryName)
    || normalizeText(getMapValue(wmsStore.itemCategoryMap, sourceItem?.itemCategory)?.categoryName)
}

function getMapValue(map, key) {
  if (key === null || key === undefined || !map?.get) return undefined
  return map.get(key) || map.get(String(key))
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
</script>

<style scoped>
.mb12 {
  margin-bottom: 12px;
}

.summary-line {
  margin-top: 12px;
  color: var(--el-text-color-secondary);
}

.result-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}

.batch-no {
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.result-sub {
  margin-top: 4px;
  color: var(--el-text-color-secondary);
}

.toolbar-actions {
  display: flex;
  gap: 8px;
}

.qr-preview {
  width: 80px;
  height: 80px;
}
</style>
