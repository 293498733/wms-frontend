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
      width="min(1180px, calc(100vw - 32px))"
      top="5vh"
      append-to-body
      destroy-on-close
      class="faulty-item-selector__dialog"
    >
      <div class="faulty-item-selector__toolbar">
        <el-form class="faulty-item-selector__query-form" :inline="true" :model="queryParams">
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
              class="faulty-item-selector__field faulty-item-selector__field--category"
              @change="handleItemQuery"
            />
          </el-form-item>

          <el-form-item label="关键字">
            <el-input
              v-model="queryParams.keyword"
              placeholder="请输入规格型号名称/编码"
              clearable
              class="faulty-item-selector__field"
              @keyup.enter="handleItemQuery"
            />
          </el-form-item>
          <el-form-item label="物品关键字">
            <el-input
              v-model="queryParams.skuKeyword"
              placeholder="请输入物品名称/编号/条码"
              clearable
              class="faulty-item-selector__field"
              @keyup.enter="handleSkuQuery"
            />
          </el-form-item>

          <el-form-item class="faulty-item-selector__actions">
            <el-button type="primary" @click="handleItemQuery">查询型号</el-button>
            <el-button type="primary" plain @click="handleSkuQuery" :disabled="!activeItemId">查询物品</el-button>
            <el-button @click="handleReset">重置</el-button>
          </el-form-item>
        </el-form>
      </div>

      <div class="faulty-item-selector__content">
        <section class="faulty-item-selector__panel faulty-item-selector__panel--item">
          <div class="faulty-item-selector__panel-title">
            <span>第一步：选择规格型号</span>
            <el-tag v-if="itemTableData.length" size="small" effect="plain">
              {{ itemTableData.length }} 条
            </el-tag>
          </div>
          <el-table
            v-loading="itemLoading"
            ref="itemTableRef"
            :key="itemTableRenderKey"
            :data="itemTableData"
            border
            height="430px"
            row-key="__itemRowKey"
            highlight-current-row
            empty-text="暂无规格型号"
            class="faulty-item-selector__table"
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
        </section>

        <section class="faulty-item-selector__panel faulty-item-selector__panel--sku">
          <div class="faulty-item-selector__panel-title">
            <span>第二步：选择该型号下物品</span>
            <span v-if="activeItemName" class="faulty-item-selector__active-item">{{ activeItemName }}</span>
            <el-tag class="faulty-item-selector__selected-tag" :type="selectedCount ? 'success' : 'info'" size="small" effect="plain">
              已选 {{ selectedCount }} 条
            </el-tag>
          </div>
          <el-table
            v-loading="skuLoading"
            ref="skuTableRef"
            :key="skuTableRenderKey"
            :data="skuTableData"
            border
            height="388px"
            row-key="__skuRowKey"
            empty-text="暂无物品明细"
            class="faulty-item-selector__table"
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
        </section>
      </div>

      <template #footer>
        <div class="faulty-item-selector__footer">
          <span class="faulty-item-selector__footer-tip">
            <span class="faulty-item-selector__footer-count">{{ selectedCount }}</span>
            条物品已选择
          </span>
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
const suppressItemCurrentSync = ref(false);
const itemRequestSeq = ref(0);
const skuRequestSeq = ref(0);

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
  const requestSeq = ++itemRequestSeq.value;
  itemLoading.value = true;
  try {
    const res = await listItem(buildItemQueryParams());
    if (requestSeq !== itemRequestSeq.value || !dialogVisible.value) return;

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
      // 优先恢复上次操作的型号（activeItemId 在弹窗关闭时保留）
      const keep = itemTableData.value.find((it) => String(it.id) === String(activeItemId.value));
      const first = keep || itemTableData.value[0];
      if (first) {
        await nextTick();
        if (requestSeq !== itemRequestSeq.value || !dialogVisible.value) return;
        suppressItemCurrentSync.value = true;
        itemTableRef.value?.setCurrentRow(first);
        await nextTick();
        if (requestSeq !== itemRequestSeq.value || !dialogVisible.value) return;
        suppressItemCurrentSync.value = false;
        await selectItemAndFetchSku(first);
      }
    } else {
      activeItemId.value = null;
      activeItem.value = null;
      skuTableData.value = [];
      skuTotal.value = 0;
      currentRow.value = null;
    }
    debugLog("fetchItemList:done", {
      itemCount: itemTableData.value.length,
      activeItemId: activeItemId.value,
      draftKeys: snapshotMapKeys(selectedMap.value)
    });
  } catch (error) {
    console.error("查询规格型号失败", error);
    ElMessage.error("查询规格型号失败");
  } finally {
    if (requestSeq === itemRequestSeq.value) {
      itemLoading.value = false;
      suppressItemCurrentSync.value = false;
    }
  }
}

async function fetchSkuList() {
  if (!activeItemId.value) {
    const requestSeq = ++skuRequestSeq.value;
    suppressSelectionSync.value = true;
    skuTableRef.value?.clearSelection?.();
    skuTableData.value = [];
    skuTotal.value = 0;
    currentRow.value = null;
    await nextTick();
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (requestSeq === skuRequestSeq.value) {
      suppressSelectionSync.value = false;
    }
    return;
  }
  const requestSeq = ++skuRequestSeq.value;
  const itemSnapshot = activeItem.value;
  const itemId = activeItemId.value;
  skuLoading.value = true;
  // 在请求数据前屏蔽 selection-change 事件，防止翻页/切换型号时
  // Element Plus el-table 数据替换触发的空 selection-change 事件
  // 意外清空已选中物品（selectedMap）。
  // suppressSelectionSync 在 restoreCurrentPageSelection 完成后
  // 由 finally 块恢复，期间所有 selection-change 都会被忽略。
  suppressSelectionSync.value = true;
  try {
    const params = {
      itemId,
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
    if (requestSeq !== skuRequestSeq.value || !dialogVisible.value) return;

    const rows = Array.isArray(res?.rows) ? res.rows : [];
    skuTotal.value = Number(res?.total || 0);
    skuTableData.value = rows.map((row, index) => {
      const skuId = row.id ?? row.skuId ?? null;
      const key = getSkuKeyBySkuId(skuId);
      return {
        ...row,
        itemId: itemSnapshot?.id ?? row.itemId ?? null,
        itemName: itemSnapshot?.itemName ?? row.itemName ?? "",
        itemCode: itemSnapshot?.itemCode ?? row.itemCode ?? "",
        itemCategory: itemSnapshot?.itemCategory ?? row.itemCategory ?? null,
        itemCategoryName: itemSnapshot?.itemCategoryName ?? row.itemCategoryName ?? "",
        itemBrand: itemSnapshot?.itemBrand ?? row.itemBrand ?? null,
        itemBrandName: itemSnapshot?.brandName ?? row.itemBrandName ?? "",
        skuId,
        __skuRowKey: key || `tmp:${itemId}:${index}`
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
    if (requestSeq !== skuRequestSeq.value || !dialogVisible.value) return;
    await restoreCurrentPageSelection();
  } catch (error) {
    if (requestSeq !== skuRequestSeq.value || !dialogVisible.value) return;
    console.error("查询物品失败", error);
    ElMessage.error("查询物品失败");
  } finally {
    if (requestSeq === skuRequestSeq.value) {
      skuLoading.value = false;
      suppressSelectionSync.value = false;
    }
  }
}

async function restoreCurrentPageSelection() {
  if (!props.multiple || !skuTableRef.value) return;
  skuTableRef.value.clearSelection?.();
  const toggledKeys = [];
  skuTableData.value.forEach((row) => {
    const key = getRowKey(row);
    if (key && selectedMap.value.has(key)) {
      skuTableRef.value.toggleRowSelection(row, true);
      toggledKeys.push(key);
    }
  });
  debugLog("restoreCurrentPageSelection", {
    pageKeys: skuTableData.value.map((row) => getRowKey(row)).filter((k) => k),
    toggledKeys,
    mapSize: selectedMap.value.size
  });
  // 延长一个事件循环，避免 clearSelection 迟到事件进入业务处理
  await nextTick();
  await new Promise((resolve) => setTimeout(resolve, 0));
}

function openDialog() {
  debugSessionId.value += 1;
  hasShownInvalidKeyWarn.value = false;
  // 重新从父组件 props 构建 committed map（覆盖可能过期的缓存）
  committedSelectedMap.value = buildMapFromProps();
  initDraftFromCommitted();
  debugLog("openDialog", {
    committedKeys: snapshotMapKeys(committedSelectedMap.value),
    draftKeys: snapshotMapKeys(selectedMap.value)
  });
  dialogVisible.value = true;
  fetchItemList();
}

/**
 * 弹窗关闭时的清理 — 仅清理 DOM 状态（table ref / data / render key），
 * 保留 selectedMap、committedSelectedMap、activeItemId、activeItem
 * 以便下次打开时恢复到上次操作的型号和已选物品。
 */
function cleanupDialogState() {
  const itemSeq = ++itemRequestSeq.value;
  const skuSeq = ++skuRequestSeq.value;
  suppressItemCurrentSync.value = true;
  suppressSelectionSync.value = true;
  itemTableRef.value?.setCurrentRow?.(null);
  skuTableRef.value?.clearSelection?.();
  itemTableRenderKey.value += 1;
  skuTableRenderKey.value += 1;
  itemTableData.value = [];
  skuTableData.value = [];
  currentRow.value = null;
  skuTotal.value = 0;
  skuPage.value.pageNum = 1;
  setTimeout(() => {
    if (itemSeq === itemRequestSeq.value) {
      suppressItemCurrentSync.value = false;
    }
    if (skuSeq === skuRequestSeq.value) {
      suppressSelectionSync.value = false;
    }
  }, 0);
  // 注意：不重置 activeItemId / activeItem — 保留以便 reopen 时恢复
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

async function selectItemAndFetchSku(row) {
  if (!row) return;
  activeItemId.value = row.id;
  activeItem.value = row;
  skuPage.value.pageNum = 1;
  await fetchSkuList();
}

async function handleItemCurrentChange(row) {
  if (suppressItemCurrentSync.value) return;
  await selectItemAndFetchSku(row);
}

async function handleItemRowDbClick(row) {
  await selectItemAndFetchSku(row);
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
      cleanupDialogState();
    }
  }
);

function handleClear() {
  itemRequestSeq.value += 1;
  skuRequestSeq.value += 1;
  selectedMap.value = new Map();
  committedSelectedMap.value = new Map();
  activeItemId.value = null;
  activeItem.value = null;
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

.faulty-item-selector__dialog {
  :deep(.el-dialog) {
    max-width: calc(100vw - 32px);
  }

  :deep(.el-dialog__header) {
    margin-right: 0;
    padding: 16px 20px 12px;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  :deep(.el-dialog__body) {
    padding: 16px 20px 12px;
  }

  :deep(.el-dialog__footer) {
    padding: 12px 20px 16px;
    border-top: 1px solid var(--el-border-color-lighter);
  }
}

.faulty-item-selector__toolbar {
  margin-bottom: 12px;
  padding: 12px 14px 4px;
  background: #f7f9fc;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
}

.faulty-item-selector__query-form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  column-gap: 6px;

  :deep(.el-form-item) {
    margin-right: 10px;
    margin-bottom: 8px;
  }

  :deep(.el-form-item__label) {
    font-weight: 500;
    color: var(--el-text-color-regular);
  }
}

.faulty-item-selector__field {
  width: 236px;
}

.faulty-item-selector__field--category {
  width: 220px;
}

.faulty-item-selector__actions {
  margin-left: auto;
}

.faulty-item-selector__content {
  display: grid;
  grid-template-columns: minmax(380px, 0.9fr) minmax(460px, 1.1fr);
  gap: 12px;
  min-height: 482px;
}

.faulty-item-selector__panel {
  min-width: 0;
  padding: 12px;
  background: #fff;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
}

.faulty-item-selector__panel-title {
  min-height: 24px;
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--el-text-color-primary);
}

.faulty-item-selector__active-item {
  min-width: 0;
  padding: 1px 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: var(--el-fill-color-light);
  border-radius: 4px;
  color: var(--el-text-color-regular);
  font-weight: 400;
}

.faulty-item-selector__selected-tag {
  margin-left: auto;
}

.faulty-item-selector__table {
  width: 100%;

  :deep(.el-table__header th) {
    background: #fafafa;
    color: var(--el-text-color-regular);
    font-weight: 600;
  }

  :deep(.el-table__row.current-row > td.el-table__cell) {
    background: #ecf5ff;
  }
}

.faulty-item-selector__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
}

.faulty-item-selector__footer-tip {
  margin-right: auto;
  color: var(--el-text-color-secondary);
  font-size: 13px;
}

.faulty-item-selector__footer-count {
  margin-right: 4px;
  color: var(--el-color-primary);
  font-size: 16px;
  font-weight: 700;
}

.faulty-item-selector__pagination {
  display: flex;
  justify-content: flex-end;
  min-height: 32px;
  margin-top: 8px;
}

@media (max-width: 960px) {
  .faulty-item-selector__content {
    grid-template-columns: 1fr;
  }

  .faulty-item-selector__actions {
    width: 100%;
    margin-left: 0;
  }

  .faulty-item-selector__field,
  .faulty-item-selector__field--category {
    width: min(100%, 320px);
  }
}
</style>
