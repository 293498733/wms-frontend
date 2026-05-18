<template>
  <el-dialog
    :title="title"
    v-model="localOpen"
    width="960px"
    append-to-body
    destroy-on-close
    class="return-notice-dialog"
  >
    <div v-loading="loading">
      <el-form
        ref="returnNoticeForm"
        :model="localForm"
        :rules="rules"
        label-width="108px"
      >
        <div class="form-section">
          <div class="section-title">基本信息</div>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="返回单号" prop="returnNoticeNo">
                <el-input
                  v-model="localForm.returnNoticeNo"
                  placeholder="系统自动生成"
                  :disabled="true"
                />
              </el-form-item>
            </el-col>
            <el-col :span="5">
              <el-form-item label="单据状态">
                <el-select v-model="localForm.status" disabled style="width: 100%">
                  <el-option
                    v-for="dict in return_notice_status"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="5">
              <el-form-item label="总数量" prop="totalQuantity">
                <el-input-number
                  style="width: 100%"
                  v-model="localForm.totalQuantity"
                  :controls="false"
                  :precision="0"
                  :disabled="true"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="24">
            <el-col :span="10">
              <el-form-item label="关联返修通知单" prop="repairNoticeId">
                <el-input v-model="localForm.repairNoticeNo" placeholder="请选择返修通知单" readonly>
                  <template #append>
                    <el-button
                      :disabled="isView"
                      @click="openRepairNoticeDialog"
                    >选择</el-button>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="出库仓库" prop="warehouseId">
                <el-select
                  v-model="localForm.warehouseId"
                  placeholder="请选择仓库"
                  filterable
                  :disabled="isView"
                  style="width: 100%"
                >
                  <el-option
                    v-for="item in warehouseList"
                    :key="item.id"
                    :label="item.warehouseName"
                    :value="item.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="物流公司" prop="logisticsCompany">
                <el-input
                  v-model="localForm.logisticsCompany"
                  placeholder="请输入物流公司"
                  maxlength="50"
                  :disabled="isView"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="物流单号" prop="logisticsNo">
                <el-input
                  v-model="localForm.logisticsNo"
                  placeholder="请输入物流单号"
                  maxlength="50"
                  :disabled="isView"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="24">
            <el-col :span="16">
              <el-form-item label="备注" prop="remark">
                <el-input
                  v-model="localForm.remark"
                  placeholder="备注...200个字符以内"
                  rows="4"
                  maxlength="200"
                  type="textarea"
                  show-word-limit
                  :disabled="isView"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form-section">
          <div class="section-title">返回物品明细</div>
          <el-table :data="localForm.details || []" border empty-text="暂无物品明细">
            <el-table-column type="index" label="#" width="60" align="center" />
            <el-table-column label="SKU编码" min-width="120" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.skuCode || "-" }}
              </template>
            </el-table-column>
            <el-table-column label="SKU名称" min-width="150" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.skuName || "-" }}
              </template>
            </el-table-column>
            <el-table-column label="可返回数量" width="100" align="center">
              <template #default="{ row }">
                {{ row.returnableQuantity ?? 0 }}
              </template>
            </el-table-column>
            <el-table-column label="本次返回数量" width="140" align="center">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.returnQuantity"
                  :min="0"
                  :max="row.returnableQuantity ?? 0"
                  :precision="0"
                  :disabled="isView"
                  controls-position="right"
                  style="width: 140px"
                  @change="handleChangeQuantity"
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-form>

      <!-- 选择返修通知单弹窗 -->
      <el-dialog
        title="选择返修通知单"
        v-model="repairNoticeDialogVisible"
        width="800px"
        append-to-body
        destroy-on-close
      >
        <el-form :model="repairNoticeQuery" :inline="true" label-width="90px">
          <el-form-item label="通知单号">
            <el-input
              v-model="repairNoticeQuery.noticeNo"
              placeholder="请输入通知单号"
              clearable
              style="width: 200px"
              @keyup.enter="searchRepairNotices"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="Search" @click="searchRepairNotices">搜索</el-button>
            <el-button icon="Refresh" @click="resetRepairNoticeQuery">重置</el-button>
          </el-form-item>
        </el-form>

        <el-table
          v-loading="repairNoticeLoading"
          :data="repairNoticeList"
          border
          highlight-current-row
          @row-click="handleSelectRepairNotice"
        >
          <el-table-column type="index" label="#" width="50" align="center" />
          <el-table-column prop="noticeNo" label="通知单号" min-width="160" show-overflow-tooltip />
          <el-table-column prop="applicantName" label="送修人" width="100" />
          <el-table-column prop="applicantDeptName" label="发起机构" min-width="140" show-overflow-tooltip />
          <el-table-column prop="handlerDeptName" label="处理机构" min-width="140" show-overflow-tooltip />
          <el-table-column label="状态" width="100" align="center">
            <template #default="{ row }">
              <dict-tag :options="repair_notice_status" :value="row.status" />
            </template>
          </el-table-column>
        </el-table>

        <pagination
          v-show="repairNoticeTotal > 0"
          :total="repairNoticeTotal"
          v-model:page="repairNoticeQuery.pageNum"
          v-model:limit="repairNoticeQuery.pageSize"
          @pagination="searchRepairNotices"
        />

        <template #footer>
          <div class="sub-dialog-footer">
            <el-button @click="repairNoticeDialogVisible = false">取 消</el-button>
          </div>
        </template>
      </el-dialog>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取 消</el-button>
        <el-button v-if="!isView" type="info" :loading="buttonLoading" @click="handleSaveDraft">
          保存草稿
        </el-button>
        <el-button v-if="!isView" type="primary" :loading="buttonLoading" @click="handleSubmit">
          提交
        </el-button>
        <el-button v-if="isView" @click="handleCancel">关 闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, getCurrentInstance, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { listNotice } from "@/api/wms/repairNotice";
import {
  addReturnNotice,
  updateReturnNotice,
  getReturnNotice,
  submitReturnNotice,
  listReturnableSkus
} from "@/api/wms/returnNotice";
import { useWmsStore } from "@/store/modules/wms";
import { generateNo } from "@/utils/ruoyi";

const { proxy } = getCurrentInstance();
const { return_notice_status, repair_notice_status } = proxy.useDict(
  "return_notice_status",
  "repair_notice_status"
);
const wmsStore = useWmsStore();

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ""
  },
  mode: {
    type: String,
    default: "add"  // 'add' | 'edit' | 'view'
  },
  editId: {
    type: [Number, String],
    default: null
  }
});

const emit = defineEmits(["update:open", "success"]);

const localOpen = ref(false);
const loading = ref(false);
const buttonLoading = ref(false);
const returnNoticeForm = ref();

const warehouseList = computed(() => wmsStore.warehouseList || []);
const isView = computed(() => props.mode === "view");

const initFormData = {
  id: undefined,
  returnNoticeNo: undefined,
  repairNoticeId: undefined,
  repairNoticeNo: undefined,
  warehouseId: undefined,
  logisticsCompany: undefined,
  logisticsNo: undefined,
  status: "0",
  totalQuantity: 0,
  remark: undefined,
  details: []
};

const localForm = ref({ ...initFormData });

const rules = {
  repairNoticeId: [
    { required: true, message: "请选择返修通知单", trigger: "change" }
  ],
  warehouseId: [
    { required: true, message: "请选择出库仓库", trigger: ["blur", "change"] }
  ]
};

// 返修通知单选择弹窗
const repairNoticeDialogVisible = ref(false);
const repairNoticeLoading = ref(false);
const repairNoticeList = ref([]);
const repairNoticeTotal = ref(0);
const repairNoticeQuery = reactive({
  pageNum: 1,
  pageSize: 10,
  noticeNo: undefined,
  status: "3"  // 只查询处理中（status=3）的返修通知单
});

// open 双向绑定
watch(() => props.open, (val) => { localOpen.value = val; }, { immediate: true });
watch(localOpen, (val) => { emit("update:open", val); });

// 弹窗打开时初始化
watch(() => props.open, (val) => {
  if (val) {
    if (props.mode === "add") {
      localForm.value = { ...initFormData, returnNoticeNo: "FK" + generateNo() };
    } else if (props.editId) {
      loadDetail(props.editId);
    }
  }
});

function openRepairNoticeDialog() {
  repairNoticeQuery.pageNum = 1;
  repairNoticeQuery.pageSize = 10;
  searchRepairNotices();
  repairNoticeDialogVisible.value = true;
}

function searchRepairNotices() {
  repairNoticeLoading.value = true;
  listNotice({ ...repairNoticeQuery })
    .then((response) => {
      repairNoticeList.value = response.rows || [];
      repairNoticeTotal.value = response.total || 0;
    })
    .finally(() => {
      repairNoticeLoading.value = false;
    });
}

function resetRepairNoticeQuery() {
  repairNoticeQuery.noticeNo = undefined;
  repairNoticeQuery.pageNum = 1;
  searchRepairNotices();
}

function handleSelectRepairNotice(row) {
  localForm.value.repairNoticeId = row.id;
  localForm.value.repairNoticeNo = row.noticeNo;
  repairNoticeDialogVisible.value = false;
  loadReturnableSkus(row.id);
}

function loadReturnableSkus(repairNoticeId) {
  if (!repairNoticeId) return;
  loading.value = true;
  listReturnableSkus(repairNoticeId)
    .then((response) => {
      const skuList = response.data || [];
      localForm.value.details = skuList.map((item) => ({
        skuId: item.skuId,
        skuCode: item.skuCode,
        skuName: item.skuName,
        returnableQuantity: item.returnableQuantity ?? 0,
        returnQuantity: 0
      }));
      handleChangeQuantity();
    })
    .finally(() => {
      loading.value = false;
    });
}

function handleChangeQuantity() {
  let sum = 0;
  (localForm.value.details || []).forEach((it) => {
    if (it.returnQuantity) {
      sum += Number(it.returnQuantity);
    }
  });
  localForm.value.totalQuantity = sum;
}

function getParams(orderStatus) {
  const details = (localForm.value.details || [])
    .filter((it) => (it.returnQuantity ?? 0) > 0)
    .map((it) => ({
      skuId: it.skuId,
      quantity: it.returnQuantity ?? 0
    }));

  return {
    id: localForm.value.id,
    returnNoticeNo: localForm.value.returnNoticeNo,
    repairNoticeId: localForm.value.repairNoticeId,
    warehouseId: localForm.value.warehouseId,
    logisticsCompany: localForm.value.logisticsCompany,
    logisticsNo: localForm.value.logisticsNo,
    status: orderStatus,
    totalQuantity: localForm.value.totalQuantity,
    remark: localForm.value.remark,
    details
  };
}

function doSave(orderStatus) {
  buttonLoading.value = true;
  const params = getParams(orderStatus);

  const savePromise = params.id
    ? updateReturnNotice(params)
    : addReturnNotice(params);

  savePromise
    .then((res) => {
      if (res.code === 200) {
        ElMessage.success(orderStatus === "2" ? "提交成功" : "保存成功");
        emit("success");
        handleCancel();
      } else {
        ElMessage.error(res.msg);
      }
    })
    .finally(() => {
      buttonLoading.value = false;
    });
}

function handleSaveDraft() {
  returnNoticeForm.value?.validate((valid) => {
    if (!valid) return ElMessage.error("请填写必填项");
    doSave("0");
  });
}

function handleSubmit() {
  returnNoticeForm.value?.validate((valid) => {
    if (!valid) return ElMessage.error("请填写必填项");
    if (!localForm.value.details?.length) return ElMessage.error("请添加返回物品明细");

    const hasQuantity = localForm.value.details.some((it) => (it.returnQuantity ?? 0) > 0);
    if (!hasQuantity) return ElMessage.error("请至少填写一条返回数量");

    proxy.$modal.confirm("确认提交返回确认单吗？").then(() => {
      doSave("2");
    }).catch(() => {});
  });
}

function handleCancel() {
  localOpen.value = false;
}

function loadDetail(id) {
  loading.value = true;
  getReturnNotice(id)
    .then((response) => {
      const data = response.data || {};
      localForm.value = {
        ...initFormData,
        ...data,
        details: (data.details || []).map((it) => ({
          skuId: it.skuId,
          skuCode: it.skuCode,
          skuName: it.skuName,
          returnableQuantity: it.quantity ?? 0,
          returnQuantity: it.quantity ?? 0
        }))
      };
      handleChangeQuantity();
    })
    .finally(() => {
      loading.value = false;
    });
}
</script>

<style scoped lang="scss">
.return-notice-dialog {
  :deep(.el-dialog) {
    border-radius: 10px;
  }

  :deep(.el-dialog__header) {
    margin-right: 0;
    padding: 18px 24px 12px;
    border-bottom: 1px solid #ebeef5;
  }

  :deep(.el-dialog__body) {
    max-height: 70vh;
    overflow-y: auto;
    padding: 20px 24px 12px;
  }

  :deep(.el-dialog__footer) {
    padding: 12px 24px 18px;
    border-top: 1px solid #ebeef5;
  }
}

.form-section {
  margin-bottom: 16px;

  .section-title {
    margin-bottom: 12px;
    padding-left: 10px;
    border-left: 3px solid var(--el-color-primary);
    font-size: 14px;
    font-weight: 600;
    color: var(--el-text-color-primary);
    line-height: 1;
  }
}

.dialog-footer {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.sub-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
