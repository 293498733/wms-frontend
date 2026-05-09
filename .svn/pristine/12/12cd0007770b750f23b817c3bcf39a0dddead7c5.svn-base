<template>
  <el-drawer
    :model-value="modelValue"
    title="选择物品"
    direction="btt"
    size="85%"
    destroy-on-close
    class="sku-select-drawer"
    @close="handleClose"
  >
    <div class="sku-select-drawer__body">
      <div class="sku-select-drawer__tip">
        当前扫码值：
        <span class="sku-select-drawer__code">{{ scanCode || "-" }}</span>
      </div>

      <div v-if="!list.length" class="sku-select-drawer__empty">
        暂无可选物品
      </div>

      <div v-else class="sku-select-drawer__list">
        <div
          v-for="(row, index) in list"
          :key="buildRowKey(row, index)"
          class="sku-select-drawer__card"
          :class="{ 'sku-select-drawer__card--active': selectedIndex === index }"
          @click="selectedIndex = index"
        >
          <div class="sku-select-drawer__card-head">
            <div class="sku-select-drawer__card-title">
              {{ row.skuName || "-" }}
            </div>
            <el-tag v-if="selectedIndex === index" type="primary" size="small">
              已选中
            </el-tag>
          </div>

          <div class="sku-select-drawer__rows">

            <div v-if="getItemName(row)" class="sku-select-drawer__row">
              <span class="sku-select-drawer__row-label">规格型号</span>
              <span class="sku-select-drawer__row-value">{{ getItemName(row) }}</span>
            </div>

            <div v-if="getItemCode(row)" class="sku-select-drawer__row">
              <span class="sku-select-drawer__row-label">规格型号编码</span>
              <span class="sku-select-drawer__row-value">{{ getItemCode(row) }}</span>
            </div>

            <div v-if="row.skuCode" class="sku-select-drawer__row">
              <span class="sku-select-drawer__row-label">物品编码</span>
              <span class="sku-select-drawer__row-value">{{ row.skuCode }}</span>
            </div>

            <div v-if="row.barcode" class="sku-select-drawer__row">
              <span class="sku-select-drawer__row-label">条码</span>
              <span class="sku-select-drawer__row-value">{{ row.barcode }}</span>
            </div>

            <div v-if="getItemCategoryName(row)" class="sku-select-drawer__row">
              <span class="sku-select-drawer__row-label">物品分类</span>
              <span class="sku-select-drawer__row-value">{{ getItemCategoryName(row) }}</span>
            </div>

            <div v-if="!getItemName(row) && getItemId(row)" class="sku-select-drawer__row">
              <span class="sku-select-drawer__row-label">规格型号ID</span>
              <span class="sku-select-drawer__row-value">{{ getItemId(row) }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="sku-select-drawer__footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :disabled="selectedIndex === -1" @click="handleConfirm">
          确认选择
        </el-button>
      </div>
    </div>
  </el-drawer>
</template>

<script setup name="SkuSelectDrawer">
import { ref, watch } from "vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  scanCode: {
    type: String,
    default: ""
  },
  list: {
    type: Array,
    default: () => []
  }
});

const emit = defineEmits(["update:modelValue", "confirm"]);

const selectedIndex = ref(-1);

watch(
  () => props.modelValue,
  val => {
    if (val) {
      selectedIndex.value = -1;
    }
  }
);

watch(
  () => props.list,
  () => {
    selectedIndex.value = -1;
  },
  {
    deep: true
  }
);

function getItem(row) {
  return row?.item || {};
}

function getItemId(row) {
  return row?.itemId || getItem(row)?.id || "";
}

function getItemName(row) {
  return getItem(row)?.itemName || row?.itemName || "";
}

function getItemCode(row) {
  return getItem(row)?.itemCode || row?.itemCode || "";
}

function getItemCategoryName(row) {
  const item = getItem(row);
  return (
    item?.itemCategoryName ||
    item?.itemCategoryLabel ||
    item?.itemCategoryInfo?.categoryName ||
    item?.itemCategoryInfo?.itemCategoryName ||
    item?.itemCategoryInfo?.label ||
    item?.itemCategoryInfo?.name ||
    row?.itemCategoryName ||
    row?.itemCategoryLabel ||
    ""
  );
}

function buildRowKey(row, index) {
  return `${row?.id || "no-id"}_${row?.barcode || "no-barcode"}_${index}`;
}

function handleClose() {
  emit("update:modelValue", false);
}

function handleConfirm() {
  if (selectedIndex.value === -1) {
    ElMessage.warning("请选择一个物品");
    return;
  }

  const row = props.list[selectedIndex.value];
  if (!row) {
    ElMessage.error("物品数据不存在");
    return;
  }

  emit("confirm", row);
}
</script>

<style scoped lang="scss" src="./sku-select-drawer.scss"></style>
