<template>
  <el-drawer :model-value="show" title="物品选择" @close="handleCancelClick" :size="size" :close-on-click-modal="false" append-to-body>
    <div class="sku-select-wrap">
      <el-form :inline="true" label-width="76px" class="query-panel">
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="规格名称">
                <el-input v-model="query.itemName" clearable placeholder="规格名称"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="规格编号">
                <el-input class="w200" v-model="query.itemCode" clearable placeholder="规格编号"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="物品名称">
                <el-input class="w200" v-model="query.skuName" clearable placeholder="物品名称"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="物品条码">
                <el-input class="w200" v-model="query.barcode" clearable placeholder="物品条码"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8" class="query-actions">
              <el-form-item>
                <el-button type="primary" @click="loadAll">查询</el-button>
                <el-button @click="handleReset">重置</el-button>
              </el-form-item>
            </el-col>
          </el-row>
      </el-form>

      <el-table :data="list" @selection-change="handleSelectionChange" border :row-key="getRowKey" empty-text="暂无物品" v-loading="loading" ref="skuSelectFormRef" cell-class-name="my-cell" class="sku-table">
              <el-table-column type="selection" width="55" :reserve-selection="true" v-if="!singleSelect" :selectable="judgeSelectable" />

              <el-table-column label="规格信息" min-width="260">
                <template #default="{ row }">
                  <div class="info-title">{{ row.item.itemName || '-' }}</div>
                  <div class="info-sub" v-if="row.item.itemCode">编号：{{ row.item.itemCode }}</div>
                  <div class="info-sub" v-if="row.item.itemBrand">品牌：{{ getItemBrandName(row.item.itemBrand) }}</div>
                </template>
              </el-table-column>

              <el-table-column label="物品信息" prop="itemId" min-width="300">
                <template #default="{ row }">
                  <div class="info-title">{{ row.itemSku.skuName || '-' }}</div>
                  <div class="info-sub" v-if="row.itemSku.skuCode">编号：{{ row.itemSku.skuCode }}</div>
                  <div class="info-sub" v-if="row.itemSku.barcode">条码：{{ row.itemSku.barcode }}</div>
                  <div class="info-status">
                    <span class="label">维修状态：</span>
                    <el-tag size="small" :type="getRepairStatusTagType(row.itemSku.repairStatus)">
                      {{ formatRepairStatus(row.itemSku.repairStatus) }}
                    </el-tag>
                  </div>
                </template>
              </el-table-column>

              <el-table-column label="维修信息" min-width="220" align="left">
                <template #default="{ row }">
                  <div class="info-sub" v-if="row.itemSku.faultType">故障类型：{{ row.itemSku.faultType }}</div>
                  <div class="info-sub" v-if="row.itemSku.faultDesc">故障描述：{{ row.itemSku.faultDesc }}</div>
                  <div class="info-sub" v-if="row.itemSku.repairVendor">维修单位：{{ row.itemSku.repairVendor }}</div>
                  <div class="info-sub" v-if="row.itemSku.repairRemark">维修备注：{{ row.itemSku.repairRemark }}</div>
                  <div class="info-sub" v-if="!row.itemSku.faultType && !row.itemSku.faultDesc && !row.itemSku.repairVendor && !row.itemSku.repairRemark">-</div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="100" v-if="singleSelect" align="right">
                <template #default="{ row }">
                  <el-button link type="primary" @click="handleChooseSku(row)">选择</el-button>
                </template>
              </el-table-column>
      </el-table>
    <el-row>
      <pagination v-show="total > 0" :total="total" :page-sizes="[5, 10, 20, 50]" v-model:limit="pageReq.size" v-model:page="pageReq.page"
                  @pagination="getList" class="mr10"/>
    </el-row>
    </div>
    <template #footer>
      <div style="width: 100%;display: flex;justify-content: space-between">
        <span>
          <el-button @click="loadAll" icon="Refresh">刷新</el-button>
        </span>
        <span>
          <el-button @click="handleCancelClick">取消</el-button>
          <el-button type="primary" @click="handleOkClick" v-if="!singleSelect">确认</el-button>
        </span>
      </div>
    </template>
  </el-drawer>
</template>
<script setup lang="ts" name="SkuSelect">
import {computed, nextTick, reactive, ref, watch} from 'vue';
import {listItemSkuPage} from "@/api/wms/itemSku";
import {useWmsStore} from '@/store/modules/wms'
const loading = ref(false)
const query = reactive({
  itemName: '',
  itemCode: '',
  skuName: '',
  barcode: ''
});
// 使用 Map 跟踪跨页选中项，key = row.id（即 skuId），避免翻页时 reseve-selection
// 的 selection-change 事件仅携带当前页可见行导致跨页选中项丢失。
const selectedMap = ref(new Map())
const suppressSelectionSync = ref(false)
const selectItemSkuVoCheck = computed(() => [...selectedMap.value.values()])
const skuSelectFormRef = ref(null)
const total = ref(0);
const pageReq = reactive({
  page: 1,
  size: 10,
});
const list = ref([]);

const loadAll = () => {
  pageReq.page = 1
  getList()
};
const handleReset = () => {
  query.itemName = ''
  query.itemCode = ''
  query.skuName = ''
  query.barcode = ''
  loadAll()
}
const getRowKey = (row: any) => {
  return row.id;
}
const getList = () => {
  const data = {
    ...query,
    ...(props.extraQuery || {}),
    pageNum: pageReq.page,
    pageSize: pageReq.size
  }
  loading.value = true
  // 屏蔽翻页/查询时 el-table 数据替换触发的 selection-change 事件，
  // 防止 handleSelectionChange 中按当前页数据清空跨页已选项。
  suppressSelectionSync.value = true
  listItemSkuPage(data).then((res) => {
    const content = [...res.rows];
    list.value = content.map((it) => ({...it, id: it.skuId, checked: false}));
    total.value = res.total;
    return nextTick()
  }).then(() => toggleSelection()).finally(() => {
    loading.value = false
    // 延迟一帧恢复，确保 toggleSelection 中的 toggleRowSelection 触发的
    // selection-change 也已处理完毕（此时 suppress 仍为 true，事件会被忽略）。
    setTimeout(() => { suppressSelectionSync.value = false }, 0)
  });
}
// 定义props
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  size: {
    type: String,
    default: '30%'
  },
  singleSelect:{
    type: Boolean,
    default: false
  },
  selectedSku: {
    type: Array,
    default: []
  },
  extraQuery: {
    type: Object,
    default: () => ({})
  }
})

const show = computed(() => {
  return props.modelValue;
})

// 定义事件
const emit = defineEmits<{
  (e: 'handleCancelClick')
  (e: 'handleOkClick', value)
  (e: 'handleSingleOkClick', value)
}>()

function handleCancelClick() {
  emit('handleCancelClick');
  clearQuantity()
}

function handleChooseSku(row) {
  emit('handleSingleOkClick', row);
}

function handleOkClick() {
  emit('handleOkClick', selectItemSkuVoCheck.value);
  clearQuantity()
}
/** 多选框选中数据 — 维护跨页 Map，避免翻页时仅保留当前页选中项 */
const handleSelectionChange = (selection) => {
  if (suppressSelectionSync.value) return
  const nextMap = new Map(selectedMap.value)
  // 先移除当前页所有行的 key，再将当前页实际勾选项放回
  list.value.forEach((row) => {
    nextMap.delete(String(row.id))
  })
  selection.forEach((row) => {
    if (row.id != null) {
      nextMap.set(String(row.id), row)
    }
  })
  selectedMap.value = nextMap
}

const toggleSelection = () => {
  // 恢复当前页中已存在于 selectedMap 的勾选行
  list.value.forEach((row) => {
    if (row.id != null && selectedMap.value.has(String(row.id))) {
      skuSelectFormRef.value.toggleRowSelection(row, true)
    }
  })
  // 同时恢复父组件传入的初始选中项（这些可能未在 selectedMap 中）
  props.selectedSku.forEach(selected => {
    const index = list.value.findIndex(it => selected.id === it.id)
    if (index !== -1 && !selectedMap.value.has(String(selected.id))) {
      skuSelectFormRef.value.toggleRowSelection(list.value[index], true)
    }
  })
}

const judgeSelectable = (row) => {
  if (props.selectedSku.find(selected => selected.id === row.id)) {
    return false;
  }
  return true
}


function clearQuantity() {
  selectedMap.value = new Map()
  skuSelectFormRef.value.clearSelection()
}

const getItemBrandName = (brandId) => {
  if (!brandId) {
    return ''
  }
  return useWmsStore().itemBrandMap.get(brandId)?.brandName || brandId
}

const formatRepairStatus = (status) => {
  const mapping = {
    0: '待送修',
    1: '送修中',
    2: '维修中',
    3: '已修复',
    4: '待回寄',
    5: '已回寄',
    6: '报废'
  }
  return mapping[status] ?? (status || status === 0 ? String(status) : '-')
}

const getRepairStatusTagType = (status) => {
  const mapping = {
    0: 'info',
    1: 'warning',
    2: 'warning',
    3: 'success',
    4: '',
    5: 'success',
    6: 'danger'
  }
  return mapping[status] ?? 'info'
}
// 抽屉打开时，将父组件预选项同步到 selectedMap
watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      const map = new Map()
      props.selectedSku.forEach((row) => {
        if (row.id != null) {
          map.set(String(row.id), row)
        }
      })
      selectedMap.value = map
    }
  }
)

defineExpose({
  getList
})
</script>
<style lang="scss">
.sku-select-wrap {
  .query-panel {
    padding: 12px 16px 4px;
    margin-bottom: 10px;
    background: #f7f8fa;
    border: 1px solid #ebeef5;
    border-radius: 6px;
  }

  .query-actions {
    display: flex;
    justify-content: flex-end;

    .el-form-item {
      margin-right: 0;
    }
  }

  .sku-table {
    margin-bottom: 10px;
  }
}

.el-table .my-cell {
  vertical-align: top;
}

.info-title {
  font-weight: 600;
  color: #303133;
  line-height: 20px;
  margin-bottom: 2px;
}

.info-sub {
  color: #606266;
  line-height: 20px;
  word-break: break-all;
}

.info-status {
  margin-top: 4px;
  line-height: 20px;

  .label {
    color: #606266;
    margin-right: 4px;
  }
}
</style>

