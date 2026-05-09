<template>
  <div class="app-container">
    <el-card>
      <el-form :model="queryParams" ref="queryRef" label-width="90px" :inline="true">
        <el-form-item class="col4" label="统计维度" prop="itemId">
          <el-radio-group v-model="queryType" size="default" @change="handleSortTypeChange">
            <el-radio-button label="warehouse">按仓库</el-radio-button>
            <el-radio-button label="item">按物品</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item class="col4" label="仓库" prop="warehouseId">
          <el-select style="width: 100%" v-model="queryParams.warehouseId" placeholder="请选择仓库"
                     filterable clearable>
            <el-option v-for="item in useWmsStore().warehouseList" :key="item.id" :label="item.warehouseName"
                       :value="item.id"/>
          </el-select>
        </el-form-item>
        <el-form-item class="col4" label="规格型号名称" prop="itemName">
          <el-input v-model="queryParams.itemName" clearable placeholder="请输入规格型号名称"></el-input>
        </el-form-item>
        <el-form-item class="col4" label="规格型号编号" prop="itemCode">
          <el-input v-model="queryParams.itemCode" clearable placeholder="请输入规格型号编号"></el-input>
        </el-form-item>
        <el-form-item class="col4" label="物品名称" prop="skuName">
          <el-input v-model="queryParams.skuName" clearable placeholder="请输入物品名称"></el-input>
        </el-form-item>
        <el-form-item class="col4" label="物品编码" prop="skuCode">
          <el-input v-model="queryParams.skuCode" clearable placeholder="请输入物品编码"></el-input>
        </el-form-item>
        <el-form-item class="col4" style="margin-left: 32px">
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>
    <el-card class="mt20">
      <div class="mb8 flex-space-between">
        <div class="inventory-title">{{ queryType === 'warehouse' ? '按仓库查看库存' : '按物品查看库存' }}</div>
        <el-checkbox v-model="filterable" label="隐藏 0 库存" size="large" @change="handleChangeFilterZero"/>
      </div>
      <el-table :data="inventoryList" border
                cell-class-name="vertical-top-cell" v-loading="loading" empty-text="暂无库存">
        <template v-if="queryType == 'warehouse'">
          <el-table-column label="仓库" prop="warehouseId" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              <div>{{ getWarehouseName(row) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="物品分类" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">
              <div>{{ getItemCategoryName(row) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="规格型号名称" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">
              <div>{{ getSpecModelName(row) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="物品名称" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">
              <div>{{ getSkuName(row) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="物品编码" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              <div>{{ getSkuCode(row) }}</div>
            </template>
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column label="物品分类" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">
              <div>{{ getItemCategoryName(row) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="规格型号名称" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">
              <div>{{ getSpecModelName(row) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="物品名称" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">
              <div>{{ getSkuName(row) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="物品编码" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              <div>{{ getSkuCode(row) }}</div>
            </template>
          </el-table-column>
          <el-table-column label="仓库" prop="warehouseId" min-width="160" show-overflow-tooltip>
            <template #default="{row}">
              <div>{{ getWarehouseName(row) }}</div>
            </template>
          </el-table-column>
        </template>
        <el-table-column label="库存数量" prop="quantity" align="right" width="120">
          <template #default="{ row }">
            <el-statistic :value="Number(row.quantity)" :precision="0"/>
          </template>
        </el-table-column>
      </el-table>

      <el-row>
        <pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum"
                    v-model:limit="queryParams.pageSize" @pagination="getList"/>
      </el-row>
    </el-card>
  </div>
</template>

<script setup name="Inventory">
import {
  listInventoryBoard
} from '@/api/wms/inventory';
import {getCurrentInstance, onMounted, ref} from 'vue';
import {useWmsStore} from '@/store/modules/wms'

const {proxy} = getCurrentInstance();
const wmsStore = useWmsStore();

const inventoryList = ref([]);
const loading = ref(true);
const total = ref(0);

const filterable = ref(false)
const queryType = ref("warehouse")
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  skuId: undefined,
  warehouseId: undefined,
  itemName: undefined,
  itemCode: undefined,
  skuName: undefined,
  skuCode: undefined,
  minQuantity: undefined
})

/** 查询库存列表 */
const getList = async () => {
  let query = {...queryParams.value}
  if (filterable.value) {
    query.minQuantity = 1
  } else {
    query.minQuantity = undefined
  }
  loading.value = true;
  const res = await listInventoryBoard(query,queryType.value);
  inventoryList.value = res.rows;
  total.value = res.total;
  loading.value = false;
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
const resetQuery = () => {
  proxy.resetForm("queryRef");
  handleQuery();
}
const handleSortTypeChange = () => {
  queryParams.value.pageNum = 1;
  getList()
}

const handleChangeFilterZero = (e) => {
  queryParams.value.pageNum = 1;
  getList()
}

onMounted(() => {
  getList();
});

function getWarehouseName(row) {
  return wmsStore.warehouseMap.get(row?.warehouseId)?.warehouseName || "-";
}

function getItemCategoryName(row) {
  const item = row?.item || {};
  const category = item.itemCategoryInfo;
  if (category?.categoryName) {
    return category.categoryName;
  }
  const categoryId = item.itemCategory;
  if (categoryId === null || categoryId === undefined || categoryId === "") {
    return "-";
  }
  return (
    wmsStore.itemCategoryMap.get(Number(categoryId))?.categoryName ||
    wmsStore.itemCategoryMap.get(String(categoryId))?.categoryName ||
    "-"
  );
}

function getSpecModelName(row) {
  return row?.item?.itemName || "-";
}

function getSkuName(row) {
  return row?.itemSku?.skuName || "-";
}

function getSkuCode(row) {
  return row?.itemSku?.skuCode || row?.itemSku?.barcode || "-";
}
</script>
<style>
.inventory-title {
  font-size: 18px;
  font-weight: 600;
}

.el-statistic__content {
  font-size: 14px;
}
.el-table .vertical-top-cell {
  vertical-align: top
}
</style>
