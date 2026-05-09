<template>
  <el-dialog
    title="核对明细"
    v-model="localOpen"
    width="900px"
    append-to-body
    destroy-on-close
  >
    <div v-if="checkDetail" class="check-detail-wrapper">
      <el-descriptions :column="2" border size="small" class="mb16">
        <el-descriptions-item label="返修通知单号">{{ checkDetail.noticeNo }}</el-descriptions-item>
        <el-descriptions-item label="状态">处理中</el-descriptions-item>
      </el-descriptions>

      <el-form ref="checkFormRef" :model="checkForm" label-width="80px">
        <el-form-item label="入库仓库" prop="warehouseId" :rules="[{ required: true, message: '请选择入库仓库', trigger: 'change' }]">
          <el-select v-model="checkForm.warehouseId" placeholder="请选择入库仓库" filterable style="width: 300px">
            <el-option
              v-for="item in warehouseList"
              :key="item.id"
              :label="item.warehouseName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      </el-form>

      <el-table :data="checkDetail.details" border size="small">
        <el-table-column label="序号" type="index" width="60" align="center"/>
        <el-table-column prop="itemName" label="物品名称" min-width="120"/>
        <el-table-column prop="skuName" label="规格型号" min-width="140"/>
        <el-table-column prop="barcode" label="条码" min-width="120"/>
        <el-table-column prop="expectedQuantity" label="预期数量" width="90" align="center"/>
        <el-table-column label="实际数量" width="130" align="center">
          <template #default="{ row, $index }">
            <el-input-number
              v-model="row.actualQuantity"
              :min="0"
              :controls="false"
              size="small"
              style="width: 90px"
              @change="onQuantityChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="匹配" width="80" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.matched" type="success" size="small">一致</el-tag>
            <el-tag v-else type="danger" size="small">不一致</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <template #footer>
      <el-button @click="handleCancel">取消</el-button>
      <el-button
        type="danger"
        :loading="rejectLoading"
        :disabled="confirmLoading"
        @click="handleReject"
      >
        核对有误-退回
      </el-button>
      <el-button
        type="primary"
        :loading="confirmLoading"
        :disabled="rejectLoading"
        @click="handleConfirm"
      >
        核对无误-入库
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { ElMessageBox } from "element-plus";
import { useWmsStore } from "@/store/modules/wms";

const warehouseList = computed(() => useWmsStore().warehouseList);

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  checkDetail: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(["update:open", "confirm", "reject"]);

const checkFormRef = ref(null);
const confirmLoading = ref(false);
const rejectLoading = ref(false);

const checkForm = ref({
  warehouseId: null
});

const localOpen = computed({
  get: () => props.open,
  set: (val) => emit("update:open", val)
});

watch(() => props.open, (val) => {
  if (val) {
    checkForm.value.warehouseId = null;
  }
});

function onQuantityChange(row) {
  row.matched = row.actualQuantity === row.expectedQuantity;
}

function handleCancel() {
  localOpen.value = false;
}

function handleConfirm() {
  if (!checkFormRef.value) return;
  checkFormRef.value.validate((valid) => {
    if (!valid) return;

    const details = (props.checkDetail?.details || []).map((item) => ({
      skuId: item.skuId,
      quantity: item.actualQuantity || 1
    }));

    if (details.length === 0) {
      return;
    }

    // 检查是否有不匹配的项
    const hasMismatch = (props.checkDetail?.details || []).some(
      (item) => item.actualQuantity !== item.expectedQuantity
    );

    if (hasMismatch) {
      ElMessageBox.confirm("存在数量不一致的物品，确认仍要入库吗？", "提示", {
        confirmButtonText: "确认入库",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        doConfirm(details);
      }).catch(() => {});
      return;
    }

    doConfirm(details);
  });
}

function doConfirm(details) {
  confirmLoading.value = true;
  emit("confirm", {
    warehouseId: checkForm.value.warehouseId,
    details
  }, () => {
    confirmLoading.value = false;
  });
}

function handleReject() {
  ElMessageBox.prompt("请输入退回原因", "核对退回", {
    confirmButtonText: "确认退回",
    cancelButtonText: "取消",
    inputType: "textarea",
    inputValidator: (value) => {
      if (!value || !value.trim()) {
        return "退回原因不能为空";
      }
      return true;
    }
  }).then(({ value }) => {
    rejectLoading.value = true;
    emit("reject", value.trim(), () => {
      rejectLoading.value = false;
    });
  }).catch(() => {});
}
</script>

<style scoped>
.check-detail-wrapper {
  padding: 0 4px;
}
.mb16 {
  margin-bottom: 16px;
}
</style>
