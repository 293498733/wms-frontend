<template>
  <div class="mobile-item-create" v-loading="loading || buttonLoading || skuButtonLoading">
    <div class="mobile-item-create__header">
      <div class="mobile-item-create__header-main">
        <div class="mobile-item-create__title">新增物品</div>
        <div class="mobile-item-create__desc">
          能识别规格型号的二维码会自动带入；识别不了时，请手动选择或新建规格型号。
        </div>
      </div>
      <el-button text @click="handleBack">返回</el-button>
    </div>

    <el-card shadow="never" class="mobile-item-create__card">
      <template #header>
        <div class="mobile-item-create__section-title">当前扫码结果</div>
      </template>

      <div class="mobile-item-create__scan-tip">
        当前码值：
        <span class="mobile-item-create__scan-code">{{ scanCode || '-' }}</span>
        <span class="mobile-item-create__scan-desc">
          保存物品时，条码和编号会默认与当前码值保持一致。
          <template v-if="preGeneratedRecord">已识别预生成二维码。</template>
        </span>
      </div>
    </el-card>

    <el-card shadow="never" class="mobile-item-create__card">
      <template #header>
        <div class="mobile-item-create__section-head">
          <span class="mobile-item-create__section-title">第一步：选择规格型号</span>
          <el-button type="primary" plain @click="openCreateItemDialog">新增规格型号</el-button>
        </div>
      </template>

      <div class="mobile-item-create__search-grid">
        <el-input v-model="queryParams.itemName" placeholder="规格型号名称" clearable @keyup.enter="handleQuery" />
        <el-input v-model="queryParams.itemCode" placeholder="规格型号编号" clearable @keyup.enter="handleQuery" />
        <div class="mobile-item-create__picker-row">
          <el-input :model-value="queryCategoryName" placeholder="物品分类" readonly @click="openQueryCategoryDrawer" />
          <el-button @click="openQueryCategoryDrawer">选择</el-button>
        </div>
      </div>

      <div class="mobile-item-create__action-row">
        <el-button type="primary" @click="handleQuery">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </div>

      <div v-if="itemListLoading" class="mobile-item-create__empty">正在加载规格型号...</div>
      <div v-else-if="!itemList.length" class="mobile-item-create__empty">未找到匹配的规格型号，请先新增规格型号</div>
      <div v-else class="mobile-item-create__item-list">
        <div
          v-for="row in itemList"
          :key="row.id"
          class="mobile-item-create__item-card"
          :class="{ 'mobile-item-create__item-card--active': String(selectedItem?.id || '') === String(row.id || '') }"
          @click="selectItem(row)"
        >
          <div class="mobile-item-create__item-head">
            <div class="mobile-item-create__item-title">{{ row.itemName || '-' }}</div>
            <el-tag v-if="String(selectedItem?.id || '') === String(row.id || '')" type="primary" size="small">已选择</el-tag>
          </div>
          <div class="mobile-item-create__item-meta">
            <span v-if="row.itemCode">编号：{{ row.itemCode }}</span>
            <span v-if="row.unit">单位：{{ row.unit }}</span>
            <span v-if="getCategoryName(row.itemCategory)">分类：{{ getCategoryName(row.itemCategory) }}</span>
          </div>
        </div>
      </div>
    </el-card>

    <el-card shadow="never" class="mobile-item-create__card">
      <template #header>
        <div class="mobile-item-create__section-head">
          <span class="mobile-item-create__section-title">第二步：新增当前物品</span>
          <span class="mobile-item-create__section-extra">
            {{ selectedItem ? `已选规格型号：${selectedItem.itemName || '-'}` : '请先选择规格型号' }}
          </span>
        </div>
      </template>

      <div v-if="selectedItem" class="mobile-item-create__selected-box">
        <div>规格型号名称：{{ selectedItem.itemName || '-' }}</div>
        <div>规格型号编号：{{ selectedItem.itemCode || '-' }}</div>
        <div>分类：{{ getCategoryName(selectedItem.itemCategory) || '-' }}</div>
      </div>

      <el-form ref="skuFormRef" :model="goodsForm" :rules="goodsRules" label-position="top" class="mobile-item-create__form">
        <el-form-item label="物品名称" prop="skuName">
          <el-input v-model="goodsForm.skuName" :disabled="!selectedItem" placeholder="请输入物品名称" clearable />
        </el-form-item>

        <el-form-item label="条码" prop="barcode">
          <el-input v-model="goodsForm.barcode" :disabled="!selectedItem" placeholder="请输入条码" clearable @input="syncSkuCode" />
        </el-form-item>

        <el-form-item label="编号">
          <el-input v-model="goodsForm.skuCode" disabled placeholder="自动与条码一致" />
        </el-form-item>

        <el-form-item label="维修状态" prop="repairStatus">
          <el-select v-model="goodsForm.repairStatus" :disabled="!selectedItem" style="width: 100%" placeholder="请选择维修状态">
            <el-option v-for="item in repairStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>

        <div class="mobile-item-create__grid-2">
          <el-form-item label="长(cm)">
            <el-input-number v-model="goodsForm.length" :disabled="!selectedItem" :controls="false" :min="0" :precision="1" style="width: 100%" />
          </el-form-item>
          <el-form-item label="宽(cm)">
            <el-input-number v-model="goodsForm.width" :disabled="!selectedItem" :controls="false" :min="0" :precision="1" style="width: 100%" />
          </el-form-item>
          <el-form-item label="高(cm)">
            <el-input-number v-model="goodsForm.height" :disabled="!selectedItem" :controls="false" :min="0" :precision="1" style="width: 100%" />
          </el-form-item>
          <el-form-item label="净重(kg)">
            <el-input-number v-model="goodsForm.netWeight" :disabled="!selectedItem" :controls="false" :min="0" :precision="3" style="width: 100%" />
          </el-form-item>
          <el-form-item label="毛重(kg)">
            <el-input-number v-model="goodsForm.grossWeight" :disabled="!selectedItem" :controls="false" :min="0" :precision="3" style="width: 100%" />
          </el-form-item>
        </div>

        <el-form-item label="故障类型">
          <el-input v-model="goodsForm.faultType" :disabled="!selectedItem" placeholder="请输入故障类型" clearable />
        </el-form-item>

        <el-form-item label="维修单位">
          <el-input v-model="goodsForm.repairVendor" :disabled="!selectedItem" placeholder="请输入维修单位" clearable />
        </el-form-item>

        <el-form-item label="送修时间">
          <el-date-picker v-model="goodsForm.sendRepairTime" :disabled="!selectedItem" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" />
        </el-form-item>

        <el-form-item label="维修完成时间">
          <el-date-picker v-model="goodsForm.repairFinishTime" :disabled="!selectedItem" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" />
        </el-form-item>

        <el-form-item label="回寄时间">
          <el-date-picker v-model="goodsForm.returnTime" :disabled="!selectedItem" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" style="width: 100%" />
        </el-form-item>

        <el-form-item label="故障描述">
          <el-input v-model="goodsForm.faultDesc" :disabled="!selectedItem" type="textarea" :rows="3" placeholder="请输入故障描述" />
        </el-form-item>

        <el-form-item label="维修备注">
          <el-input v-model="goodsForm.repairRemark" :disabled="!selectedItem" type="textarea" :rows="3" placeholder="请输入维修备注" />
        </el-form-item>
      </el-form>
    </el-card>

    <div class="mobile-item-create__footer">
      <el-button class="mobile-item-create__footer-btn" @click="handleBack">返回</el-button>
      <el-button class="mobile-item-create__footer-btn" @click="resetGoodsForm">重置物品</el-button>
      <el-button class="mobile-item-create__footer-btn" type="primary" :loading="skuButtonLoading" @click="submitGoodsForm">
        保存物品并返回
      </el-button>
    </div>

    <el-drawer v-model="itemDialogVisible" title="新增规格型号" direction="btt" size="90%" destroy-on-close append-to-body>
      <div class="mobile-item-create__drawer-body">
        <el-form ref="itemFormRef" :model="itemForm" :rules="itemRules" label-position="top" class="mobile-item-create__form">
          <el-form-item label="规格型号名称" prop="itemName">
            <el-input v-model="itemForm.itemName" placeholder="请输入规格型号名称" clearable />
          </el-form-item>

          <el-form-item label="物品分类" prop="itemCategory">
            <div class="mobile-item-create__picker-row">
              <el-input :model-value="selectedItemCategoryName" placeholder="请选择物品分类" readonly @click="openItemCategoryDrawer" />
              <el-button @click="openItemCategoryDrawer">选择</el-button>
            </div>
          </el-form-item>

          <el-form-item label="编号" prop="itemCode">
            <el-input v-model="itemForm.itemCode" placeholder="保存后自动生成，如 IM-DYMK-9T-M8X9K2Q" disabled />
          </el-form-item>

          <el-form-item label="单位" prop="unit">
            <el-input v-model="itemForm.unit" placeholder="请输入单位" clearable />
          </el-form-item>

          <el-form-item label="品牌" prop="itemBrand">
            <el-select v-model="itemForm.itemBrand" clearable filterable style="width: 100%" placeholder="请选择品牌">
              <el-option v-for="item in itemBrandList" :key="item.id" :label="item.brandName" :value="item.id" />
            </el-select>
          </el-form-item>

          <el-form-item label="备注" prop="remark">
            <el-input v-model="itemForm.remark" type="textarea" :rows="3" placeholder="请输入备注" />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <div class="mobile-item-create__drawer-footer">
          <el-button @click="closeItemDialog">取消</el-button>
          <el-button type="primary" :loading="buttonLoading" @click="submitItemForm">保存规格型号</el-button>
        </div>
      </template>
    </el-drawer>

    <CategorySelectDrawer
      v-model="categoryDrawerVisible"
      :tree-data="itemCategoryTreeList"
      :current-value="categoryDrawerMode === 'query' ? queryParams.itemCategory : itemForm.itemCategory"
      @confirm="handleSelectCategory"
    />
  </div>
</template>

<script setup name="MobileItemCreateByScan">
import { computed, getCurrentInstance, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { addItem, listItemPage } from '@/api/wms/item'
import { addItemSku } from '@/api/wms/itemSku'
import { getItemSkuQrPreByCode } from '@/api/wms/itemSkuQrPre'
import { useWmsStore } from '@/store/modules/wms'
import CategorySelectDrawer from './components/CategorySelectDrawer.vue'

const router = useRouter()
const route = useRoute()
const wmsStore = useWmsStore()
const { proxy } = getCurrentInstance()
const { repair_status } = proxy.useDict('repair_status')

const loading = ref(false)
const itemListLoading = ref(false)
const buttonLoading = ref(false)
const skuButtonLoading = ref(false)

const itemFormRef = ref()
const skuFormRef = ref()

const categoryDrawerVisible = ref(false)
const categoryDrawerMode = ref('query')
const itemDialogVisible = ref(false)

const itemList = ref([])
const selectedItem = ref(null)
const preGeneratedRecord = ref(null)

const scanCode = computed(() => String(route.query.scanCode || '').trim())
const qrMode = computed(() => String(route.query.qrMode || '').trim())
const fromPage = computed(() => String(route.query.from || '').trim())
const returnPath = computed(() => String(route.query.returnPath || '/m/receipt/scan').trim())
const needRestoreReceiptDraft = computed(() => String(route.query.restoreReceiptDraft || '') === '1')
const needRestoreRepairScanDraft = computed(() => String(route.query.restoreRepairScanDraft || '') === '1')

const itemBrandList = computed(() => wmsStore.itemBrandList || [])
const itemCategoryTreeList = computed(() => wmsStore.itemCategoryTreeList || [])
const itemCategoryMap = computed(() => wmsStore.itemCategoryMap || new Map())

const repairStatusOptions = computed(() => {
  return (repair_status.value || []).map(item => ({
    ...item,
    value: Number(item.value)
  }))
})

const queryParams = reactive({
  pageNum: 1,
  pageSize: 20,
  itemCode: '',
  itemName: '',
  itemCategory: undefined
})

const createInitItemForm = () => ({
  id: undefined,
  itemCode: '',
  itemName: '',
  itemCategory: undefined,
  unit: '',
  itemBrand: undefined,
  remark: ''
})

const itemForm = ref(createInitItemForm())

const goodsForm = reactive({
  id: undefined,
  itemId: undefined,
  skuName: '',
  barcode: scanCode.value || '',
  skuCode: scanCode.value || '',
  length: null,
  width: null,
  height: null,
  grossWeight: null,
  netWeight: null,
  repairStatus: 0,
  faultType: '',
  faultDesc: '',
  repairVendor: '',
  sendRepairTime: '',
  repairFinishTime: '',
  returnTime: '',
  repairRemark: ''
})

const itemRules = {
  itemName: [{ required: true, message: '规格型号名称不能为空', trigger: 'blur' }],
  itemCategory: [{ required: true, message: '物品分类不能为空', trigger: 'change' }]
}

const goodsRules = {
  skuName: [{ required: true, message: '物品名称不能为空', trigger: 'blur' }],
  barcode: [{ required: true, message: '条码不能为空', trigger: 'blur' }],
  repairStatus: [{ required: true, message: '维修状态不能为空', trigger: 'change' }]
}

const queryCategoryName = computed(() => getCategoryName(queryParams.itemCategory))
const selectedItemCategoryName = computed(() => getCategoryName(itemForm.value.itemCategory))

watch(
  () => scanCode.value,
  value => {
    if (!goodsForm.barcode) goodsForm.barcode = value || ''
    syncSkuCode()
  },
  { immediate: true }
)

watch(
  () => selectedItem.value,
  val => {
    goodsForm.itemId = val?.id || undefined
    if (val && !goodsForm.skuName) {
      goodsForm.skuName = scanCode.value || ''
    }
  },
  { immediate: true }
)

onMounted(async () => {
  loading.value = true
  try {
    if (!wmsStore.itemBrandList?.length) await wmsStore.getItemBrandList()
    if (!wmsStore.itemCategoryTreeList?.length) await wmsStore.getItemCategoryTreeList()
    if (!wmsStore.itemCategoryList?.length) await wmsStore.getItemCategoryList()
    await getItemList()
    await resolvePreGeneratedCode()
  } finally {
    loading.value = false
  }
})

function getCategoryName(categoryId) {
  if (!categoryId) return ''
  return itemCategoryMap.value.get(categoryId)?.categoryName || ''
}

function syncSkuCode() {
  goodsForm.skuCode = goodsForm.barcode || ''
}

async function getItemList() {
  itemListLoading.value = true
  try {
    const res = await listItemPage({
      pageNum: queryParams.pageNum,
      pageSize: queryParams.pageSize,
      itemCode: queryParams.itemCode || undefined,
      itemName: queryParams.itemName || undefined,
      itemCategory: queryParams.itemCategory || undefined
    })
    itemList.value = res?.rows || []

    if (selectedItem.value?.id) {
      const matched = itemList.value.find(it => String(it.id) === String(selectedItem.value.id))
      if (matched) selectedItem.value = matched
    }
  } finally {
    itemListLoading.value = false
  }
}

function handleQuery() {
  queryParams.pageNum = 1
  getItemList()
}

function resetQuery() {
  queryParams.itemCode = ''
  queryParams.itemName = ''
  queryParams.itemCategory = undefined
  handleQuery()
}

function selectItem(row) {
  selectedItem.value = row || null
  goodsForm.itemId = row?.id || undefined
}

async function resolvePreGeneratedCode() {
  if (!scanCode.value) return

  const res = await getItemSkuQrPreByCode(scanCode.value)
  const record = res?.data
  if (!record) {
    if (qrMode.value === 'pre') {
      ElMessage.warning('未识别到预生成二维码，请手动选择规格型号')
    }
    return
  }

  preGeneratedRecord.value = record
  if (Number(record.status) !== 0) {
    ElMessage.warning('该预生成二维码已使用、已作废或已过期')
    return
  }

  let item = itemList.value.find(it => String(it.id) === String(record.itemId))
  if (!item) {
    const itemRes = await listItemPage({
      pageNum: 1,
      pageSize: 20,
      itemCode: record.itemCode || undefined,
      itemName: record.itemName || undefined
    })
    const rows = itemRes?.rows || []
    item = rows.find(it => String(it.id) === String(record.itemId)) || rows[0]
    if (item && !itemList.value.some(it => String(it.id) === String(item.id))) {
      itemList.value.unshift(item)
    }
  }

  if (item) {
    selectItem(item)
    goodsForm.skuName = buildDefaultSkuName(item)
    ElMessage.success('已根据预生成二维码识别规格型号')
  }
}

function buildDefaultSkuName(item = {}) {
  const categoryName = getCategoryName(item.itemCategory)
  return `${categoryName || ''}${item.itemName || ''}${scanCode.value || ''}`
}

function openQueryCategoryDrawer() {
  categoryDrawerMode.value = 'query'
  categoryDrawerVisible.value = true
}

function openItemCategoryDrawer() {
  categoryDrawerMode.value = 'item'
  categoryDrawerVisible.value = true
}

function handleSelectCategory(node) {
  if (categoryDrawerMode.value === 'query') {
    queryParams.itemCategory = node?.id
    return
  }
  itemForm.value.itemCategory = node?.id
}

function openCreateItemDialog() {
  itemDialogVisible.value = true
  itemForm.value = createInitItemForm()
  nextTick(() => {
    itemFormRef.value?.clearValidate?.()
  })
}

function closeItemDialog() {
  itemDialogVisible.value = false
}

async function resolveCreatedItem(formData, createRes) {
  const createdId = createRes?.data?.id || createRes?.id
  const res = await listItemPage({
    pageNum: 1,
    pageSize: 20,
    itemCode: formData.itemCode || undefined,
    itemName: formData.itemName || undefined,
    itemCategory: formData.itemCategory || undefined
  })
  const rows = res?.rows || []

  if (createdId) {
    const byId = rows.find(it => String(it.id) === String(createdId))
    if (byId) return byId
  }

  const exact = rows.find(it => String(it.itemCode || '') === String(formData.itemCode || '') && String(it.itemName || '') === String(formData.itemName || ''))
  return exact || rows[0] || null
}

async function submitItemForm() {
  const valid = await itemFormRef.value?.validate().catch(() => false)
  if (!valid) return

  buttonLoading.value = true
  try {
    const submitData = { ...itemForm.value }
    const res = await addItem(submitData)
    ElMessage.success('规格型号新增成功')
    itemDialogVisible.value = false
    await getItemList()

    const createdItem = await resolveCreatedItem(submitData, res)
    if (createdItem) {
      selectItem(createdItem)
      goodsForm.itemId = createdItem.id
      if (!goodsForm.skuName) goodsForm.skuName = scanCode.value || ''
    }
  } finally {
    buttonLoading.value = false
  }
}

function resetGoodsForm() {
  goodsForm.id = undefined
  goodsForm.itemId = selectedItem.value?.id || undefined
  goodsForm.skuName = ''
  goodsForm.barcode = scanCode.value || ''
  goodsForm.skuCode = scanCode.value || ''
  goodsForm.length = null
  goodsForm.width = null
  goodsForm.height = null
  goodsForm.grossWeight = null
  goodsForm.netWeight = null
  goodsForm.repairStatus = 0
  goodsForm.faultType = ''
  goodsForm.faultDesc = ''
  goodsForm.repairVendor = ''
  goodsForm.sendRepairTime = ''
  goodsForm.repairFinishTime = ''
  goodsForm.returnTime = ''
  goodsForm.repairRemark = ''
  nextTick(() => {
    skuFormRef.value?.clearValidate?.()
  })
}

async function goBackAfterCreate(createdCode) {
  await router.push({
    path: returnPath.value || '/m/receipt/scan',
    query: {
      restoreReceiptDraft: needRestoreReceiptDraft.value ? '1' : undefined,
      restoreRepairScanDraft: needRestoreRepairScanDraft.value ? '1' : undefined,
      created: '1',
      scanCode: createdCode || scanCode.value || ''
    }
  })
}

async function submitGoodsForm() {
  if (!selectedItem.value?.id) {
    ElMessage.warning('请先选择规格型号')
    return
  }

  const valid = await skuFormRef.value?.validate().catch(() => false)
  if (!valid) return

  syncSkuCode()
  skuButtonLoading.value = true
  try {
    await addItemSku({
      ...goodsForm,
      itemId: selectedItem.value.id,
      barcode: goodsForm.barcode,
      skuCode: goodsForm.skuCode
    })
    ElMessage.success('物品新增成功')

    if (fromPage.value === 'mobileReceipt' || fromPage.value === 'mobileRepairNoticeScan') {
      await goBackAfterCreate(goodsForm.barcode)
      return
    }

    resetGoodsForm()
  } finally {
    skuButtonLoading.value = false
  }
}

async function handleBack() {
  if (fromPage.value === 'mobileReceipt' || fromPage.value === 'mobileRepairNoticeScan') {
    await router.push({
      path: returnPath.value || '/m/receipt/scan',
      query: {
        restoreReceiptDraft: needRestoreReceiptDraft.value ? '1' : undefined,
        restoreRepairScanDraft: needRestoreRepairScanDraft.value ? '1' : undefined
      }
    })
    return
  }
  router.back()
}
</script>

<style scoped lang="scss" src="./create.scss"></style>
