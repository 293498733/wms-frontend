<template>
  <div class="mobile-repair-scan">
    <div class="mobile-repair-scan__header">
      <div class="mobile-repair-scan__title">扫码录入物品</div>
      <el-button text @click="$router.push('/m/index')">返回首页</el-button>
    </div>

    <el-card shadow="never">
      <div class="mobile-repair-scan__model-picker">
        <span class="mobile-repair-scan__model-label">默认规格型号（可选）</span>
        <el-select
          v-model="defaultItemId"
          filterable
          clearable
          placeholder="普通二维码可先选默认规格型号；预生成二维码会自动识别"
          style="width: 100%"
          @visible-change="handleItemSelectOpen"
        >
          <el-option
            v-for="item in itemOptions"
            :key="item.id"
            :label="buildItemOptionLabel(item)"
            :value="item.id"
          />
        </el-select>
      </div>

      <div class="mobile-repair-scan__actions">
        <el-button type="primary" @click="scanDialogVisible = true">扫码录入</el-button>
        <el-input
          v-model="manualCode"
          placeholder="手动输入二维码 / sku_code"
          clearable
          @keyup.enter="handleManualScan"
        >
          <template #append>
            <el-button @click="handleManualScan">录入</el-button>
          </template>
        </el-input>
      </div>

      <div class="mobile-repair-scan__tip">
        预生成二维码会自动识别规格型号；普通二维码识别不了时，可使用默认规格型号或手动选择。
      </div>
    </el-card>

    <el-card shadow="never" class="mt12">
      <template #header>
        <div class="mobile-repair-scan__section-head">
          <span>已录入物品</span>
          <span>共 {{ selectedSkuList.length }} 项</span>
        </div>
      </template>

      <div v-if="!selectedSkuList.length" class="empty">暂无物品</div>
      <div v-else class="list">
        <div v-for="(row, idx) in selectedSkuList" :key="`${row.id}_${idx}`" class="list-item">
          <div class="list-item__main">
            <div class="list-item__name">{{ row.skuName || "-" }}</div>
            <div class="list-item__sub">编码：{{ row.skuCode || "-" }}</div>
            <div class="list-item__sub">
              规格型号：{{ row.item?.itemName || "-" }} / 分类：{{ getItemCategoryName(row.item) }}
            </div>
          </div>
          <el-button text type="danger" @click="removeItem(idx)">删除</el-button>
        </div>
      </div>
    </el-card>

    <div class="footer">
      <el-button @click="clearAll">清空</el-button>
    </div>

    <ScanReceiptDialog v-model="scanDialogVisible" @scanned="handleScanResult" />

    <el-dialog
      v-model="itemDialogVisible"
      title="选择规格型号"
      width="95%"
      append-to-body
      destroy-on-close
    >
      <el-form :model="itemQuery" inline>
        <el-form-item label="名称">
          <el-input v-model="itemQuery.itemName" clearable placeholder="规格型号名称" />
        </el-form-item>
        <el-form-item label="编码">
          <el-input v-model="itemQuery.itemCode" clearable placeholder="规格型号编码" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadItems">查询</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="itemLoading" :data="itemOptions" max-height="360">
        <el-table-column label="选择" width="70">
          <template #default="scope">
            <el-button
              text
              :type="dialogSelectedItemId === scope.row.id ? 'primary' : 'default'"
              @click="dialogSelectedItemId = scope.row.id"
            >
              选中
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="itemName" label="规格型号名称" min-width="160" />
        <el-table-column prop="itemCode" label="规格型号编码" min-width="140" />
        <el-table-column label="物品分类" min-width="140">
          <template #default="scope">
            {{ getItemCategoryName(scope.row) }}
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="itemDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmSelectItem">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog
      v-model="entryDialogVisible"
      title="补充物品信息"
      width="95%"
      append-to-body
      destroy-on-close
    >
      <div class="entry-base-info">
        <div>编码：{{ pendingScanCode || "-" }}</div>
        <div>规格型号：{{ selectedItemForCreate?.itemName || "-" }}</div>
        <div>物品分类：{{ getItemCategoryName(selectedItemForCreate) }}</div>
      </div>

      <el-form ref="entryFormRef" :model="entryForm" :rules="entryRules" label-position="top">
        <el-form-item label="名称" prop="skuName">
          <el-input v-model="entryForm.skuName" placeholder="请输入名称" />
        </el-form-item>

        <el-form-item label="故障类型">
          <el-input v-model="entryForm.faultType" placeholder="选填" clearable />
        </el-form-item>

        <el-form-item label="故障描述">
          <el-input v-model="entryForm.faultDesc" type="textarea" :rows="3" placeholder="选填" />
        </el-form-item>

        <el-form-item label="维修状态">
          <el-input model-value="待送修" disabled />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="entryDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="creatingSku" @click="submitEntryForm">保存录入</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="MobileRepairNoticeScanCreate">
import { computed, nextTick, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { ItemWithSkuVoList, addItemSku } from "@/api/wms/itemSku";
import { getItemSkuQrPreByCode } from "@/api/wms/itemSkuQrPre";
import { listItemPage } from "@/api/wms/item";
import { useWmsStore } from "@/store/modules/wms";
import ScanReceiptDialog from "@/views/mobile/receipt/components/ScanReceiptDialog.vue";

const CACHE_KEY = "mobile_repair_notice_scan_cache_v1";
const router = useRouter();
const route = useRoute();
const wmsStore = useWmsStore();

const manualCode = ref("");
const scanDialogVisible = ref(false);
const selectedSkuList = ref([]);

const itemDialogVisible = ref(false);
const itemLoading = ref(false);
const creatingSku = ref(false);
const pendingScanCode = ref("");
const defaultItemId = ref(undefined);
const dialogSelectedItemId = ref(undefined);
const itemOptions = ref([]);
const selectedItemForCreate = ref(null);

const entryDialogVisible = ref(false);
const entryFormRef = ref();
const entryForm = reactive({
  skuName: "",
  faultType: "",
  faultDesc: ""
});
const entryRules = {
  skuName: [{ required: true, message: "名称不能为空", trigger: "blur" }]
};

const itemQuery = reactive({
  pageNum: 1,
  pageSize: 50,
  itemName: "",
  itemCode: ""
});

const itemCategoryMap = computed(() => wmsStore.itemCategoryMap || new Map());

const flattenItemWithSku = (groupList = []) => {
  const rows = [];
  groupList.forEach((group) => {
    const item = group?.item || {};
    const skuList = Array.isArray(group?.skuList) ? group.skuList : [];
    skuList.forEach((sku) => {
      rows.push({
        ...sku,
        item,
        id: sku.id
      });
    });
  });
  return rows;
};

const getItemCategoryName = (item = {}) => {
  const direct =
    item.itemCategoryName ||
    item.categoryName ||
    item.itemCategoryLabel ||
    item.itemCategoryInfo?.categoryName ||
    item.itemCategoryInfo?.itemCategoryName ||
    item.itemCategoryInfo?.label ||
    item.itemCategoryInfo?.name;
  if (direct) return direct;
  const categoryId = item.itemCategory ?? item.itemCategoryId;
  if (!categoryId) return "-";
  return itemCategoryMap.value.get(categoryId)?.categoryName || "-";
};

const buildItemOptionLabel = (item = {}) => {
  return `${getItemCategoryName(item)} - ${item.itemName || "-"}（${item.itemCode || "-"}）`;
};

const buildDefaultSkuName = (item = {}, scanCode = "") => {
  const categoryName = getItemCategoryName(item);
  const safeCategoryName = categoryName && categoryName !== "-" ? categoryName : "";
  const safeItemName = item?.itemName && item.itemName !== "-" ? item.itemName : "";
  const safeCode = String(scanCode || "").trim();
  return `${safeCategoryName}${safeItemName}${safeCode}`;
};

const saveCache = () => {
  sessionStorage.setItem(CACHE_KEY, JSON.stringify(selectedSkuList.value || []));
};

const loadCache = () => {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    selectedSkuList.value = raw ? JSON.parse(raw) : [];
  } catch (e) {
    selectedSkuList.value = [];
  }
};

const removeItem = (index) => {
  selectedSkuList.value.splice(index, 1);
  saveCache();
};

const clearAll = () => {
  selectedSkuList.value = [];
  saveCache();
};

const addSkuRow = (row) => {
  const duplicate = selectedSkuList.value.find((it) => String(it.id) === String(row.id));
  if (duplicate) {
    ElMessage.warning("该物品已添加，请勿重复录入");
    return;
  }
  selectedSkuList.value.push(row);
  saveCache();
  ElMessage.success("物品录入成功");
};

const querySkuByCode = async (code) => {
  const value = String(code || "").trim();
  if (!value) return [];
  const res = await ItemWithSkuVoList({ skuCode: value });
  const rows = flattenItemWithSku(res?.data || []);
  return rows.filter((row) => String(row?.skuCode || "") === value);
};

const queryPreCode = async (code) => {
  const value = String(code || "").trim();
  if (!value) return null;
  const res = await getItemSkuQrPreByCode(value);
  return res?.data || null;
};

const loadItems = async () => {
  itemLoading.value = true;
  try {
    const res = await listItemPage({
      pageNum: itemQuery.pageNum,
      pageSize: itemQuery.pageSize,
      itemName: itemQuery.itemName || undefined,
      itemCode: itemQuery.itemCode || undefined
    });
    itemOptions.value = res?.rows || [];
  } finally {
    itemLoading.value = false;
  }
};

const openEntryDialog = async (scanCode, item) => {
  pendingScanCode.value = scanCode;
  selectedItemForCreate.value = item;
  entryForm.skuName = buildDefaultSkuName(item, scanCode);
  entryForm.faultType = "";
  entryForm.faultDesc = "";
  entryDialogVisible.value = true;
  await nextTick();
  entryFormRef.value?.clearValidate?.();
};

const confirmSelectItem = async () => {
  const itemId = dialogSelectedItemId.value;
  if (!itemId) {
    ElMessage.warning("请先选择规格型号");
    return;
  }
  const item = itemOptions.value.find((it) => String(it.id) === String(itemId));
  defaultItemId.value = itemId;
  itemDialogVisible.value = false;
  await openEntryDialog(pendingScanCode.value, item || { id: itemId });
};

const handleItemSelectOpen = async (visible) => {
  if (visible && !itemOptions.value.length) {
    await loadItems();
  }
};

const openItemDialog = async (scanCode) => {
  pendingScanCode.value = scanCode;
  dialogSelectedItemId.value = defaultItemId.value;
  if (!itemOptions.value.length) {
    await loadItems();
  }
  itemDialogVisible.value = true;
};

const resolvePreCodeItem = async (preRecord) => {
  if (!preRecord) return null;
  if (Number(preRecord.status) !== 0) {
    ElMessage.warning("该预生成二维码已使用、已作废或已过期");
    return null;
  }
  if (!itemOptions.value.length) {
    await loadItems();
  }
  let item = itemOptions.value.find((it) => String(it.id) === String(preRecord.itemId));
  if (!item) {
    const res = await listItemPage({
      pageNum: 1,
      pageSize: 20,
      itemCode: preRecord.itemCode || undefined,
      itemName: preRecord.itemName || undefined
    });
    const rows = res?.rows || [];
    item = rows.find((it) => String(it.id) === String(preRecord.itemId)) || rows[0];
    if (item) {
      itemOptions.value.unshift(item);
    }
  }
  return item || {
    id: preRecord.itemId,
    itemCode: preRecord.itemCode,
    itemName: preRecord.itemName
  };
};

const submitEntryForm = async () => {
  const valid = await entryFormRef.value?.validate().catch(() => false);
  if (!valid) return;
  const itemId = selectedItemForCreate.value?.id || defaultItemId.value;
  if (!itemId) {
    ElMessage.warning("请先选择规格型号");
    return;
  }

  creatingSku.value = true;
  try {
    await addItemSku({
      itemId,
      skuName: entryForm.skuName,
      skuCode: pendingScanCode.value,
      barcode: pendingScanCode.value,
      repairStatus: 0,
      faultType: entryForm.faultType || undefined,
      faultDesc: entryForm.faultDesc || undefined
    });
    const createdRows = await querySkuByCode(pendingScanCode.value);
    if (!createdRows.length) {
      ElMessage.error("物品录入失败，请重试");
      return;
    }
    addSkuRow(createdRows[0]);
    entryDialogVisible.value = false;
    pendingScanCode.value = "";
  } catch (error) {
    ElMessage.error(error?.message || "录入失败，SKU 编码可能已存在");
  } finally {
    creatingSku.value = false;
  }
};

const resolveScan = async (code) => {
  const value = String(code || "").trim();
  if (!value) return;

  const rows = await querySkuByCode(value);
  if (rows.length) {
    ElMessage.warning(`编码 ${value} 已存在，不能重复录入`);
    return;
  }

  const preRecord = await queryPreCode(value);
  if (preRecord) {
    const item = await resolvePreCodeItem(preRecord);
    if (item) {
      defaultItemId.value = item.id;
      await openEntryDialog(value, item);
    }
    return;
  }

  if (defaultItemId.value) {
    const item = itemOptions.value.find((it) => String(it.id) === String(defaultItemId.value));
    await openEntryDialog(value, item || { id: defaultItemId.value });
    return;
  }

  await openItemDialog(value);
};

const handleScanResult = async (code) => {
  await resolveScan(code);
};

const handleManualScan = async () => {
  await resolveScan(manualCode.value);
  manualCode.value = "";
};

onMounted(async () => {
  if (!wmsStore.itemCategoryList?.length) await wmsStore.getItemCategoryList();
  loadCache();
  loadItems();
  const created = route.query.created === "1";
  const scanCode = String(route.query.scanCode || "").trim();
  if (created && scanCode) {
    resolveScan(scanCode);
    router.replace({ path: route.path, query: {} });
  }
});
</script>

<style scoped>
.mobile-repair-scan { padding: 12px; background: #f5f7fa; min-height: 100vh; }
.mobile-repair-scan__header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.mobile-repair-scan__title { font-size: 20px; font-weight: 700; }
.mobile-repair-scan__model-picker { margin-bottom: 10px; }
.mobile-repair-scan__model-label { display: inline-block; margin-bottom: 6px; font-size: 13px; color: #606266; }
.mobile-repair-scan__actions { display: flex; flex-direction: column; gap: 10px; }
.mobile-repair-scan__tip { margin-top: 8px; color: #909399; font-size: 12px; }
.mt12 { margin-top: 12px; }
.mobile-repair-scan__section-head { display: flex; justify-content: space-between; }
.empty { color: #909399; font-size: 13px; }
.list { display: flex; flex-direction: column; gap: 10px; }
.list-item { display: flex; align-items: center; justify-content: space-between; gap: 8px; border: 1px solid #ebeef5; border-radius: 8px; padding: 8px; }
.list-item__main { display: flex; flex-direction: column; gap: 4px; }
.list-item__name { font-size: 14px; font-weight: 600; color: #303133; }
.list-item__sub { color: #909399; font-size: 12px; }
.footer { margin-top: 12px; display: flex; justify-content: flex-end; }
.entry-base-info { margin-bottom: 12px; font-size: 13px; color: #606266; display: flex; flex-direction: column; gap: 6px; }
</style>
