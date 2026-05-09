<template>
  <el-drawer
    :model-value="visible"
    title="物品列表"
    size="85%"
    append-to-body
    @update:model-value="$emit('update:visible', $event)"
  >
    <div class="drawer-body">
      <el-card v-if="currentItem" class="mb16">
        <template #header>
          <div class="card-header">规格型号信息</div>
        </template>

        <el-descriptions :column="2" border>
          <el-descriptions-item label="规格型号名称">
            {{ currentItem.itemName }}
          </el-descriptions-item>
          <el-descriptions-item label="编号">
            {{ currentItem.itemCode || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="分类">
            {{ currentItem.itemCategoryInfo?.categoryName || currentItem.itemCategory || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="物品数量">
            {{ total }}
          </el-descriptions-item>
          <el-descriptions-item label="单位">
            {{ currentItem.unit || '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="备注">
            {{ currentItem.remark || '-' }}
          </el-descriptions-item>
        </el-descriptions>
      </el-card>

      <el-card class="goods-card">
        <template #header>
          <div class="card-header card-header-between">
            <span>物品列表</span>
            <el-button type="primary" plain icon="Plus" @click="handleAdd">
              新增物品
            </el-button>
          </div>
        </template>

        <el-form :model="queryParams" :inline="true" label-width="80px" class="mb12">
          <el-form-item label="物品名称">
            <el-input
              v-model="queryParams.skuName"
              placeholder="请输入物品名称"
              clearable
              @keyup.enter="getList"
            />
          </el-form-item>
          <el-form-item label="条码">
            <el-input
              v-model="queryParams.barcode"
              placeholder="请输入条码"
              clearable
              @keyup.enter="getList"
            />
          </el-form-item>
          <el-form-item label="维修状态">
            <el-select
              v-model="queryParams.repairStatus"
              placeholder="请选择维修状态"
              clearable
              style="width: 180px;"
            >
              <el-option
                v-for="item in repairStatusOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
            <el-button icon="Refresh" @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>

        <div class="sku-table-wrapper" v-loading="loading">
          <el-table
            :data="skuList"
            border
            stripe
            empty-text="暂无物品"
            height="100%"
          >
            <el-table-column label="物品名称" prop="skuName" min-width="180" show-overflow-tooltip />
            <el-table-column label="编号" prop="skuCode" min-width="140" show-overflow-tooltip />
            <el-table-column label="条码" prop="barcode" min-width="160" show-overflow-tooltip />
            <el-table-column label="维修状态" min-width="120">
              <template #default="{ row }">
                {{ getRepairStatusLabel(row.repairStatus) }}
              </template>
            </el-table-column>
            <el-table-column label="故障类型" prop="faultType" min-width="120" show-overflow-tooltip />
            <el-table-column label="维修单位" prop="repairVendor" min-width="140" show-overflow-tooltip />
            <el-table-column label="送修时间" min-width="160">
              <template #default="{ row }">
                {{ formatDate(row.sendRepairTime) }}
              </template>
            </el-table-column>
            <el-table-column label="回寄时间" min-width="160">
              <template #default="{ row }">
                {{ formatDate(row.returnTime) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="180" align="center" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" icon="Edit" @click="handleEdit(row)">
                  修改
                </el-button>
                <el-button link type="primary" icon="Delete" @click="handleDelete(row)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="sku-pagination" v-show="total > 0">
          <pagination
            :total="total"
            v-model:page="queryParams.pageNum"
            v-model:limit="queryParams.pageSize"
            @pagination="getList"
          />
        </div>
      </el-card>
    </div>

    <ItemGoodsDialog
      v-model:visible="goodsDialog.visible"
      :title="goodsDialog.title"
      :form="goodsForm"
      :button-loading="buttonLoading"
      @submit="submitGoodsForm"
    />
  </el-drawer>
</template>

<script setup>
import { computed, getCurrentInstance, reactive, ref, watch } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { pageItemSkuByItemId, addItemSku, updateItemSku, delItemSku } from '@/api/wms/itemSku'
import ItemGoodsDialog from './ItemGoodsDialog.vue'
const {proxy} = getCurrentInstance();
const { repair_status } = proxy.useDict('repair_status')

const repairStatusOptions = computed(() => {
  return (repair_status.value || []).map(item => ({
    ...item,
    value: Number(item.value)
  }))
})


const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  currentItem: {
    type: Object,
    default: null
  }
})

defineEmits(['update:visible'])

const loading = ref(false)
const buttonLoading = ref(false)
const skuList = ref([])
const total = ref(0)

const queryParams = reactive({
  itemId: undefined,
  skuName: undefined,
  barcode: undefined,
  repairStatus: undefined,
  pageNum: 1,
  pageSize: 10
})

const goodsDialog = reactive({
  visible: false,
  title: ''
})

const initGoodsForm = {
  id: undefined,
  itemId: undefined,
  skuName: '',
  barcode: '',
  skuCode: '',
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
}

const goodsForm = reactive({ ...initGoodsForm })

watch(
  () => props.visible,
  (val) => {
    if (val && props.currentItem?.id) {
      queryParams.itemId = props.currentItem.id
      queryParams.pageNum = 1
      getList()
    }
  },
  { immediate: true }
)

watch(
  () => props.currentItem?.id,
  (val) => {
    if (props.visible && val) {
      queryParams.itemId = val
      queryParams.pageNum = 1
      getList()
    }
  }
)

async function getList() {
  if (!queryParams.itemId) return
  loading.value = true
  try {
    const res = await pageItemSkuByItemId(queryParams)
    skuList.value = res.rows || []
    total.value = res.total || 0
  } finally {
    loading.value = false
  }
}

function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

function resetQuery() {
  queryParams.skuName = undefined
  queryParams.barcode = undefined
  queryParams.repairStatus = undefined
  queryParams.pageNum = 1
  getList()
}

function resetGoodsForm() {
  Object.assign(goodsForm, { ...initGoodsForm })
}

function handleAdd() {
  resetGoodsForm()
  goodsForm.itemId = props.currentItem?.id
  goodsDialog.title = '新增物品'
  goodsDialog.visible = true
}

function handleEdit(row) {
  resetGoodsForm()
  Object.assign(goodsForm, row)
  goodsDialog.title = '修改物品'
  goodsDialog.visible = true
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确认删除物品【${row.skuName}】吗？`, '提示', {
    type: 'warning'
  })
  await delItemSku(row.id)
  ElMessage.success('删除成功')
  getList()
}

async function submitGoodsForm(formData) {
  buttonLoading.value = true
  try {
    formData.itemId = props.currentItem?.id
    if (formData.id) {
      await updateItemSku(formData)
      ElMessage.success('修改成功')
    } else {
      await addItemSku(formData)
      ElMessage.success('新增成功')
    }
    goodsDialog.visible = false
    getList()
  } finally {
    buttonLoading.value = false
  }
}

function getRepairStatusLabel(value) {
  const match = repairStatusOptions.value.find(it => String(it.value) === String(value))
  return match ? match.label : '-'
}

function formatDate(value) {
  if (!value) return '-'
  return String(value).replace('T', ' ').slice(0, 19)
}
</script>

<style scoped>
.drawer-body {
  padding-bottom: 20px;
}

.mb16 {
  margin-bottom: 16px;
}

.mb12 {
  margin-bottom: 12px;
}

.card-header {
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.card-header-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.goods-card {
  display: flex;
  flex-direction: column;
}

.sku-table-wrapper {
  height: calc(85vh - 360px);
  min-height: 280px;
  overflow: hidden;
}

.sku-pagination {
  margin-top: 12px;
}
</style>
