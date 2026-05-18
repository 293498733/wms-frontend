<template>
  <div>
    <div class="return-notice-edit-wrapper app-container" style="margin-bottom: 60px" v-loading="loading">
      <el-card header="基本信息">
        <el-form label-width="108px" :model="form" ref="returnNoticeForm" :rules="rules">
          <el-row :gutter="24">
            <el-col :span="11">
              <el-form-item label="返回单号" prop="returnNoticeNo">
                <el-input
                  class="w200"
                  v-model="form.returnNoticeNo"
                  placeholder="系统自动生成"
                  :disabled="true"
                />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="单据状态">
                <el-select v-model="form.status" disabled style="width: 100%">
                  <el-option
                    v-for="dict in return_notice_status"
                    :key="dict.value"
                    :label="dict.label"
                    :value="dict.value"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="总数量" prop="totalQuantity">
                <el-input-number
                  style="width: 100%"
                  v-model="form.totalQuantity"
                  :controls="false"
                  :precision="0"
                  :disabled="true"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="24">
            <el-col :span="11">
              <el-form-item label="关联返修通知单" prop="repairNoticeId">
                <el-input v-model="form.repairNoticeNo" placeholder="请选择返修通知单" readonly>
                  <template #append>
                    <el-button
                      :disabled="isViewMode"
                      @click="openRepairNoticeDialog"
                    >选择</el-button>
                  </template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="出库仓库" prop="warehouseId">
                <el-select
                  v-model="form.warehouseId"
                  placeholder="请选择仓库"
                  filterable
                  :disabled="isViewMode"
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
                  v-model="form.logisticsCompany"
                  placeholder="请输入物流公司"
                  maxlength="50"
                  :disabled="isViewMode"
                />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item label="物流单号" prop="logisticsNo">
                <el-input
                  v-model="form.logisticsNo"
                  placeholder="请输入物流单号"
                  maxlength="50"
                  :disabled="isViewMode"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="24">
            <el-col :span="11">
              <el-form-item label="备注" prop="remark">
                <el-input
                  v-model="form.remark"
                  placeholder="备注...200个字符以内"
                  rows="4"
                  maxlength="200"
                  type="textarea"
                  show-word-limit
                  :disabled="isViewMode"
                />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-card>

      <el-card header="返回物品明细" class="mt10">
        <div class="return-notice-content">
          <el-table :data="form.details || []" border empty-text="暂无物品明细">
            <el-table-column type="index" label="#" width="60" align="center" />
            <el-table-column label="SKU编码" min-width="140" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.skuCode || "-" }}
              </template>
            </el-table-column>
            <el-table-column label="SKU名称" min-width="180" show-overflow-tooltip>
              <template #default="{ row }">
                {{ row.skuName || "-" }}
              </template>
            </el-table-column>
            <el-table-column label="可返回数量" width="120" align="center">
              <template #default="{ row }">
                {{ row.returnableQuantity ?? 0 }}
              </template>
            </el-table-column>
            <el-table-column label="本次返回数量" width="180" align="center">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.returnQuantity"
                  :min="0"
                  :max="row.returnableQuantity ?? 0"
                  :precision="0"
                  :disabled="isViewMode"
                  controls-position="right"
                  style="width: 140px"
                  @change="handleChangeQuantity"
                />
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-card>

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
              <dict-tag :options="wms_repair_notice_status" :value="row.status" />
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
          <div class="dialog-footer">
            <el-button @click="repairNoticeDialogVisible = false">取 消</el-button>
          </div>
        </template>
      </el-dialog>
    </div>

    <div class="footer-global" v-if="!isViewMode">
      <div class="btn-box">
        <div>
          <el-button
            type="primary"
            :loading="buttonLoading"
            @click="handleSubmit"
            v-hasPermi="['wms:returnNotice:edit']"
          >提交</el-button>
        </div>
        <div>
          <el-button
            type="info"
            :loading="buttonLoading"
            @click="handleSaveDraft"
            v-hasPermi="['wms:returnNotice:edit']"
          >保存草稿</el-button>
          <el-button @click="cancel">取消</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup name="ReturnNoticeEdit">
import { computed, getCurrentInstance, onMounted, reactive, ref, toRefs } from "vue";
import { useRoute, useRouter } from "vue-router";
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
import { ElMessage } from "element-plus";

const { proxy } = getCurrentInstance();
const { return_notice_status, wms_repair_notice_status } = proxy.useDict(
  "return_notice_status",
  "repair_notice_status"
);
const wmsStore = useWmsStore();
const route = useRoute();
const router = useRouter();

const loading = ref(false);
const buttonLoading = ref(false);
const isViewMode = ref(false);

// 返修通知单选择弹窗相关
const repairNoticeDialogVisible = ref(false);
const repairNoticeLoading = ref(false);
const repairNoticeList = ref([]);
const repairNoticeTotal = ref(0);
const repairNoticeQuery = reactive({
  pageNum: 1,
  pageSize: 10,
  noticeNo: undefined,
  status: "3" // 只查询处理中（status=3）的返修通知单
});

const warehouseList = computed(() => wmsStore.warehouseList || []);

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

const data = reactive({
  form: { ...initFormData },
  rules: {
    repairNoticeId: [
      { required: true, message: "请选择返修通知单", trigger: "change" }
    ],
    warehouseId: [
      { required: true, message: "请选择出库仓库", trigger: ["blur", "change"] }
    ]
  }
});

const { form, rules } = toRefs(data);
const returnNoticeForm = ref();

// 使用 computed 计算属性

/**
 * 取消按钮 - 关闭当前标签页
 */
function cancel() {
  proxy.$modal.confirm("确认取消编辑返回确认单吗？").then(() => {
    close();
  }).catch(() => {});
}

function close() {
  const obj = { path: "/returnNotice" };
  proxy.$tab.closeOpenPage(obj);
}

/**
 * 打开选择返修通知单弹窗
 */
function openRepairNoticeDialog() {
  repairNoticeQuery.pageNum = 1;
  repairNoticeQuery.pageSize = 10;
  searchRepairNotices();
  repairNoticeDialogVisible.value = true;
}

/**
 * 查询可选择的返修通知单列表
 */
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

/**
 * 重置返修通知单查询
 */
function resetRepairNoticeQuery() {
  repairNoticeQuery.noticeNo = undefined;
  repairNoticeQuery.pageNum = 1;
  searchRepairNotices();
}

/**
 * 选择返修通知单
 */
function handleSelectRepairNotice(row) {
  form.value.repairNoticeId = row.id;
  form.value.repairNoticeNo = row.noticeNo;
  repairNoticeDialogVisible.value = false;

  // 加载可返回 SKU 列表
  loadReturnableSkus(row.id);
}

/**
 * 加载可返回 SKU 列表
 */
function loadReturnableSkus(repairNoticeId) {
  if (!repairNoticeId) return;

  loading.value = true;
  listReturnableSkus(repairNoticeId)
    .then((response) => {
      const skuList = response.data || [];
      form.value.details = skuList.map((item) => ({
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

/**
 * 计算总数量
 */
function handleChangeQuantity() {
  let sum = 0;
  (form.value.details || []).forEach((it) => {
    if (it.returnQuantity) {
      sum += Number(it.returnQuantity);
    }
  });
  form.value.totalQuantity = sum;
}

/**
 * 保存草稿
 */
function handleSaveDraft() {
  returnNoticeForm.value?.validate((valid) => {
    if (!valid) {
      return ElMessage.error("请填写必填项");
    }
    doSave("0");
  });
}

/**
 * 提交
 */
function handleSubmit() {
  returnNoticeForm.value?.validate((valid) => {
    if (!valid) {
      return ElMessage.error("请填写必填项");
    }
    if (!form.value.details?.length) {
      return ElMessage.error("请添加返回物品明细");
    }
    proxy.$modal.confirm("确认提交返回确认单吗？").then(() => {
      doSave("2");
    }).catch(() => {});
  });
}

/**
 * 构建请求参数
 */
function getParams(orderStatus) {
  const details = (form.value.details || [])
    .filter((it) => (it.returnQuantity ?? 0) > 0)
    .map((it) => ({
      skuId: it.skuId,
      quantity: it.returnQuantity ?? 0
    }));

  return {
    id: form.value.id,
    returnNoticeNo: form.value.returnNoticeNo,
    repairNoticeId: form.value.repairNoticeId,
    warehouseId: form.value.warehouseId,
    logisticsCompany: form.value.logisticsCompany,
    logisticsNo: form.value.logisticsNo,
    status: orderStatus,
    totalQuantity: form.value.totalQuantity,
    remark: form.value.remark,
    details
  };
}

/**
 * 保存/提交
 */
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
        close();
      } else {
        ElMessage.error(res.msg);
      }
    })
    .finally(() => {
      buttonLoading.value = false;
    });
}

/**
 * 加载详情
 */
function loadDetail(id) {
  loading.value = true;
  getReturnNotice(id)
    .then((response) => {
      const data = response.data || {};
      form.value = {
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

onMounted(() => {
  const id = route.query?.id;
  const view = route.query?.view;

  if (view === "1") {
    isViewMode.value = true;
  }

  if (id) {
    loadDetail(id);
  } else {
    form.value.returnNoticeNo = "FK" + generateNo();
  }
});
</script>

<style lang="scss" scoped>
@import "@/assets/styles/variables.module";

.btn-box {
  width: calc(100% - #{$base-sidebar-width});
  display: flex;
  align-items: center;
  justify-content: space-between;
  float: right;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>

<!--
## Key Decisions
- 路由驱动模式：新建 → /returnNoticeEdit，编辑 → /returnNoticeEdit?id=xxx，查看 → /returnNoticeEdit?id=xxx&view=1
- 与 receipt/edit.vue 风格一致：el-card(基本信息) + el-card(物品明细) + footer-global 底部操作栏
- 选择返修通知单弹窗内嵌在 edit.vue 中（非独立组件），只查询 status=3（处理中）的通知单
- 选择返修通知单后自动调用 listReturnableSkus 加载可返回 SKU 列表
- 明细表格行中的 returnQuantity 使用 el-input-number 输入，限制最小 0、最大 returnableQuantity
- 保存时过滤 returnQuantity > 0 的明细行提交，空行自动忽略
- 保存草稿调用 addReturnNotice（新增）/ updateReturnNotice（编辑），提交调用 submitReturnNotice
- 查看模式 isViewMode 禁用所有输入框和操作按钮，只读展示
- 返修通知单号自动生成（FK + generateNo() 生成的序列号）
- 取消操作通过 proxy.$tab.closeOpenPage 关闭当前标签页，与其它 edit 页面一致
- 底部按钮栏：左侧"提交"(primary)，右侧"保存草稿"(info)+"取消"
- 需要注意：选择返修通知单后如果切换，需要重新加载 SKU 列表；当前未做防重复选择处理
- 需要 ref 方式引入 computed（在 import 段中单独 import）
- getParams() 提交明细字段名改为 quantity，与后端 ReturnNoticeDetailBo.quantity 字段对齐
- loadDetail() 从后端 VO 读取 quantity 字段映射到前端 returnQuantity 变量
- 前端模板 v-model="row.returnQuantity" 保持不变，前端内部变量名不受影响
-->
