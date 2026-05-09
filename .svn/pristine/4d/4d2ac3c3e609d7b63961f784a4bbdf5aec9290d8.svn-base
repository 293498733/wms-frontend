<template>
  <div class="mobile-item-sku-list">
    <div
      v-for="(item, index) in localList"
      :key="index"
      class="mobile-item-sku-list__card"
    >
      <div class="mobile-item-sku-list__card-head">
        <div class="mobile-item-sku-list__card-title">
          物品 {{ index + 1 }}
        </div>
        <el-button text type="danger" @click="handleDelete(index)">
          删除
        </el-button>
      </div>

      <div class="mobile-item-sku-list__form-grid">
        <div class="mobile-item-sku-list__form-item">
          <div class="mobile-item-sku-list__label">物品名称</div>
          <el-input v-model="item.skuName" placeholder="请输入物品名称" clearable />
        </div>

        <div class="mobile-item-sku-list__form-item">
          <div class="mobile-item-sku-list__label">条码</div>
          <el-input v-model="item.barcode" placeholder="请输入条码" clearable @input="syncSkuCode(item)" />
        </div>

        <div class="mobile-item-sku-list__form-item">
          <div class="mobile-item-sku-list__label">编号</div>
          <el-input v-model="item.skuCode" placeholder="自动与条码一致" disabled />
        </div>

        <div class="mobile-item-sku-list__form-item">
          <div class="mobile-item-sku-list__label">维修状态</div>
          <el-select v-model="item.repairStatus" style="width: 100%">
            <el-option
              v-for="status in repairStatusOptions"
              :key="status.value"
              :label="status.label"
              :value="status.value"
            />
          </el-select>
        </div>
      </div>

      <div class="mobile-item-sku-list__block">
        <div class="mobile-item-sku-list__block-title">长宽高（cm）</div>
        <div class="mobile-item-sku-list__number-grid">
          <div class="mobile-item-sku-list__number-item">
            <div class="mobile-item-sku-list__label">长</div>
            <el-input-number v-model="item.length" :min="0" :precision="1" :controls="false" style="width: 100%" />
          </div>
          <div class="mobile-item-sku-list__number-item">
            <div class="mobile-item-sku-list__label">宽</div>
            <el-input-number v-model="item.width" :min="0" :precision="1" :controls="false" style="width: 100%" />
          </div>
          <div class="mobile-item-sku-list__number-item">
            <div class="mobile-item-sku-list__label">高</div>
            <el-input-number v-model="item.height" :min="0" :precision="1" :controls="false" style="width: 100%" />
          </div>
        </div>
      </div>

      <div class="mobile-item-sku-list__block">
        <div class="mobile-item-sku-list__block-title">净重 / 毛重（kg）</div>
        <div class="mobile-item-sku-list__number-grid">
          <div class="mobile-item-sku-list__number-item">
            <div class="mobile-item-sku-list__label">净重</div>
            <el-input-number v-model="item.netWeight" :min="0" :precision="3" :controls="false" style="width: 100%" />
          </div>
          <div class="mobile-item-sku-list__number-item">
            <div class="mobile-item-sku-list__label">毛重</div>
            <el-input-number v-model="item.grossWeight" :min="0" :precision="3" :controls="false" style="width: 100%" />
          </div>
        </div>
      </div>

      <div class="mobile-item-sku-list__block">
        <div class="mobile-item-sku-list__block-title">维修信息</div>
        <div class="mobile-item-sku-list__form-grid">
          <div class="mobile-item-sku-list__form-item">
            <div class="mobile-item-sku-list__label">故障类型</div>
            <el-input v-model="item.faultType" placeholder="请输入故障类型" clearable />
          </div>
          <div class="mobile-item-sku-list__form-item">
            <div class="mobile-item-sku-list__label">维修单位</div>
            <el-input v-model="item.repairVendor" placeholder="请输入维修单位" clearable />
          </div>
          <div class="mobile-item-sku-list__form-item">
            <div class="mobile-item-sku-list__label">送修时间</div>
            <el-date-picker
              v-model="item.sendRepairTime"
              type="datetime"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
            />
          </div>
          <div class="mobile-item-sku-list__form-item">
            <div class="mobile-item-sku-list__label">维修完成时间</div>
            <el-date-picker
              v-model="item.repairFinishTime"
              type="datetime"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
            />
          </div>
          <div class="mobile-item-sku-list__form-item">
            <div class="mobile-item-sku-list__label">回寄时间</div>
            <el-date-picker
              v-model="item.returnTime"
              type="datetime"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%"
            />
          </div>
        </div>

        <div class="mobile-item-sku-list__block" style="padding:0;border:none;">
          <div class="mobile-item-sku-list__form-item">
            <div class="mobile-item-sku-list__label">故障描述</div>
            <el-input v-model="item.faultDesc" type="textarea" :rows="3" placeholder="请输入故障描述" />
          </div>
          <div class="mobile-item-sku-list__form-item">
            <div class="mobile-item-sku-list__label">维修备注</div>
            <el-input v-model="item.repairRemark" type="textarea" :rows="3" placeholder="请输入维修备注" />
          </div>
        </div>
      </div>
    </div>

    <div class="mobile-item-sku-list__footer">
      <el-button type="primary" plain @click="handleAdd">
        添加物品
      </el-button>
    </div>
  </div>
</template>

<script setup name="MobileItemSkuList">
import { computed, getCurrentInstance } from "vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => []
  },
  scanCode: {
    type: String,
    default: ""
  }
});

const emit = defineEmits(["update:modelValue"]);
const { proxy } = getCurrentInstance();
const { repair_status } = proxy.useDict("repair_status");

const localList = computed({
  get: () => props.modelValue,
  set: value => emit("update:modelValue", value)
});

const repairStatusOptions = computed(() => {
  return (repair_status.value || []).map(item => ({
    ...item,
    value: Number(item.value)
  }));
});

function createSku() {
  return {
    id: "",
    itemId: "",
    skuName: "",
    barcode: "",
    skuCode: "",
    length: null,
    width: null,
    height: null,
    grossWeight: null,
    netWeight: null,
    repairStatus: 0,
    faultType: "",
    faultDesc: "",
    repairVendor: "",
    sendRepairTime: "",
    repairFinishTime: "",
    returnTime: "",
    repairRemark: ""
  };
}

function syncSkuCode(item) {
  if (!item) return;
  item.skuCode = item.barcode || "";
}

function handleAdd() {
  const row = createSku();
  if (!localList.value.length && props.scanCode) {
    row.barcode = props.scanCode;
    row.skuCode = props.scanCode;
  }
  localList.value = [...localList.value, row];
}

function handleDelete(index) {
  if (localList.value.length === 1) {
    ElMessage.warning("至少保留一个物品");
    return;
  }

  const nextList = [...localList.value];
  nextList.splice(index, 1);
  localList.value = nextList;
}
</script>

<style scoped lang="scss" src="./mobile-item-sku-list.scss"></style>
