<template>
  <el-dialog
    :title="title"
    v-model="localOpen"
    width="1100px"
    append-to-body
    destroy-on-close
    class="repair-notice-dialog"
  >
    <el-form
      ref="noticeRef"
      :model="localForm"
      :rules="rules"
      label-width="110px"
      class="repair-notice-form"
    >
      <div class="repair-notice-layout">
        <div class="form-section">
          <div class="section-title">基本信息</div>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="返修通知单号" prop="noticeNo">
                <el-input v-model="localForm.noticeNo" placeholder="系统自动生成" disabled />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="项目包编码" prop="projectPackageCode">
                <el-input v-model="localForm.projectPackageCode" placeholder="请输入项目包编码" clearable />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="设备来源" prop="deviceSource">
                <el-select
                  v-model="localForm.deviceSource"
                  placeholder="请选择设备来源"
                  clearable
                  filterable
                  style="width: 100%"
                >
                  <el-option
                    v-for="dict in device_source"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form-section">
          <div class="section-title">送修信息</div>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="送修联系人" prop="applicantId">
                <UserSelect
                  v-model="localForm.applicantId"
                  v-model:userName="localForm.applicantName"
                  placeholder="请选择送修联系人"
                  status="1"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="发起机构" prop="applicantDeptId">
                <DeptSelect
                  v-model="localForm.applicantDeptId"
                  v-model:deptName="localForm.applicantDeptName"
                  status="1"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="送修日期" prop="sendRepairDate">
                <el-date-picker
                  v-model="localForm.sendRepairDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="请选择送修日期"
                  clearable
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form-section">
          <div class="section-title">寄修信息</div>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="寄修联系人" prop="repairContactName">
                <el-input
                  v-model="localForm.repairContactName"
                  placeholder="请输入寄修联系人"
                  maxlength="50"
                  clearable
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="联系人电话" prop="repairContactPhone">
                <el-input
                  v-model="localForm.repairContactPhone"
                  placeholder="请输入寄修联系人电话"
                  maxlength="30"
                  clearable
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="寄修地址" prop="repairAddress">
                <el-input
                  v-model="localForm.repairAddress"
                  placeholder="请输入寄修地址"
                  maxlength="300"
                  clearable
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form-section">
          <div class="section-title">处理与交接</div>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="处理机构" prop="handlerDeptId">
                <DeptSelect
                  v-model="localForm.handlerDeptId"
                  v-model:deptName="localForm.handlerDeptName"
                  status="1"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="交接状态">
                <el-select v-model="localForm.handoverStatus" disabled style="width: 100%">
                  <el-option
                    v-for="dict in handover_status"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="单据状态">
                <el-select v-model="localForm.status" disabled style="width: 100%">
                  <el-option
                    v-for="dict in repair_notice_status"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form-section">
          <div class="section-title">故障件信息</div>
          <el-row :gutter="24">
            <el-col :span="24">
              <el-form-item label="选择明细" prop="faultyDeviceDetailList">
                <FaultyItemSelector
                  v-model="faultySelectionLabel"
                  :multiple="true"
                  :selected-keys="selectedFaultyDetailKeys"
                  :selected-rows="localForm.faultyDeviceDetailList"
                  :current-notice-id="localForm.id || null"
                  :category-options="itemCategoryTreeSelectList"
                  placeholder="请选择故障件设备明细"
                  @select-multiple="handleSelectFaultyItems"
                  @clear="handleClearFaultyItems"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-table
            :data="localForm.faultyDeviceDetailList"
            border
            max-height="320"
            empty-text="暂无故障件设备明细"
            style="margin-top: 8px"
          >
            <el-table-column type="index" label="#" width="60" align="center" />
            <el-table-column prop="skuCode" label="物品编号" min-width="140" show-overflow-tooltip />
            <el-table-column prop="skuName" label="物品名称" min-width="160" show-overflow-tooltip />
            <el-table-column prop="barcode" label="条码" min-width="140" show-overflow-tooltip />
            <el-table-column prop="itemCode" label="规格型号编码" min-width="140" show-overflow-tooltip />
            <el-table-column prop="itemName" label="规格型号名称" min-width="160" show-overflow-tooltip />
            <el-table-column prop="itemCategoryName" label="故障件类型" min-width="140" show-overflow-tooltip />
            <el-table-column label="故障件品牌" min-width="140" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.itemBrandName || wmsStore.itemBrandMap.get(row.itemBrand)?.brandName || "" }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" align="center" fixed="right">
              <template #default="{ $index }">
                <el-button link type="danger" @click="handleDeleteFaultyDetail($index)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>

        <div class="form-section">
          <div class="section-title">物流信息</div>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="寄出日期" prop="shippedDate">
                <el-date-picker
                  v-model="localForm.shippedDate"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="请选择寄出日期"
                  clearable
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="物流单位" prop="logisticsCompany">
                <el-input v-model="localForm.logisticsCompany" placeholder="请输入物流单位" clearable />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="物流单号" prop="logisticsNo">
                <el-input v-model="localForm.logisticsNo" placeholder="请输入物流单号" clearable />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="运费" prop="freight">
                <el-input-number
                  v-model="localForm.freight"
                  :min="0"
                  :precision="2"
                  controls-position="right"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form-section">
          <div class="section-title">回寄信息</div>
          <el-row :gutter="24">
            <el-col :span="8">
              <el-form-item label="回寄联系人" prop="returnContactName">
                <el-input
                  v-model="localForm.returnContactName"
                  placeholder="请输入回寄联系人"
                  maxlength="50"
                  clearable
                />
              </el-form-item>
            </el-col>

            <el-col :span="8">
              <el-form-item label="联系人电话" prop="returnContactPhone">
                <el-input
                  v-model="localForm.returnContactPhone"
                  placeholder="请输入回寄联系人电话"
                  maxlength="30"
                  clearable
                />
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="省市区县" required>
                <RegionSelect
                  v-model:provinceCode="localForm.provinceCode"
                  v-model:provinceName="localForm.provinceName"
                  v-model:cityCode="localForm.cityCode"
                  v-model:cityName="localForm.cityName"
                  v-model:districtCode="localForm.districtCode"
                  v-model:districtName="localForm.districtName"
                />
              </el-form-item>
            </el-col>

            <el-col :span="24">
              <el-form-item label="回寄地址" prop="returnAddress">
                <el-input
                  v-model="localForm.returnAddress"
                  type="textarea"
                  :rows="3"
                  placeholder="请输入详细回寄地址"
                  maxlength="300"
                  show-word-limit
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>

        <div class="form-section form-section--last">
          <div class="section-title">备注信息</div>
          <el-row :gutter="24">
            <el-col :span="12">
              <el-form-item label="交接备注" prop="handoverRemark">
                <el-input
                  v-model="localForm.handoverRemark"
                  type="textarea"
                  :rows="4"
                  placeholder="请输入交接备注"
                  maxlength="200"
                  show-word-limit
                />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="备注" prop="remark">
                <el-input
                  v-model="localForm.remark"
                  type="textarea"
                  :rows="4"
                  placeholder="请输入备注"
                  maxlength="200"
                  show-word-limit
                />
              </el-form-item>
            </el-col>
          </el-row>
        </div>
      </div>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="$emit('cancel')">取 消</el-button>
        <el-button
          v-if="canDraft"
          :loading="buttonLoading"
          type="info"
          @click="handleSaveDraft"
        >
          暂 存
        </el-button>
        <el-button
          v-if="canSubmit"
          :loading="buttonLoading"
          type="primary"
          @click="handleSubmitProcess"
        >
          提交处理
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, getCurrentInstance, ref, watch } from "vue";
import RegionSelect from "@/components/RegionSelect/index.vue";
import { useWmsStore } from "@/store/modules/wms";
import FaultyItemSelector from "@/components/FaultyItemSelector/index.vue";
import DeptSelect from "@/components/DeptSelect/index.vue";
import UserSelect from "@/components/UserSelect/index.vue";

const { proxy } = getCurrentInstance();
const wmsStore = useWmsStore();

const { device_source, handover_status, repair_notice_status } = proxy.useDict(
  "device_source",
  "handover_status",
  "repair_notice_status"
);

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ""
  },
  form: {
    type: Object,
    required: true
  },
  rules: {
    type: Object,
    default: () => ({})
  },
  buttonLoading: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(["update:open", "save-draft", "submit-process", "cancel"]);

const localOpen = ref(props.open);
const localForm = ref(buildLocalForm(props.form));
const noticeRef = ref();
const faultySelectionLabel = ref("");
const DEBUG_REPAIR_DIALOG =
  import.meta.env.DEV &&
  (typeof window !== "undefined" ? window.localStorage.getItem("debugRepairDialog") === "1" : false);

function debugLog(event, payload = {}) {
  if (!DEBUG_REPAIR_DIALOG) return;
  const line = JSON.stringify({
    scope: "RepairNoticeDialog",
    event,
    ...payload
  });
  console.log(line);
}

const itemCategoryTreeSelectList = computed(() => wmsStore.itemCategoryTreeList || []);

const canDraft = computed(() => {
  const status = String(localForm.value?.status ?? "0");
  return status === "0" || status === "1" || !localForm.value?.id;
});

const canSubmit = computed(() => {
  const status = String(localForm.value?.status ?? "0");
  return status === "0" || status === "1" || !localForm.value?.id;
});

watch(
  () => props.open,
  (val) => {
    localOpen.value = val;
  },
  { immediate: true }
);

watch(localOpen, (val) => {
  emit("update:open", val);
});

watch(
  () => props.form,
  (val) => {
    localForm.value = buildLocalForm(val);
  },
  { deep: true, immediate: true }
);

const selectedFaultyDetailKeys = computed(() => {
  return (localForm.value.faultyDeviceDetailList || [])
    .map((detail) => String(detail._detailKey ?? ""))
    .filter((key) => key && !key.startsWith("invalid:"));
});

watch(
  () => localForm.value.faultyDeviceDetailList,
  () => {
    const count = localForm.value.faultyDeviceDetailList?.length || 0;
    faultySelectionLabel.value = count ? `已选择${count}条` : "";
  },
  { deep: true, immediate: true }
);

function buildLocalForm(form) {
  const detailList = Array.isArray(form?.faultyDeviceDetailList) ? form.faultyDeviceDetailList : [];
  const normalizedDetails = detailList.map((detail, index) => normalizeFaultyDetail(detail, index));
  const normalizedFreight = normalizeNumberOrNull(form?.freight);
  return {
    ...form,
    freight: normalizedFreight,
    faultyDeviceDetailList: normalizedDetails
  };
}

function normalizeNumberOrNull(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

function normalizeFaultyDetail(detail = {}, index = 0) {
  const itemInfo = detail.item || {};
  const skuInfo = detail.itemSku || {};
  const itemId = detail.itemId ?? itemInfo.id ?? null;
  const itemCode = detail.itemCode ?? itemInfo.itemCode ?? "";
  const itemName = detail.itemName ?? itemInfo.itemName ?? "";
  const itemCategory = detail.itemCategory ?? itemInfo.itemCategory ?? null;
  const itemCategoryName = detail.itemCategoryName ?? itemInfo.itemCategoryName ?? "";
  const itemBrand = detail.itemBrand ?? itemInfo.itemBrand ?? null;
  const itemBrandName =
    detail.itemBrandName ??
    wmsStore.itemBrandMap.get(itemBrand)?.brandName ??
    "";
  const skuId = detail.skuId ?? skuInfo.id ?? null;
  const skuName = detail.skuName ?? skuInfo.skuName ?? detail.itemName ?? "";
  const skuCode = detail.skuCode ?? skuInfo.skuCode ?? "";
  const barcode = detail.barcode ?? skuInfo.barcode ?? "";

  const detailKey = buildFaultyDetailKey({
    skuId,
    skuCode,
    barcode
  });

  return {
    itemId,
    itemCode,
    itemName,
    itemCategory,
    itemCategoryName,
    itemBrand,
    itemBrandName,
    skuId,
    skuName,
    skuCode,
    barcode,
    _detailKey: detailKey || `invalid:${index}`
  };
}

function buildFaultyDetailKey(detail = {}) {
  const skuId = detail?.skuId;
  if (skuId !== null && skuId !== undefined && String(skuId).trim() !== "") {
    return `skuId:${String(skuId).trim()}`;
  }
  return "";
}

function handleSelectFaultyItems(items) {
  const selectedItems = Array.isArray(items) ? items : [];
  debugLog("handleSelectFaultyItems:incoming", {
    incomingCount: selectedItems.length,
    incomingKeys: selectedItems.map((it) => buildFaultyDetailKey(it)).filter(Boolean)
  });
  const existingMap = new Map(
    (localForm.value.faultyDeviceDetailList || [])
      .filter((detail) => String(detail._detailKey || "").trim() !== "")
      .map((detail) => [String(detail._detailKey), detail])
  );

  const nextDetails = [];
  selectedItems.forEach((item, index) => {
    const normalized = normalizeFaultyDetail(item, index);
    if (!buildFaultyDetailKey(normalized)) {
      return;
    }
    const keep = existingMap.get(String(normalized._detailKey));
    nextDetails.push(keep ? { ...keep, ...normalized } : normalized);
  });

  // Use dialog selection as source of truth.
  localForm.value.faultyDeviceDetailList = nextDetails;
  debugLog("handleSelectFaultyItems:applied", {
    nextCount: nextDetails.length,
    nextKeys: nextDetails.map((it) => it._detailKey)
  });
}

function handleClearFaultyItems() {
  debugLog("handleClearFaultyItems", { beforeCount: localForm.value.faultyDeviceDetailList?.length || 0 });
  localForm.value.faultyDeviceDetailList = [];
}

function handleDeleteFaultyDetail(index) {
  const removing = localForm.value.faultyDeviceDetailList?.[index];
  debugLog("handleDeleteFaultyDetail", {
    index,
    removingKey: removing?._detailKey || ""
  });
  localForm.value.faultyDeviceDetailList.splice(index, 1);
}

function handleSaveDraft() {
  emit("save-draft", {
    formRef: noticeRef.value,
    formData: localForm.value
  });
}

function handleSubmitProcess() {
  emit("submit-process", {
    formRef: noticeRef.value,
    formData: localForm.value
  });
}

defineExpose({
  noticeRef
});
</script>

<style scoped lang="scss">
.repair-notice-dialog {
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

  :deep(.el-input-number .el-input__wrapper) {
    width: 100%;
  }
}

.repair-notice-form {
  padding-right: 4px;
}

.repair-notice-layout {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-section {
  padding: 16px 18px 2px;
  background: #fafafa;
  border: 1px solid #ebeef5;
  border-radius: 8px;
}

.form-section--last {
  margin-bottom: 0;
}

.section-title {
  margin-bottom: 16px;
  padding-left: 10px;
  border-left: 3px solid var(--el-color-primary);
  font-size: 14px;
  font-weight: 600;
  color: var(--el-text-color-primary);
  line-height: 1;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
