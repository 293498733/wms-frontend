<template>
  <div class="mobile-repair-receipt">
    <div class="header">
      <div class="title">返修收货入库</div>
      <el-button text @click="$router.push('/m/index')">返回首页</el-button>
    </div>

    <el-card shadow="never">
      <el-form :model="query" label-position="top" @submit.prevent>
        <el-form-item label="搜索返修通知单">
          <el-input v-model="query.keyword" placeholder="请输入通知单号关键字" clearable />
        </el-form-item>
      </el-form>
      <div class="actions mb8">
        <el-button :loading="loading" @click="loadNotices">查询</el-button>
      </div>
      <div v-if="!noticeList.length" class="tip">暂无可用通知单（仅显示当前机构且已提交）。</div>
      <div v-else class="notice-list">
        <div
          v-for="row in noticeList"
          :key="row.id"
          class="notice-item"
          :class="{ active: query.noticeNo === row.noticeNo }"
          @click="query.noticeNo = row.noticeNo"
        >
          <div class="notice-main">{{ row.noticeNo }}</div>
          <div class="notice-sub">处理机构：{{ row.handlerDeptName || "-" }}</div>
        </div>
      </div>
      <div class="tip">确认后进入移动端入库页，自动启用返修模式。</div>
      <div class="actions">
        <el-button @click="$router.push('/m/repair-notice/scan-create')">返回扫码返修</el-button>
        <el-button type="primary" @click="goReceipt">去收货入库</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup name="MobileRepairNoticeReceipt">
import { onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { listReceiptSelectableNotice } from "@/api/wms/repairNotice";

const NOTICE_CACHE_KEY = "mobile_repair_notice_last_notice_no_v1";
const route = useRoute();
const router = useRouter();

const loading = ref(false);
const noticeList = ref([]);
const query = reactive({
  keyword: "",
  noticeNo: ""
});

const loadNotices = async () => {
  loading.value = true;
  try {
    const res = await listReceiptSelectableNotice({
      noticeNo: query.keyword || undefined,
      pageNum: 1,
      pageSize: 30
    });
    noticeList.value = res?.rows || [];
    if (!query.noticeNo && noticeList.value.length) {
      query.noticeNo = noticeList.value[0].noticeNo;
    }
  } finally {
    loading.value = false;
  }
};

const goReceipt = () => {
  if (!query.noticeNo) {
    ElMessage.warning("请先选择返修通知单");
    return;
  }
  sessionStorage.setItem(NOTICE_CACHE_KEY, query.noticeNo);
  router.push({
    path: "/m/receipt/scan",
    query: {
      mode: "repair",
      noticeNo: query.noticeNo
    }
  });
};

onMounted(() => {
  const fromQuery = String(route.query.noticeNo || "").trim();
  const fromCache = String(sessionStorage.getItem(NOTICE_CACHE_KEY) || "").trim();
  query.noticeNo = fromQuery || fromCache || "";
  query.keyword = query.noticeNo;
  loadNotices();
});
</script>

<style scoped>
.mobile-repair-receipt { padding: 12px; min-height: 100vh; background: #f5f7fa; }
.header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.title { font-size: 20px; font-weight: 700; }
.tip { margin-top: 8px; color: #909399; font-size: 12px; }
.actions { margin-top: 12px; display: flex; justify-content: space-between; }
.mb8 { margin-top: 0; margin-bottom: 8px; justify-content: flex-end; }
.notice-list { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
.notice-item { border: 1px solid #ebeef5; border-radius: 8px; padding: 8px; cursor: pointer; }
.notice-item.active { border-color: #409eff; background: #ecf5ff; }
.notice-main { font-weight: 600; }
.notice-sub { margin-top: 4px; color: #909399; font-size: 12px; }
</style>
