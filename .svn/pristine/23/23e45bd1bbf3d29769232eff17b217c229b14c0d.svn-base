<template>
  <el-form
    :model="localQueryParams"
    ref="queryRef"
    :inline="true"
    v-show="showSearch"
    label-width="90px"
  >
    <el-form-item label="通知单号" prop="noticeNo">
      <el-input
        v-model="localQueryParams.noticeNo"
        placeholder="请输入返修通知单号"
        clearable
        style="width: 220px"
        @keyup.enter="emitSearch"
      />
    </el-form-item>

    <el-form-item label="项目包编码" prop="projectPackageCode">
      <el-input
        v-model="localQueryParams.projectPackageCode"
        placeholder="请输入项目包编码"
        clearable
        style="width: 220px"
        @keyup.enter="emitSearch"
      />
    </el-form-item>

    <el-form-item label="送修人" prop="applicantName">
      <el-input
        v-model="localQueryParams.applicantName"
        placeholder="请输入送修人姓名"
        clearable
        style="width: 200px"
        @keyup.enter="emitSearch"
      />
    </el-form-item>

    <el-form-item label="处理人" prop="handlerName">
      <el-input
        v-model="localQueryParams.handlerName"
        placeholder="请输入处理人姓名"
        clearable
        style="width: 200px"
        @keyup.enter="emitSearch"
      />
    </el-form-item>

    <el-form-item label="物流单号" prop="logisticsNo">
      <el-input
        v-model="localQueryParams.logisticsNo"
        placeholder="请输入物流单号"
        clearable
        style="width: 220px"
        @keyup.enter="emitSearch"
      />
    </el-form-item>

    <el-form-item label="交接状态" prop="handoverStatus">
      <el-select
        v-model="localQueryParams.handoverStatus"
        placeholder="请选择交接状态"
        clearable
        style="width: 100%"
      >
        <el-option
          v-for="dict in handover_status"
          :key="dict.value"
          :label="dict.label"
          :value="dict.value"
        />
      </el-select>
    </el-form-item>

    <el-form-item label="单据状态" prop="status">
      <el-select
        v-model="localQueryParams.status"
        placeholder="请选择单据状态"
        clearable
        style="width: 100%"
      >
        <el-option
          v-for="dict in repair_notice_status"
          :key="dict.value"
          :label="dict.label"
          :value="dict.value"
        />
      </el-select>
    </el-form-item>

    <el-form-item label="寄出日期" prop="shippedDate">
      <el-date-picker
        v-model="localQueryParams.shippedDate"
        type="date"
        value-format="YYYY-MM-DD"
        placeholder="请选择寄出日期"
        clearable
        style="width: 200px"
      />
    </el-form-item>

    <el-form-item>
      <el-button type="primary" icon="Search" @click="emitSearch">搜索</el-button>
      <el-button icon="Refresh" @click="handleReset">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import {getCurrentInstance, ref, watch} from "vue";

const {proxy} = getCurrentInstance();
const {handover_status, repair_notice_status} = proxy.useDict(
  "handover_status",
  "repair_notice_status"
);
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
  },
  handoverStatusOptions: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(["update:queryParams", "search", "reset"]);

const queryRef = ref();

/**
 * 为了避免直接修改 props，使用本地副本
 */
const localQueryParams = ref({...props.queryParams});

watch(
  () => props.queryParams,
  (val) => {
    localQueryParams.value = {...val};
  },
  {immediate: true}
);

/**
 * 触发搜索
 */
function emitSearch() {
  const nextQuery = {...localQueryParams.value};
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
