<template>
  <div class="return-notice-table">
    <el-row :gutter="10" class="mb12">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="$emit('add')"
          v-hasPermi="['wms:returnNotice:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="$emit('export')"
          v-hasPermi="['wms:returnNotice:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="localShowSearch" @queryTable="$emit('queryTable')" />
    </el-row>

    <el-table v-loading="loading" :data="noticeList" border>
      <el-table-column prop="returnNoticeNo" label="返回单号" min-width="180" show-overflow-tooltip />
      <el-table-column prop="repairNoticeNo" label="返修通知单号" min-width="180" show-overflow-tooltip />
      <el-table-column label="单据状态" width="120" align="center">
        <template #default="{ row }">
          <el-tag v-if="String(row.status) === '0'" type="info">草稿</el-tag>
          <el-tag v-else-if="String(row.status) === '2'" type="warning">已提交</el-tag>
          <el-tag v-else-if="String(row.status) === '3'" type="success">已出库</el-tag>
          <el-tag v-else-if="String(row.status) === '9'" type="danger">作废</el-tag>
          <dict-tag v-else :options="statusOptions" :value="row.status" />
        </template>
      </el-table-column>
      <el-table-column label="总数量" min-width="100" align="center">
        <template #default="{ row }">
          {{ row.totalQuantity ?? 0 }}
        </template>
      </el-table-column>
      <el-table-column prop="logisticsCompany" label="物流公司" min-width="140" show-overflow-tooltip />
      <el-table-column prop="logisticsNo" label="物流单号" min-width="140" show-overflow-tooltip />
      <el-table-column prop="createTime" label="创建时间" min-width="160" align="center" />

      <el-table-column label="操作" width="380" fixed="right" align="center">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            @click="$emit('view', row)"
            v-hasPermi="['wms:returnNotice:query']"
          >
            查看
          </el-button>

          <el-button
            v-if="canEdit(row)"
            link
            type="primary"
            @click="$emit('edit', row)"
            v-hasPermi="['wms:returnNotice:edit']"
          >
            编辑
          </el-button>

          <el-button
            v-if="canDelete(row)"
            link
            type="danger"
            @click="$emit('delete', row)"
            v-hasPermi="['wms:returnNotice:remove']"
          >
            删除
          </el-button>

          <el-button
            v-if="canSubmit(row)"
            link
            type="success"
            @click="$emit('submit', row)"
            v-hasPermi="['wms:returnNotice:edit']"
          >
            提交
          </el-button>

          <el-button
            v-if="canConfirm(row)"
            link
            type="warning"
            @click="$emit('confirm', row)"
            v-hasPermi="['wms:returnNotice:edit']"
          >
            确认出库
          </el-button>

          <el-button
            v-if="canVoid(row)"
            link
            type="danger"
            @click="$emit('void', row)"
            v-hasPermi="['wms:returnNotice:edit']"
          >
            作废
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      :page="pageNum"
      :limit="pageSize"
      :page-sizes="[10, 20, 30, 50]"
      @pagination="handlePageChange"
    />
  </div>
</template>

<script setup>
import { computed, getCurrentInstance } from "vue";

const { proxy } = getCurrentInstance();
const { return_notice_status } = proxy.useDict("return_notice_status");

const props = defineProps({
  loading: {
    type: Boolean,
    default: false
  },
  noticeList: {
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
  showSearch: {
    type: Boolean,
    default: true
  },
  statusOptions: {
    type: Array,
    default: () => []
  },
  canEdit: {
    type: Function,
    required: true
  },
  canDelete: {
    type: Function,
    required: true
  },
  canSubmit: {
    type: Function,
    required: true
  },
  canConfirm: {
    type: Function,
    required: true
  },
  canVoid: {
    type: Function,
    required: true
  }
});

const emit = defineEmits([
  "add",
  "edit",
  "view",
  "delete",
  "export",
  "submit",
  "confirm",
  "void",
  "queryTable",
  "page-change",
  "update:showSearch"
]);

const localShowSearch = computed({
  get: () => props.showSearch,
  set: (val) => emit("update:showSearch", val)
});

const pageNum = computed(() => Number(props.queryParams?.pageNum || 1));
const pageSize = computed(() => Number(props.queryParams?.pageSize || 10));

function handlePageChange(pageInfo = {}) {
  emit("page-change", {
    page: Number(pageInfo.page || pageNum.value || 1),
    limit: Number(pageInfo.limit || pageSize.value || 10)
  });
}

function isDraft(status) {
  return String(status || "") === "0";
}

function isSubmitted(status) {
  return String(status || "") === "2";
}

function isShipped(status) {
  return String(status || "") === "3";
}

function isVoid(status) {
  return String(status || "") === "9";
}
</script>

<!--
## Key Decisions
- 状态标签使用 el-tag 直接渲染（草稿=info、已提交=warning、已出库=success、作废=danger）
  而不是统一使用 dict-tag，因为字典颜色映射需要精确控制。
  对于非标准状态值（可能扩展的字典值）使用 dict-tag 兜底。
- 操作列按钮使用 v-hasPermi 控制权限，权限码对应后端接口：
  query→wms:returnNotice:query, edit→wms:returnNotice:edit,
  add→wms:returnNotice:add, remove→wms:returnNotice:remove, export→wms:returnNotice:export
- canSubmit/canConfirm/canVoid 复用 edit 权限码（因为都属于编辑类操作）
- 提交按钮传入的是 "submit" 事件而非 "edit"，与 useReturnNotice.js 的 handleSubmit 映射
- 确认出库按钮传入 "confirm" 事件，映射到 handleConfirm
- 作废按钮传入 "void" 事件，映射到 handleVoid
- 与 useReturnNotice.js 中的权限判断函数（canEdit/canDelete/canSubmit/canConfirm/canVoid）对齐
- pagination 组件的 page/limit 从 queryParams 中读取动态值，与 repairNotice 模式一致
-->
