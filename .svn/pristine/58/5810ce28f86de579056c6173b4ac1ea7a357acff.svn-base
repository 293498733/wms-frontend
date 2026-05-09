<template>
  <div class="item-table-wrapper">
    <div class="table-header">
      <span class="table-title">规格型号列表</span>
      <div class="table-actions">
        <el-button type="success" plain icon="Promotion" :disabled="!selectedRows.length" @click="$emit('generate-qrcode', selectedRows)">
          预生成二维码
        </el-button>
        <el-button type="primary" plain icon="Plus" @click="$emit('add')">
          新增规格型号
        </el-button>
      </div>
    </div>

    <el-table
      :data="itemList"
      border
      stripe
      empty-text="暂无规格型号"
      v-loading="loading"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="50" align="center" />

      <el-table-column label="规格型号名称" min-width="220">
        <template #default="{ row }">
          <div class="item-name">{{ row.itemName }}</div>
          <div v-if="row.remark" class="item-sub">
            备注：{{ row.remark }}
          </div>
        </template>
      </el-table-column>

      <el-table-column label="编号" prop="itemCode" min-width="140" show-overflow-tooltip />
      <el-table-column label="分类" min-width="140" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.itemCategoryInfo?.categoryName || categoryMap.get(row.itemCategory)?.categoryName || '' }}
        </template>
      </el-table-column>
      <el-table-column label="品牌" min-width="140" show-overflow-tooltip>
        <template #default="{ row }">
          {{ brandMap.get(row.itemBrand)?.brandName || '' }}
        </template>
      </el-table-column>
      <el-table-column label="单位" prop="unit" width="100" />
      <el-table-column label="物品数" prop="goodsCount" width="100" align="center" />

      <el-table-column label="操作" width="320" align="center" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="$emit('view-items', row)">
            查看物品
          </el-button>
          <el-button link type="primary" icon="Promotion" @click="$emit('generate-qrcode', [row])">
            预生成二维码
          </el-button>
          <el-button link type="primary" icon="Edit" @click="$emit('edit', row)">
            修改
          </el-button>
          <el-button link type="primary" icon="Delete" @click="$emit('delete', row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="$emit('page-change')"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  loading: {
    type: Boolean,
    default: false
  },
  itemList: {
    type: Array,
    default: () => []
  },
  total: {
    type: Number,
    default: 0
  },
  queryParams: {
    type: Object,
    required: true
  },
  brandMap: {
    type: Object,
    required: true
  },
  categoryMap: {
    type: Object,
    required: true
  }
})

defineEmits(['add', 'view-items', 'edit', 'delete', 'page-change', 'generate-qrcode'])

const selectedRows = ref([])

function handleSelectionChange(selection) {
  selectedRows.value = selection
}
</script>

<style scoped>
.item-table-wrapper {
  width: 100%;
}

.table-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.table-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.table-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.item-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.item-sub {
  margin-top: 4px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
</style>
