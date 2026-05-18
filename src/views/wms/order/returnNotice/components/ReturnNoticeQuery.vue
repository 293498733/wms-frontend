<template>
  <el-form
    :model="localQueryParams"
    ref="queryRef"
    :inline="true"
    v-show="showSearch"
    label-width="90px"
  >
    <el-form-item label="返回单号" prop="returnNoticeNo">
      <el-input
        v-model="localQueryParams.returnNoticeNo"
        placeholder="请输入返回单号"
        clearable
        style="width: 220px"
        @keyup.enter="emitSearch"
      />
    </el-form-item>

    <el-form-item label="返修通知单号" prop="repairNoticeId">
      <el-input
        v-model="localQueryParams.repairNoticeId"
        placeholder="请输入返修通知单号"
        clearable
        style="width: 220px"
        @keyup.enter="emitSearch"
      />
    </el-form-item>

    <el-form-item label="单据状态" prop="status">
      <el-select
        v-model="localQueryParams.status"
        placeholder="请选择单据状态"
        clearable
        style="width: 100%"
      >
        <el-option
          v-for="dict in return_notice_status"
          :key="dict.value"
          :label="dict.label"
          :value="dict.value"
        />
      </el-select>
    </el-form-item>

    <el-form-item label="创建时间" prop="dateRange">
      <el-date-picker
        v-model="localQueryParams.dateRange"
        type="daterange"
        range-separator="~"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD"
        clearable
        style="width: 240px"
      />
    </el-form-item>

    <el-form-item>
      <el-button type="primary" icon="Search" @click="emitSearch">搜索</el-button>
      <el-button icon="Refresh" @click="handleReset">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { getCurrentInstance, ref, watch } from "vue";

const { proxy } = getCurrentInstance();
const { return_notice_status } = proxy.useDict("return_notice_status");

const props = defineProps({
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
  }
});

const emit = defineEmits(["update:queryParams", "search", "reset"]);

const queryRef = ref();

/**
 * 为了避免直接修改 props，使用本地副本
 */
const localQueryParams = ref({ ...props.queryParams });

watch(
  () => props.queryParams,
  (val) => {
    localQueryParams.value = { ...val };
  },
  { immediate: true }
);

/**
 * 触发搜索
 */
function emitSearch() {
  const nextQuery = { ...localQueryParams.value };
  emit("update:queryParams", nextQuery);
  emit("search", nextQuery);
}

/**
 * 重置表单并通知父组件执行重置逻辑
 */
function handleReset() {
  queryRef.value?.resetFields();
  emit("reset");
}

defineExpose({
  queryRef
});
</script>

<!--
## Key Decisions
- 查询条件参照 RepairNoticeQuery.vue 风格，使用 el-form inline 布局 + 本地副本避免直接修改 props
- 状态选择器使用 return_notice_status 字典，字典值 0=草稿 2=已提交 3=已出库 9=作废
- 返修通知单号字段使用 repairNoticeId（后端字段名），精确匹配查询
- 创建时间使用 daterange 范围选择器，与 repairNotice 不同（repairNotice 使用单日日期选择器）
- emitSearch 同步更新父组件 queryParams 并触发 search 事件，保持双向绑定一致性
- 需要注意：此处字典键名为 return_notice_status（蛇形命名），
  父组件 index.vue 中 useDict 返回的键名也是 return_notice_status
-->
