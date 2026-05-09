<template>
  <el-dialog
    :model-value="modelValue"
    title="选择已提交返修通知单"
    width="900px"
    append-to-body
    @update:model-value="emit('update:modelValue', $event)"
  >
    <el-form :inline="true" :model="query" class="mb8">
      <el-form-item label="通知单号">
        <el-input
          v-model="query.noticeNo"
          placeholder="请输入通知单号"
          clearable
          @keyup.enter="handleSearch"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table
      v-loading="loading"
      :data="list"
      highlight-current-row
      row-key="id"
      @current-change="handleCurrentChange"
      empty-text="暂无已提交返修通知单"
    >
      <el-table-column prop="noticeNo" label="通知单号" min-width="180" />
      <el-table-column prop="projectPackageCode" label="项目包编码" min-width="140" />
      <el-table-column prop="applicantName" label="送修人" width="120" />
      <el-table-column prop="handlerDeptName" label="处理机构" min-width="140" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="{ row }">
          <dict-tag :options="wmsRepairNoticeStatus" :value="row.status" />
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="query.pageNum"
      v-model:limit="query.pageSize"
      @pagination="loadList"
    />

    <template #footer>
      <el-button @click="emit('update:modelValue', false)">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { getCurrentInstance, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { listReceiptSelectableNotice } from "@/api/wms/repairNotice";

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  selectedNoticeNo: {
    type: String,
    default: undefined
  }
});

const emit = defineEmits(["update:modelValue", "select"]);

const { proxy } = getCurrentInstance();
const { wms_repair_notice_status: wmsRepairNoticeStatus } = proxy.useDict("wms_repair_notice_status");

const loading = ref(false);
const total = ref(0);
const list = ref([]);
const selectedNotice = ref(null);
const query = reactive({
  pageNum: 1,
  pageSize: 10,
  noticeNo: undefined
});

const loadList = () => {
  loading.value = true;
  listReceiptSelectableNotice({ ...query }).then((res) => {
    list.value = res.rows || [];
    total.value = res.total || 0;
    if (props.selectedNoticeNo) {
      selectedNotice.value = list.value.find(it => it.noticeNo === props.selectedNoticeNo) || selectedNotice.value;
    }
  }).finally(() => {
    loading.value = false;
  });
};

const handleSearch = () => {
  query.pageNum = 1;
  loadList();
};

const handleReset = () => {
  query.noticeNo = undefined;
  query.pageNum = 1;
  loadList();
};

const handleCurrentChange = (row) => {
  selectedNotice.value = row || null;
};

const handleConfirm = () => {
  if (!selectedNotice.value) {
    return ElMessage.warning("请选择返修通知单");
  }
  emit("select", selectedNotice.value);
  emit("update:modelValue", false);
};

watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) {
      return;
    }
    query.pageNum = 1;
    loadList();
  }
);
</script>
