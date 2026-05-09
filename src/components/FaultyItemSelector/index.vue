<template>
  <div class="faulty-item-selector">
    <div class="faulty-item-selector__input">
      <el-input
        :model-value="modelValue"
        :placeholder="placeholder"
        clearable
        readonly
        @clear="handleClear"
      >
        <template #append>
          <el-button @click="openDialog">{{ multiple ? "选择明细" : "选择" }}</el-button>
        </template>
      </el-input>
    </div>

    <el-dialog
      v-model="dialogVisible"
      title="选择故障件设备明细"
      width="1200px"
      append-to-body
      destroy-on-close
      class="faulty-item-selector__dialog"
    >
      <div class="faulty-item-selector__toolbar">
        <el-form :inline="true" :model="queryParams">
          <el-form-item label="物品类型">
            <el-tree-select
              v-model="selectedCategoryId"
              :data="categoryOptions"
              :props="{ value: 'id', label: 'label', children: 'children' }"
              value-key="id"
              placeholder="请选择分类(可选)"
              check-strictly
              filterable
              clearable
              style="width: 220px"
              @change="handleItemQuery"
            />
          </el-form-item>

          <el-form-item label="关键字">
            <el-input
              v-model="queryParams.keyword"
              placeholder="请输入规格型号名称/编码"
              clearable
              style="width: 240px"
              @keyup.enter="handleItemQuery"
            />
          </el-form-item>
          <el-form-item label="物品关键字">
            <el-input
              v-model="queryParams.skuKeyword"
              placeholder="请输入物品名称/编号/条码"
              clearable
              style="width: 240px"
              @keyup.enter="handleSkuQuery"
            />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" @click="handleItemQuery">查询型号</el-button>
            <el-button type="primary" plain @click="handleSkuQuery" :disabled="!activeItemId">查询物品</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <el-row :gutter="12">
        <el-col :span="11">
          <div class="faulty-item-selector__panel-title">第一步：选择规格型号</div>
          <el-table
            v-loading="itemLoading"
            ref="itemTableRef"
            :key="itemTableRenderKey"
            :data="itemTableData"
            border
            height="420px"
            row-key="__itemRowKey"
            highlight-current-row
            @current-change="handleItemCurrentChange"
            @row-dblclick="handleItemRowDbClick"
          >
            <el-table-column type="index" label="#" width="60" align="center" />
            <el-table-column prop="itemName" label="规格型号名称" min-width="160" show-overflow-tooltip />
            <el-table-column prop="itemCode" label="规格型号编码" min-width="140" show-overflow-tooltip />
            <el-table-column prop="itemCategoryName" label="物品类型" min-width="120" show-overflow-tooltip />
            <el-table-column label="品牌" min-width="120" show-overflow-tooltip>
              <template #default="{ row }">
                {{ wmsStore.itemBrandMap.get(row.itemBrand)?.brandName || "" }}
              </template>
            </el-table-column>
          </el-table>
        </el-col>
        <el-col :span="13">
          <div class="faulty-item-selector__panel-title">
            第二步：选择该型号下物品
            <span v-if="activeItemName" class="faulty-item-selector__active-item">（当前型号：{{ activeItemName }}）</span>
            <el-tag class="faulty-item-selector__selected-tag" type="info" size="small">
              已选 {{ selectedCount }} 条
            </el-tag>
          </div>
          <el-table
            v-loading="skuLoading"
            ref="skuTableRef"
            :key="skuTableRenderKey"
            :data="skuTableData"
            border
            height="380px"
            row-key="__skuRowKey"
            @selection-change="handleSkuSelectionChange"
            @current-change="handleCurrentChange"
            @row-dblclick="handleRowDbClick"
          >
            <el-table-column v-if="multiple" type="selection" width="50" align="center" />
            <el-table-column v-else type="index" label="#" width="60" align="center" />
            <el-table-column prop="skuName" label="物品名称" min-width="160" show-overflow-tooltip />
            <el-table-column prop="skuCode" label="物品编号" min-width="140" show-overflow-tooltip />
            <el-table-column prop="barcode" label="条码" min-width="140" show-overflow-tooltip />
            <el-table-column prop="itemName" label="规格型号" min-width="140" show-overflow-tooltip />
            <el-table-column prop="itemCode" label="型号编码" min-width="120" show-overflow-tooltip />
          </el-table>
          <div class="faulty-item-selector__pagination" v-show="skuTotal > 0">
            <pagination
              :total="skuTotal"
              v-model:page="skuPage.pageNum"
              v-model:limit="skuPage.pageSize"
              @pagination="handleSkuPageChange"
            />
          </div>
        </el-col>
      </el-row>

      <template #footer>
        <div class="faulty-item-selector__footer">
          <span class="faulty-item-selector__footer-tip">已选择 {{ selectedCount }} 条物品</span>
          <el-button @click="handleCancel">取消</el-button>
          <el-button type="primary" :disabled="confirmDisabled" @click="handleConfirm">
            确认选择
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { listItem } from "@/api/wms/item";
import { pageItemSkuByItemIdForRepairNotice } from "@/api/wms/itemSku";
import { useWmsStore } from "@/store/modules/wms";

const wmsStore = useWmsStore();

const props = defineProps({
  modelValue: {
    type: String,
    default: ""
  },
  categoryOptions: {
    type: Array,
    default: () => []
  },
  placeholder: {
    type: String,
    default: "请选择故障件型号"
  },
  multiple: {
    type: Boolean,
    default: false
  },
  selectedKeys: {
    type: Array,
    default: () => []
  },
  selectedRows: {
    type: Array,
    default: () => []
  },
  currentNoticeId: {
    type: [Number, String],
    default: null
  }
});

const emit = defineEmits([
  "update:modelValue",
  "select",
  "select-multiple",
  "clear"
]);

const dialogVisible = ref(false);
const itemLoading = ref(false);
const skuLoading = ref(false);
const itemTableRef = ref();
const skuTableRef = ref();
const itemTableRenderKey = ref(0);
const skuTableRenderKey = ref(0);
const itemTableData = ref([]);
const skuTableData = ref([]);
const currentRow = ref(null);
const committedSelectedMap = ref(new Map()); // 父页面已确认状态
const selectedMap = ref(new Map()); // 弹窗内草稿状态
const suppressSelectionSync = ref(false);

const activeItemId = ref(null);
const activeItem = ref(null);
const selectedCategoryId = ref(null);
const skuTotal = ref(0);
const hasShownInvalidKeyWarn = ref(false);
const skuPage = ref({
  pageNum: 1,
  pageSize: 10
});

const queryParams = ref({
  keyword: "",
  skuKeyword: ""
});
const DEBUG_SELECTOR =
  import.meta.env.DEV &&
  (typeof window !== "undefined" ? window.localStorage.getItem("debugFaultySelector") === "1" : false);
const debugSessionId = ref(0);

const normalizedCategoryId = computed(() => {
  return selectedCategoryId.value === "" || selectedCategoryId.value === undefined ? null : selectedCategoryId.value;
});

const confirmDisabled = computed(() => {
  return props.multiple ? selectedMap.value.size === 0 : !currentRow.value;
});

const activeItemName = computed(() => activeItem.value?.itemName || "");
const selectedCount = computed(() => (props.multiple ? selectedMap.value.size : (currentRow.value ? 1 : 0)));

function getSkuKeyBySkuId(skuId) {
  if (skuId === null || skuId === undefined || String(skuId).trim() === "") {
    return "";
  }
  return `skuId:${String(skuId).trim()}`;
}

function snapshotMapKeys(mapLike) {
  return Array.from((mapLike || new Map()).keys());
}

function debugLog(event, payload = {}) {
  if (!DEBUG_SELECTOR) return;
  const line = JSON.stringify({
    scope: "FaultyItemSelector",
    sessionId: debugSessionId.value,
    event,
    ...payload
  });
  console.log(line);
}

function getRowKey(row) {
  return getSkuKeyBySkuId(row?.skuId ?? null);
}

function normalizeIncomingRow(row = {}) {
  const skuId = row?.skuId ?? row?.id ?? row?.itemSku?.id ?? null;
  const key = getSkuKeyBySkuId(skuId);
  if (!key) {
    return null;
  }
  return {
    ...row,
    skuId
  };
}

function buildMapFromProps() {
  const map = new Map();

  (props.selectedRows || []).forEach((row) => {
    const normalized = normalizeIncomingRow(row);
    if (!normalized) return;
    map.set(getRowKey(normalized), normalized);
  });

  // 回退到 selectedKeys（兼容历史父组件参数）
  (props.selectedKeys || []).forEach((rawKey) => {
    const key = String(rawKey || "").trim();
    if (!key.startsWith("skuId:") || map.has(key)) return;
    const skuId = key.replace("skuId:", "");
    if (!skuId) return;
    map.set(key, { skuId });
  });

  return map;
}

function cloneSelectionMap(sourceMap) {
  const cloned = new Map();
  sourceMap.forEach((value, key) => {
    cloned.set(key, value ? { ...value } : value);
  });
  return cloned;
}

function initDraftFromCommitted() {
  selectedMap.value = cloneSelectionMap(committedSelectedMap.value);
}

function buildItemQueryParams() {
  const params = {};

  if (normalizedCategoryId.value !== null && normalizedCategoryId.value !== undefined) {
    params.itemCategory = normalizedCategoryId.value;
  }

  const keyword = String(queryParams.value.keyword || "").trim();
  if (keyword) {
    params.itemName = keyword;
  }

  return params;
}

async function fetchItemList() {
  itemLoading.value = true;
  try {
    const res = await listItem(buildItemQueryParams());
    const rows = Array.isArray(res?.rows)
      ? res.rows
      : Array.isArray(res?.data)
        ? res.data
        : [];

    itemTableData.value = rows.map((row, index) => ({
      ...row,
      __itemRowKey: String(row.id ?? row.itemId ?? row.itemCode ?? index),
      itemCategoryName:
        row.itemCategoryName ||
        row.itemCategoryLabel ||
        row.itemCategoryInfo?.categoryName ||
        row.itemCategoryInfo?.itemCategoryName ||
        row.itemCategoryInfo?.label ||
        row.itemCategoryInfo?.name ||
        "",
      brandName:
        row.brandName ||
        row.itemBrandName ||
        row.itemBrandInfo?.brandName ||
        row.itemBrandInfo?.name ||
        ""
    }));

    if (itemTableData.value.length) {
      const keep = itemTableData.value.find((it) => String(it.id) === String(activeItemId.value));
      const first = keep || itemTableData.value[0];
      if (first) {
        await nextTick();
        itemTableRef.value?.setCurrentRow(first);
        await handleItemCurrentChange(first);
      }
    } else {
      activeItemId.value = null;
      activeItem.value = null;
      skuTableData.value = [];
      skuTotal.value = 0;
      currentRow.value = null;
    }
  } catch (error) {
    console.error("查询规格型号失败", error);
    ElMessage.error("查询规格型号失败");
  } finally {
    itemLoading.value = false;
  }
}

async function fetchSkuList() {
  if (!activeItemId.value) {
    skuTableData.value = [];
    skuTotal.value = 0;
    return;
  }
  skuLoading.value = true;
  try {
    const params = {
      itemId: activeItemId.value,
      pageNum: skuPage.value.pageNum,
      pageSize: skuPage.value.pageSize
    };
    const skuKeyword = String(queryParams.value.skuKeyword || "").trim();
    if (skuKeyword) {
      params.skuName = skuKeyword;
    }
    if (props.currentNoticeId !== null && props.currentNoticeId !== undefined && String(props.currentNoticeId).trim() !== "") {
      params.currentNoticeId = props.currentNoticeId;
    }
    const res = await pageItemSkuByItemIdForRepairNotice(params);
    const rows = Array.isArray(res?.rows) ? res.rows : [];
    skuTotal.value = Number(res?.total || 0);
    skuTableData.value = rows.map((row, index) => {
      const skuId = row.id ?? row.skuId ?? null;
      const key = getSkuKeyBySkuId(skuId);
      return {
        ...row,
        itemId: activeItem.value?.id ?? row.itemId ?? null,
        itemName: activeItem.value?.itemName ?? row.itemName ?? "",
        itemCode: activeItem.value?.itemCode ?? row.itemCode ?? "",
        itemCategory: activeItem.value?.itemCategory ?? row.itemCategory ?? null,
        itemCategoryName: activeItem.value?.itemCategoryName ?? row.itemCategoryName ?? "",
        itemBrand: activeItem.value?.itemBrand ?? row.itemBrand ?? null,
        itemBrandName: activeItem.value?.brandName ?? row.itemBrandName ?? "",
        skuId,
        __skuRowKey: key || `tmp:${activeItemId.value}:${index}`
      };
    });
    debugLog("fetchSkuList:done", {
      activeItemId: activeItemId.value,
      pageNum: skuPage.value.pageNum,
      tableCount: skuTableData.value.length,
      tableKeys: skuTableData.value.map((row) => getRowKey(row)).filter((key) => key),
      draftKeys: snapshotMapKeys(selectedMap.value)
    });

    currentRow.value = null;
    await nextTick();
    await restoreCurrentPageSelection();
  } catch (error) {
    console.error("查询物品失败", error);
    ElMessage.error("查询物品失败");
  } finally {
    skuLoading.value = false;
  }
}

async function restoreCurrentPageSelection() {
  if (!props.multiple || !skuTableRef.value) return;
  suppressSelectionSync.value = true;
  try {
    skuTableRef.value.clearSelection?.();
    skuTableData.value.forEach((row) => {
      const key = getRowKey(row);
      if (key && selectedMap.value.has(key)) {
        skuTableRef.value.toggleRowSelection(row, true);
      }
    });
    // 延长一个事件循环，避免 clearSelection 迟到事件进入业务处理
    await nextTick();
    await new Promise((resolve) => setTimeout(resolve, 0));
  } finally {
    suppressSelectionSync.value = false;
  }
}

function openDialog() {
  debugSessionId.value += 1;
  hasShownInvalidKeyWarn.value = false;
  committedSelectedMap.value = buildMapFromProps();
  initDraftFromCommitted();
  debugLog("openDialog", {
    committedKeys: snapshotMapKeys(committedSelectedMap.value),
    draftKeys: snapshotMapKeys(selectedMap.value)
  });
  dialogVisible.value = true;
  fetchItemList();
}

function handleItemQuery() {
  fetchItemList();
}

function handleSkuQuery() {
  skuPage.value.pageNum = 1;
  fetchSkuList();
}

function handleReset() {
  selectedCategoryId.value = null;
  queryParams.value.keyword = "";
  queryParams.value.skuKeyword = "";
  skuPage.value.pageNum = 1;
  fetchItemList();
}

async function handleItemCurrentChange(row) {
  if (!row) return;
  activeItemId.value = row.id;
  activeItem.value = row;
  skuPage.value.pageNum = 1;
  await fetchSkuList();
}

async function handleItemRowDbClick(row) {
  await handleItemCurrentChange(row);
}

function handleCurrentChange(row) {
  if (props.multiple) return;
  currentRow.value = row || null;
}

function handleRowDbClick(row) {
  if (props.multiple) return;
  currentRow.value = row || null;
  handleConfirm();
}

function handleSkuSelectionChange(rows) {
  if (!props.multiple) return;
  if (suppressSelectionSync.value) return;
  const selectedFromCurrent = Array.isArray(rows) ? rows : [];
  const nextMap = new Map(selectedMap.value);
  // 先删除当前页的全部 key，再把当前页勾选项放回去
  skuTableData.value.forEach((row) => {
    const key = getRowKey(row);
    if (key) {
      nextMap.delete(key);
    }
  });

  selectedFromCurrent.forEach((row) => {
    const key = getRowKey(row);
    if (!key) {
      if (!hasShownInvalidKeyWarn.value) {
        hasShownInvalidKeyWarn.value = true;
        ElMessage.warning("存在缺少 skuId 的物品，无法加入选择");
      }
      skuTableRef.value?.toggleRowSelection(row, false);
      return;
    }
    nextMap.set(key, row);
  });

  selectedMap.value = nextMap;
  debugLog("selectionChange:applied", {
    activeItemId: activeItemId.value,
    incomingKeys: selectedFromCurrent.map((row) => getRowKey(row)).filter((key) => key),
    draftKeys: snapshotMapKeys(selectedMap.value)
  });
}

function handleConfirm() {
  if (props.multiple) {
    const selectedRows = [...selectedMap.value.values()];
    if (!selectedRows.length) {
      ElMessage.warning("请至少选择一条设备明细");
      return;
    }
    emit("update:modelValue", `已选择${selectedRows.length}条`);
    emit("select-multiple", selectedRows);
    // 提交时将 draft 升级为 committed
    committedSelectedMap.value = cloneSelectionMap(selectedMap.value);
    debugLog("confirm", {
      selectedCount: selectedRows.length,
      committedKeys: snapshotMapKeys(committedSelectedMap.value)
    });
    dialogVisible.value = false;
    return;
  }

  if (!currentRow.value) {
    ElMessage.warning("请选择一个物品");
    return;
  }
  emit("update:modelValue", currentRow.value.skuName || currentRow.value.itemName || "");
  emit("select", currentRow.value);
  dialogVisible.value = false;
}

function handleCancel() {
  // 关闭时丢弃草稿，恢复到 committed
  initDraftFromCommitted();
  dialogVisible.value = false;
}

watch(
  () => dialogVisible.value,
  (visible) => {
    if (!visible) {
      itemTableRef.value?.setCurrentRow?.(null);
      skuTableRef.value?.clearSelection?.();
      itemTableRenderKey.value += 1;
      skuTableRenderKey.value += 1;
      itemTableData.value = [];
      skuTableData.value = [];
      activeItemId.value = null;
      activeItem.value = null;
      currentRow.value = null;
      skuTotal.value = 0;
      skuPage.value.pageNum = 1;
      suppressSelectionSync.value = false;
    }
  }
);

function handleClear() {
  selectedMap.value = new Map();
  currentRow.value = null;
  emit("update:modelValue", "");
  emit("clear");
}

function handleSkuPageChange() {
  fetchSkuList();
}

watch(
  () => props.selectedRows,
  () => {
    if (!props.multiple) return;
    // 仅在弹窗关闭状态同步父页面已确认值，避免覆盖用户正在编辑的草稿
    if (dialogVisible.value) {
      return;
    }
    committedSelectedMap.value = buildMapFromProps();
    initDraftFromCommitted();
  },
  { deep: true }
);
</script>

<style scoped lang="scss">
.faulty-item-selector {
  width: 100%;
}

.faulty-item-selector__input {
  width: 100%;
}

.faulty-item-selector__toolbar {
  margin-bottom: 12px;
}

.faulty-item-selector__panel-title {
  margin-bottom: 8px;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.faulty-item-selector__active-item {
  color: var(--el-text-color-regular);
  font-weight: 400;
}

.faulty-item-selector__selected-tag {
  margin-left: auto;
}

.faulty-item-selector__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
}

.faulty-item-selector__footer-tip {
  margin-right: auto;
  color: var(--el-text-color-secondary);
  font-size: 12px;
}

.faulty-item-selector__pagination {
  margin-top: 8px;
}
</style>
