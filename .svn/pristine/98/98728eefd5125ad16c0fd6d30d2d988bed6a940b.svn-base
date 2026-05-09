<template>
  <div class="mobile-receipt">
    <div class="mobile-receipt__header">
      <div class="mobile-receipt__header-main">
        <div class="mobile-receipt__title">新增入库</div>
        <div class="mobile-receipt__desc">填写单据信息后，扫码或手动录入物品</div>
      </div>
      <el-button text @click="goHome">返回首页</el-button>
    </div>

    <el-card shadow="never" class="mobile-receipt__card">
      <template #header>
        <div class="mobile-receipt__section-title">入库单基本信息</div>
      </template>

      <el-form
        ref="receiptFormRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="mobile-receipt__form"
      >
        <el-form-item label="入库单号" prop="orderNo">
          <el-input v-model="form.orderNo" disabled />
        </el-form-item>

        <el-form-item label="入库类型" prop="optType">
          <el-select v-model="form.optType" placeholder="请选择入库类型" style="width: 100%" :disabled="isRepairMode">
            <el-option
              v-for="item in wms_receipt_type"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="仓库" prop="warehouseId">
          <el-select
            v-model="form.warehouseId"
            placeholder="请选择仓库"
            filterable
            style="width: 100%"
            @change="handleWarehouseChange"
          >
            <el-option
              v-for="item in warehouseList"
              :key="item.id"
              :label="item.warehouseName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="供应商" prop="merchantId">
          <el-select
            v-model="form.merchantId"
            placeholder="请选择供应商"
            clearable
            filterable
            style="width: 100%"
            @change="saveReceiptDraft"
          >
            <el-option
              v-for="item in merchantList"
              :key="item.id"
              :label="item.merchantName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="业务单号" prop="bizOrderNo">
          <el-input
            v-model="form.bizOrderNo"
            :placeholder="isRepairMode ? '返修模式下自动带入返修通知单号' : '请输入业务单号'"
            :disabled="isRepairMode"
            clearable
            @input="saveReceiptDraft"
          />
        </el-form-item>

        <el-form-item label="备注" prop="remark">
          <el-input
            v-model="form.remark"
            type="textarea"
            :rows="3"
            maxlength="100"
            show-word-limit
            placeholder="请输入备注"
            @input="saveReceiptDraft"
          />
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="mobile-receipt__card">
      <template #header>
        <div class="mobile-receipt__section-head">
          <span class="mobile-receipt__section-title">扫码录入</span>
          <span class="mobile-receipt__section-extra">已录入 {{ form.details.length }} 项物品</span>
        </div>
      </template>

      <div class="mobile-receipt__operate">
        <el-button type="primary" @click="openScanDialog">扫码录入</el-button>

        <el-input
          v-model="manualCode"
          placeholder="手动输入物品条码 / 物品编号"
          clearable
          @input="saveReceiptDraft"
          @keyup.enter="handleManualSearch"
        >
          <template #append>
            <el-button :loading="queryingItem" @click="handleManualSearch">
              录入
            </el-button>
          </template>
        </el-input>
      </div>

      <div class="mobile-receipt__tip">
        <template v-if="isRepairMode">
          当前为返修模式：仅可录入“返修通知单关联且当前仓未在库”的物品。
        </template>
        <template v-else>
          系统会先识别预生成二维码；能识别出规格型号时自动带入，识别不了时可手动选择规格型号后录入。
        </template>
      </div>
    </el-card>

    <el-card shadow="never" class="mobile-receipt__card">
      <template #header>
        <div class="mobile-receipt__section-head">
          <span class="mobile-receipt__section-title">物品明细</span>
          <span class="mobile-receipt__section-extra">共 {{ form.details.length }} 项</span>
        </div>
      </template>

      <div v-if="!form.details.length" class="mobile-receipt__empty">
        暂无物品，请先扫码或手动录入
      </div>

      <div v-else class="mobile-receipt__detail-list">
        <div
          v-for="(item, index) in form.details"
          :key="`${item.itemSku.id}_${index}`"
          class="mobile-receipt__detail-card"
        >
          <div class="mobile-receipt__detail-head">
            <div class="mobile-receipt__detail-main">
              <div class="mobile-receipt__detail-name">
                {{ item.itemSku.skuName || "-" }}
              </div>

              <div class="mobile-receipt__detail-sub">
                <span v-if="item.itemSku.barcode">条码：{{ item.itemSku.barcode }}</span>
                <span v-else-if="item.itemSku.skuCode">物品编码：{{ item.itemSku.skuCode }}</span>
              </div>
            </div>

            <el-button text type="danger" @click="handleDeleteDetail(index)">
              删除
            </el-button>
          </div>

          <div class="mobile-receipt__detail-info">
            <div class="mobile-receipt__info-block">
              <div class="mobile-receipt__info-label">规格型号名称</div>
              <div class="mobile-receipt__info-value">
                {{ item.item?.itemName || "-" }}
              </div>
            </div>

            <div v-if="getItemCategoryName(item.item)" class="mobile-receipt__info-block">
              <div class="mobile-receipt__info-label">物品分类</div>
              <div class="mobile-receipt__info-value">
                {{ getItemCategoryName(item.item) }}
              </div>
            </div>

            <div v-if="item.item?.itemCode" class="mobile-receipt__info-block">
              <div class="mobile-receipt__info-label">规格型号编码</div>
              <div class="mobile-receipt__info-value">
                {{ item.item.itemCode }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-card>

    <el-card shadow="never" class="mobile-receipt__card mobile-receipt__card--summary">
      <template #header>
        <div class="mobile-receipt__section-title">汇总</div>
      </template>

      <div class="mobile-receipt__summary-row">
        <span>物品数量</span>
        <span>{{ form.details.length }}</span>
      </div>
    </el-card>

    <div class="mobile-receipt__footer">
      <el-button class="mobile-receipt__footer-btn" @click="handleReset">重置</el-button>
      <el-button class="mobile-receipt__footer-btn" type="primary" plain :loading="loading" @click="save">
        暂存
      </el-button>
      <el-button class="mobile-receipt__footer-btn" type="primary" :loading="loading" @click="doWarehousing">
        完成入库
      </el-button>
    </div>

    <ScanReceiptDialog
      :key="scanDialogKey"
      v-model="scanDialogVisible"
      @scanned="handleScanResult"
    />

    <SkuSelectDrawer
      v-model="skuDrawerVisible"
      :scan-code="currentScanCode"
      :list="pendingSkuList"
      @confirm="handleConfirmSku"
      @update:modelValue="handleSkuDrawerModelValueChange"
    />
  </div>
</template>

<script setup name="MobileReceiptScan">
import { computed, getCurrentInstance, nextTick, onMounted, reactive, ref, toRefs } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { addReceiptOrder, warehousing } from '@/api/wms/receiptOrder'
import { listItemSkuPage } from '@/api/wms/itemSku'
import { getItemSkuQrPreByCode } from '@/api/wms/itemSkuQrPre'
import { useWmsStore } from '@/store/modules/wms'
import { generateNo } from '@/utils/ruoyi'
import ScanReceiptDialog from './components/ScanReceiptDialog.vue'
import SkuSelectDrawer from './components/SkuSelectDrawer.vue'

const router = useRouter()
const route = useRoute()
const wmsStore = useWmsStore()
const initialRepairMode = String(route.query.mode || '') === 'repair'
const initialNoticeNo = String(route.query.noticeNo || '').trim()
const isRepairMode = computed(() => initialRepairMode)
const routeNoticeNo = computed(() => initialNoticeNo)

const RECEIPT_DRAFT_CACHE_KEY = 'mobile_receipt_draft_cache_v1'

const receiptFormRef = ref()
const loading = ref(false)
const queryingItem = ref(false)

const scanDialogVisible = ref(false)
const scanDialogKey = ref(0)

const skuDrawerVisible = ref(false)
const pendingSkuList = ref([])
const currentScanCode = ref('')

const manualCode = ref('')
const { proxy } = getCurrentInstance()
const { wms_receipt_type } = proxy.useDict('wms_receipt_type')
const warehouseList = computed(() => wmsStore.warehouseList || [])
const merchantList = computed(() => wmsStore.merchantList || [])

function getDefaultForm() {
  return {
    id: undefined,
    orderNo: 'RK' + generateNo(),
    optType: isRepairMode.value ? '1' : '2',
    merchantId: undefined,
    bizOrderNo: routeNoticeNo.value || undefined,
    totalAmount: 0,
    orderStatus: 0,
    remark: undefined,
    warehouseId: undefined,
    totalQuantity: 0,
    details: []
  }
}

const data = reactive({
  form: getDefaultForm(),
  rules: {
    optType: [{ required: true, message: '请选择入库类型', trigger: ['blur', 'change'] }],
    warehouseId: [{ required: true, message: '请选择仓库', trigger: ['blur', 'change'] }],
    bizOrderNo: [
      {
        validator: (_, value, callback) => {
          if (String(form.value.optType || '') === '1' && !String(value || '').trim()) {
            callback(new Error('返修入库业务单号不能为空'))
            return
          }
          callback()
        },
        trigger: ['blur', 'change']
      }
    ]
  }
})

const { form, rules } = toRefs(data)

onMounted(async () => {
  if (!warehouseList.value.length) await wmsStore.getWarehouseList()
  if (!merchantList.value.length) await wmsStore.getMerchantList()
  if (!wmsStore.itemBrandList?.length) await wmsStore.getItemBrandList()
  if (isRepairMode.value) {
    form.value.optType = '1'
    if (routeNoticeNo.value) {
      form.value.bizOrderNo = routeNoticeNo.value
    }
  }
  await restoreReceiptDraftIfNeeded()
})

function cloneDeep(value) {
  return JSON.parse(JSON.stringify(value))
}

function getReceiptDraftCache() {
  return {
    form: cloneDeep(form.value || getDefaultForm()),
    manualCode: manualCode.value || '',
    currentScanCode: currentScanCode.value || '',
    pendingSkuList: cloneDeep(pendingSkuList.value || []),
    skuDrawerVisible: !!skuDrawerVisible.value,
    savedAt: Date.now()
  }
}

function saveReceiptDraft() {
  try {
    sessionStorage.setItem(RECEIPT_DRAFT_CACHE_KEY, JSON.stringify(getReceiptDraftCache()))
  } catch (error) {
    console.error('保存入库草稿失败', error)
  }
}

function getReceiptDraft() {
  try {
    const raw = sessionStorage.getItem(RECEIPT_DRAFT_CACHE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch (error) {
    console.error('读取入库草稿失败', error)
    return null
  }
}

function clearReceiptDraft() {
  try {
    sessionStorage.removeItem(RECEIPT_DRAFT_CACHE_KEY)
  } catch (error) {
    console.error('清理入库草稿失败', error)
  }
}

async function restoreReceiptDraft() {
  const cache = getReceiptDraft()
  if (!cache || !cache.form) return false

  form.value = {
    ...getDefaultForm(),
    ...cache.form,
    details: Array.isArray(cache.form.details) ? cache.form.details : []
  }

  manualCode.value = cache.manualCode || ''
  currentScanCode.value = cache.currentScanCode || ''
  pendingSkuList.value = Array.isArray(cache.pendingSkuList) ? cache.pendingSkuList : []
  skuDrawerVisible.value = !!cache.skuDrawerVisible

  await nextTick()
  receiptFormRef.value?.clearValidate?.()
  recalculateSummary(false)
  return true
}

async function restoreReceiptDraftIfNeeded() {
  const shouldRestore = route.query.restoreReceiptDraft === '1' || !!getReceiptDraft()
  if (!shouldRestore) return

  const restored = await restoreReceiptDraft()
  if (!restored) return

  ElMessage.success('已恢复之前录入的数据')

  const created = route.query.created === '1'
  const scanCode = String(route.query.scanCode || '').trim()

  if (created && scanCode) {
    await addScannedItem(scanCode)
  }

  if (route.query.restoreReceiptDraft || route.query.created || route.query.scanCode) {
    const keepQuery = isRepairMode.value
      ? { mode: 'repair', noticeNo: form.value.bizOrderNo || routeNoticeNo.value || undefined }
      : {}
    router.replace({ path: route.path, query: keepQuery })
  }
  if (isRepairMode.value) {
    form.value.optType = '1'
    if (routeNoticeNo.value) {
      form.value.bizOrderNo = routeNoticeNo.value
    }
  }
}

function goHome() {
  router.push('/m/index')
}

function openScanDialog() {
  if (!form.value.warehouseId) {
    ElMessage.warning('请先选择仓库')
    return
  }
  if (isRepairMode.value && !form.value.bizOrderNo) {
    ElMessage.warning('返修模式请先设置返修通知单号')
    return
  }
  scanDialogVisible.value = true
}

function handleWarehouseChange() {
  form.value.details.forEach(item => {
    item.warehouseId = form.value.warehouseId
  })
  saveReceiptDraft()
}

function recalculateSummary(shouldSave = true) {
  form.value.totalQuantity = form.value.details.length
  form.value.totalAmount = 0
  if (shouldSave) saveReceiptDraft()
}

function normalizeSkuPageRows(rows = []) {
  return (rows || []).map(row => {
    const itemSku = row?.itemSku || {}
    return {
      ...itemSku,
      id: row?.skuId || itemSku?.id,
      item: row?.item || {}
    }
  })
}

async function querySkuList(params) {
  const query = {
    pageNum: 1,
    pageSize: 20,
    ...params
  }
  if (isRepairMode.value) {
    query.repairNoticeNo = form.value.bizOrderNo
    query.warehouseId = form.value.warehouseId
    query.excludeInStock = true
  }
  const res = await listItemSkuPage(query)
  return normalizeSkuPageRows(res?.rows || [])
}

function getMatchedSkuList(list, code) {
  const codeStr = String(code || '').trim()
  if (!Array.isArray(list) || !list.length) return []

  const exactList = list.filter(it => {
    return String(it?.barcode || '') === codeStr ||
      String(it?.skuCode || '') === codeStr ||
      String(it?.id || '') === codeStr
  })

  return exactList.length ? exactList : list
}

async function resolveScannedSkuList(code) {
  const value = String(code || '').trim()
  if (!value) return []

  let rows = await querySkuList({ barcode: value })
  if (rows.length) return getMatchedSkuList(rows, value)

  rows = await querySkuList({ skuCode: value })
  if (rows.length) return getMatchedSkuList(rows, value)

  return []
}

async function resolvePreGeneratedCode(code) {
  const value = String(code || '').trim()
  if (!value) return null

  const res = await getItemSkuQrPreByCode(value)
  const record = res?.data
  if (!record) return null

  if (Number(record.status) === 1) {
    return null
  }

  if (Number(record.status) !== 0) {
    ElMessage.warning('该预生成二维码已使用、已作废或已过期')
    return { handled: true, valid: false }
  }

  return {
    handled: true,
    valid: true,
    record
  }
}

function getItemCategoryName(item) {
  if (!item) return ''
  if (item.itemCategoryName) return item.itemCategoryName
  if (item.itemCategoryLabel) return item.itemCategoryLabel
  if (item.itemCategoryInfo?.categoryName) return item.itemCategoryInfo.categoryName
  if (item.itemCategoryInfo?.itemCategoryName) return item.itemCategoryInfo.itemCategoryName
  if (item.itemCategoryInfo?.label) return item.itemCategoryInfo.label
  if (item.itemCategoryInfo?.name) return item.itemCategoryInfo.name
  return ''
}

function buildDetailFromSkuRow(row) {
  const item = row.item || {}

  return {
    id: undefined,
    itemSku: {
      ...row,
      id: row.id
    },
    item: {
      id: row.itemId || item.id,
      itemName: item.itemName || '',
      itemCode: item.itemCode || '',
      itemBrand: item.itemBrand || '',
      itemCategory: item.itemCategory || '',
      itemCategoryName: getItemCategoryName(item),
      itemCategoryLabel: item.itemCategoryLabel || ''
    },
    quantity: 1,
    amount: 0,
    warehouseId: form.value.warehouseId
  }
}

function addSkuRowToDetails(row) {
  const currentSkuId = row.id
  const currentBarcode = String(row.barcode || '').trim()
  const currentSkuCode = String(row.skuCode || '').trim()

  const existIndex = form.value.details.findIndex(detail => {
    const detailSkuId = String(detail.itemSku?.id || '')
    const detailBarcode = String(detail.itemSku?.barcode || '').trim()
    const detailSkuCode = String(detail.itemSku?.skuCode || '').trim()

    return (
      detailSkuId === String(currentSkuId) ||
      (currentBarcode && detailBarcode === currentBarcode) ||
      (currentSkuCode && detailSkuCode === currentSkuCode)
    )
  })

  if (existIndex !== -1) {
    ElMessage.warning('该编码已添加，请勿重复录入')
    return
  }

  form.value.details.push(buildDetailFromSkuRow(row))
  ElMessage.success('物品已加入明细')
  recalculateSummary()
}

async function goCreateItemPage(scanCode) {
  saveReceiptDraft()
  await router.push({
    path: '/m/item/create',
    query: {
      scanCode,
      from: 'mobileReceipt',
      returnPath: route.path || '/m/receipt/scan',
      restoreReceiptDraft: '1'
    }
  })
}

async function goCreateItemByPreCode(scanCode) {
  saveReceiptDraft()
  await router.push({
    path: '/m/item/create',
    query: {
      scanCode,
      from: 'mobileReceipt',
      returnPath: route.path || '/m/receipt/scan',
      restoreReceiptDraft: '1',
      qrMode: 'pre'
    }
  })
}

async function handleNotFoundItem(scanCode) {
  if (isRepairMode.value) {
    ElMessage.warning(`当前返修通知单中不存在可入库物品：${scanCode}`)
    return
  }
  try {
    await ElMessageBox.confirm(
      `未查询到物品：${scanCode}，是否去新增物品？新增物品时需要先选择或新建所属规格型号。`,
      '物品不存在',
      {
        confirmButtonText: '去新增物品',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await goCreateItemPage(scanCode)
  } catch (error) {
    // 用户取消
  }
}

async function addScannedItem(scannedValue) {
  if (!form.value.warehouseId) {
    ElMessage.warning('请先选择仓库')
    return
  }

  const normalizedValue = String(scannedValue || '').trim()
  if (!normalizedValue || queryingItem.value) return
  if (isRepairMode.value && !form.value.bizOrderNo) {
    ElMessage.warning('返修模式请先设置返修通知单号')
    return
  }

  queryingItem.value = true
  try {
    if (!isRepairMode.value) {
      const preResult = await resolvePreGeneratedCode(normalizedValue)
      if (preResult?.handled) {
        if (preResult.valid) {
          ElMessage.success('已识别预生成二维码，即将带入规格型号')
          await goCreateItemByPreCode(normalizedValue)
        }
        return
      }
    }

    const list = await resolveScannedSkuList(normalizedValue)

    if (!list.length) {
      await handleNotFoundItem(normalizedValue)
      return
    }

    if (list.length === 1) {
      addSkuRowToDetails(list[0])
      return
    }

    currentScanCode.value = normalizedValue
    pendingSkuList.value = list
    skuDrawerVisible.value = true
    saveReceiptDraft()
  } catch (error) {
    console.error('查询物品失败', error)
    ElMessage.error('查询物品失败，请稍后重试')
  } finally {
    queryingItem.value = false
  }
}

async function handleScanResult(code) {
  await addScannedItem(code)
}

async function handleManualSearch() {
  if (!manualCode.value) {
    ElMessage.warning('请输入物品条码或编号')
    return
  }
  await addScannedItem(manualCode.value)
  manualCode.value = ''
  saveReceiptDraft()
}

function handleConfirmSku(row) {
  addSkuRowToDetails(row)
  closeSkuDrawer()
}

function handleSkuDrawerModelValueChange(val) {
  skuDrawerVisible.value = !!val
  if (!val) closeSkuDrawer()
}

function closeSkuDrawer() {
  skuDrawerVisible.value = false
  pendingSkuList.value = []
  currentScanCode.value = ''
  saveReceiptDraft()
}

function handleDeleteDetail(index) {
  form.value.details.splice(index, 1)
  recalculateSummary()
}

function getParamsBeforeSave(orderStatus) {
  const details = (form.value.details || []).map(it => ({
    id: it.id,
    skuId: it.itemSku.id,
    amount: 0,
    quantity: 1,
    warehouseId: form.value.warehouseId
  }))

  return {
    id: form.value.id,
    orderNo: form.value.orderNo,
    orderStatus,
    optType: form.value.optType,
    merchantId: form.value.merchantId,
    bizOrderNo: form.value.bizOrderNo,
    remark: form.value.remark,
    totalAmount: 0,
    totalQuantity: form.value.details.length,
    warehouseId: form.value.warehouseId,
    details
  }
}

function validateBeforeSubmit() {
  if (!form.value.details?.length) {
    ElMessage.error('请先添加物品')
    return false
  }
  if (isRepairMode.value && !form.value.bizOrderNo) {
    ElMessage.error('返修模式业务单号不能为空')
    return false
  }
  return true
}

async function resetAllState() {
  scanDialogVisible.value = false
  skuDrawerVisible.value = false
  pendingSkuList.value = []
  currentScanCode.value = ''
  manualCode.value = ''
  scanDialogKey.value += 1

  form.value = getDefaultForm()
  clearReceiptDraft()

  await nextTick()
  receiptFormRef.value?.clearValidate?.()
}

async function handleReset() {
  await resetAllState()
}

function save() {
  receiptFormRef.value?.validate(valid => {
    if (!valid) {
      ElMessage.error('请填写必填项')
      return
    }
    if (!validateBeforeSubmit()) return

    loading.value = true
    const params = getParamsBeforeSave(0)

    addReceiptOrder(params)
      .then(async res => {
        if (res.code === 200) {
          ElMessage.success(res.msg || '暂存成功')
          clearReceiptDraft()
          await resetAllState()
        } else {
          ElMessage.error(res.msg || '暂存失败')
        }
      })
      .finally(() => {
        loading.value = false
      })
  })
}

function doWarehousing() {
  receiptFormRef.value?.validate(valid => {
    if (!valid) {
      ElMessage.error('请填写必填项')
      return
    }
    if (!validateBeforeSubmit()) return

    loading.value = true
    const params = getParamsBeforeSave(1)

    warehousing(params)
      .then(async res => {
        if (res.code === 200) {
          ElMessage.success('入库成功')
          clearReceiptDraft()
          await resetAllState()
        } else {
          ElMessage.error(res.msg || '入库失败')
        }
      })
      .finally(() => {
        loading.value = false
      })
  })
}
</script>

<style scoped lang="scss" src="./scan.scss"></style>
