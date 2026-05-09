<template>
  <div class="mobile-repair-create">
    <div class="header">
      <div class="title">发起返修通知单</div>
      <el-button text @click="$router.push('/m/repair-notice/scan-create')">返回扫码页</el-button>
    </div>

    <el-card shadow="never">
      <el-form :model="form" label-position="top">
        <el-form-item label="处理机构ID">
          <el-input v-model="form.handlerDeptId" placeholder="请输入处理机构ID" />
        </el-form-item>
        <el-form-item label="处理机构名称">
          <el-input v-model="form.handlerDeptName" placeholder="请输入处理机构名称" />
        </el-form-item>
        <el-form-item label="设备来源">
          <el-input v-model="form.deviceSource" placeholder="默认：手机扫码录入" />
        </el-form-item>
        <el-form-item label="项目包编码">
          <el-input v-model="form.projectPackageCode" placeholder="可选，不填则后端自动补齐" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="never" class="mt12">
      <template #header>
        <div class="section-head">
          <span>返修物品明细</span>
          <span>共 {{ selectedSkuList.length }} 项</span>
        </div>
      </template>
      <div v-if="!selectedSkuList.length" class="empty">暂无物品，请先扫码录入</div>
      <div v-else class="list">
        <div v-for="(row, idx) in selectedSkuList" :key="`${row.id}_${idx}`" class="item">
          <div>{{ row.skuName || "-" }}</div>
          <div class="sub">{{ row.skuCode || row.barcode || "-" }}</div>
        </div>
      </div>
    </el-card>

    <div class="footer">
      <el-button @click="$router.push('/m/repair-notice/scan-create')">继续扫码</el-button>
      <el-button type="primary" :loading="submitting" :disabled="!selectedSkuList.length" @click="handleSubmit">
        提交返修通知单
      </el-button>
    </div>
  </div>
</template>

<script setup name="MobileRepairNoticeCreate">
import { onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { submitRepairNoticeMobile } from "@/api/wms/repairNotice";

const CACHE_KEY = "mobile_repair_notice_scan_cache_v1";
const NOTICE_CACHE_KEY = "mobile_repair_notice_last_notice_no_v1";
const router = useRouter();

const selectedSkuList = ref([]);
const submitting = ref(false);
const form = reactive({
  handlerDeptId: "",
  handlerDeptName: "",
  deviceSource: "手机扫码录入",
  projectPackageCode: "",
  remark: ""
});

const loadCache = () => {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    selectedSkuList.value = raw ? JSON.parse(raw) : [];
  } catch (e) {
    selectedSkuList.value = [];
  }
};

const buildPayload = () => {
  return {
    handlerDeptId: form.handlerDeptId ? Number(form.handlerDeptId) : null,
    handlerDeptName: form.handlerDeptName || "",
    deviceSource: form.deviceSource || "手机扫码录入",
    projectPackageCode: form.projectPackageCode || "",
    remark: form.remark || "",
    faultyDeviceDetailList: selectedSkuList.value.map((it) => ({ skuId: it.id }))
  };
};

const handleSubmit = async () => {
  if (!selectedSkuList.value.length) {
    ElMessage.warning("请先扫码录入物品");
    return;
  }
  if (!form.handlerDeptId || !form.handlerDeptName) {
    ElMessage.warning("请填写处理机构信息");
    return;
  }
  submitting.value = true;
  try {
    const res = await submitRepairNoticeMobile(buildPayload());
    ElMessage.success("返修通知单提交成功");
    const noticeNo = res?.data?.noticeNo || "";
    if (noticeNo) {
      sessionStorage.setItem(NOTICE_CACHE_KEY, noticeNo);
    }
    sessionStorage.removeItem(CACHE_KEY);
    router.push({
      path: "/m/repair-notice/receipt",
      query: noticeNo ? { noticeNo } : {}
    });
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  loadCache();
});
</script>

<style scoped>
.mobile-repair-create { padding: 12px; min-height: 100vh; background: #f5f7fa; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.title { font-size: 20px; font-weight: 700; }
.mt12 { margin-top: 12px; }
.section-head { display: flex; justify-content: space-between; }
.empty { color: #909399; font-size: 13px; }
.list { display: flex; flex-direction: column; gap: 8px; }
.item { border: 1px solid #ebeef5; border-radius: 8px; padding: 8px; }
.sub { color: #909399; font-size: 12px; margin-top: 2px; }
.footer { margin-top: 12px; display: flex; justify-content: space-between; }
</style>
