<template>
  <div class="repair-notice-table">
    <el-row :gutter="10" class="mb12">
      <el-col :span="1.5">
        <el-button type="primary" plain @click="$emit('add')">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="warning" plain @click="$emit('export')">导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="localShowSearch" @queryTable="$emit('queryTable')"/>
    </el-row>

    <el-table v-loading="loading" :data="noticeList" border>
      <el-table-column prop="noticeNo" label="返修通知单号" min-width="180" show-overflow-tooltip/>
      <el-table-column prop="projectPackageCode" label="项目包编码" min-width="140" show-overflow-tooltip/>
      <el-table-column prop="applicantName" label="送修人" min-width="100"/>
      <el-table-column label="送修日期" min-width="120" align="center">
        <template #default="{ row }">
          {{ parseTime(row.sendRepairDate, "{y}-{m}-{d}") || "-" }}
        </template>
      </el-table-column>
      <el-table-column label="物品数量" min-width="100" align="center">
        <template #default="{ row }">
          {{ row.repairQuantity ?? 0 }}
        </template>
      </el-table-column>
      <el-table-column prop="applicantDeptName" label="发起机构" min-width="140" show-overflow-tooltip/>
      <el-table-column prop="handlerDeptName" label="处理机构" min-width="140" show-overflow-tooltip/>
      <el-table-column prop="logisticsNo" label="物流单号" min-width="140" show-overflow-tooltip/>

      <el-table-column label="交接状态" width="120" align="center">
        <template #default="{ row }">
          <dict-tag :options="handover_status" :value="row.handoverStatus"/>
        </template>
      </el-table-column>

      <el-table-column label="单据状态" width="120" align="center">
        <template #default="{ row }">
          <dict-tag :options="repair_notice_status" :value="row.status"/>
        </template>
      </el-table-column>

      <el-table-column prop="createTime" label="创建时间" min-width="160" align="center"/>

      <el-table-column label="操作" width="340" fixed="right" align="center">
        <template #default="{ row }">
          <el-button
            v-if="canEdit(row)"
            link
            type="primary"
            @click="$emit('edit', row)"
          >
            编辑
          </el-button>

          <el-button
            v-else
            link
            type="primary"
            @click="$emit('view', row)"
          >
            查看
          </el-button>

          <el-button
            v-if="canSubmit(row)"
            link
            type="success"
            @click="$emit('edit', row)"
          >
            提交
          </el-button>

          <el-button
            v-if="canStartProcess(row)"
            link
            type="warning"
            @click="$emit('start-process', row)"
          >
            开始处理
          </el-button>

          <el-button
            v-if="canDelete(row)"
            link
            type="danger"
            @click="$emit('delete', row)"
          >
            删除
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
import {computed, getCurrentInstance} from "vue";

const {proxy} = getCurrentInstance();
const {handover_status, repair_notice_status} = proxy.useDict("handover_status", "repair_notice_status");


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
  handoverStatusOptions: {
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
  canStartProcess: {
    type: Function,
    required: true
  },
});

const emit = defineEmits([
  "add",
  "edit",
  "view",
  "delete",
  "export",
  "start-process",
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
  return String(status || "") === "0" || String(status || "") === "1";
}

function isSubmitted(status) {
  return String(status || "") === "2";
}

function isProcessing(status) {
  return String(status || "") === "3";
}
</script>
