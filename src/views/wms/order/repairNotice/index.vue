<template>
  <div class="app-container">
    <el-card>
      <RepairNoticeQuery
        ref="queryComponentRef"
        v-model:queryParams="queryParams"
        :show-search="showSearch"
        :status-options="wms_repair_notice_status"
        :handover-status-options="wms_repair_handover_status"
        @search="handleQuery"
        @reset="resetQuery"
      />
    </el-card>

    <el-card class="mt20">
      <RepairNoticeTable
        :loading="loading"
        :notice-list="noticeList"
        :total="total"
        :query-params="queryParams"
        :show-search="showSearch"
        :status-options="wms_repair_notice_status"
        :handover-status-options="wms_repair_handover_status"
        :can-edit="canEdit"
        :can-delete="canDelete"
        :can-submit="canSubmit"
        :can-start-process="canStartProcess"
        @add="handleAdd"
        @edit="handleUpdate"
        @view="handleView"
        @delete="handleDelete"
        @export="handleExport"
        @start-process="handleStartProcess"
        @queryTable="getList"
        @page-change="handlePageChange"
        @update:showSearch="showSearch = $event"
      />
    </el-card>

    <RepairNoticeDialog
      ref="dialogRef"
      v-model:open="open"
      :title="title"
      :form="form"
      :rules="rules"
      :button-loading="buttonLoading"
      :status-options="wms_repair_notice_status"
      :handover-status-options="wms_repair_handover_status"
      @save-draft="saveDraft"
      @submit-process="submitProcess"
      @cancel="cancel"
    />

    <RepairNoticeCheckDialog
      v-model:open="checkDialogOpen"
      :check-detail="checkDetailData"
      @confirm="handleCheckConfirm"
      @reject="handleCheckReject"
    />
  </div>
</template>

<script setup name="RepairNotice">
import { getCurrentInstance } from "vue";
import RepairNoticeQuery from "./components/RepairNoticeQuery.vue";
import RepairNoticeTable from "./components/RepairNoticeTable.vue";
import RepairNoticeDialog from "./components/RepairNoticeDialog.vue";
import RepairNoticeCheckDialog from "./components/RepairNoticeCheckDialog.vue";
import useRepairNotice from "./useRepairNotice";

const { proxy } = getCurrentInstance();

const {
  wms_repair_notice_status,
  wms_repair_handover_status
} = proxy.useDict("wms_repair_notice_status", "wms_repair_handover_status");

const {
  open,
  title,
  loading,
  buttonLoading,
  showSearch,
  total,
  noticeList,
  queryParams,
  form,
  rules,
  getList,
  handleQuery,
  handlePageChange,
  resetQuery,
  handleAdd,
  handleUpdate,
  handleView,
  handleDelete,
  handleExport,
  saveDraft,
  submitProcess,
  handleStartProcess,
  cancel,
  canEdit,
  canDelete,
  canSubmit,
  canStartProcess,
  checkDialogOpen,
  checkDetailData,
  handleCheckConfirm,
  handleCheckReject
} = useRepairNotice(proxy);
</script>
