<template>
  <div class="app-container">
    <el-card>
      <ReturnNoticeQuery
        ref="queryComponentRef"
        v-model:queryParams="queryParams"
        :show-search="showSearch"
        :status-options="return_notice_status"
        @search="handleQuery"
        @reset="resetQuery"
      />
    </el-card>

    <el-card class="mt20">
      <ReturnNoticeTable
        :loading="loading"
        :notice-list="noticeList"
        :total="total"
        :query-params="queryParams"
        :show-search="showSearch"
        :status-options="return_notice_status"
        :can-edit="canEdit"
        :can-delete="canDelete"
        :can-submit="canSubmit"
        :can-confirm="canConfirm"
        :can-void="canVoid"
        @add="handleAdd"
        @edit="handleUpdate"
        @view="handleView"
        @delete="handleDelete"
        @export="handleExport"
        @submit="handleSubmit"
        @confirm="handleConfirm"
        @void="handleVoid"
        @queryTable="getList"
        @page-change="handlePageChange"
        @update:showSearch="showSearch = $event"
      />
    </el-card>

    <ReturnNoticeDialog
      v-model:open="open"
      :title="title"
      :mode="dialogMode"
      :edit-id="dialogEditId"
      @success="handleDialogSuccess"
    />
  </div>
</template>

<script setup name="ReturnNotice">
import { getCurrentInstance } from "vue";
import ReturnNoticeQuery from "./components/ReturnNoticeQuery.vue";
import ReturnNoticeTable from "./components/ReturnNoticeTable.vue";
import ReturnNoticeDialog from "./components/ReturnNoticeDialog.vue";
import useReturnNotice from "./useReturnNotice";

const { proxy } = getCurrentInstance();

const { return_notice_status } = proxy.useDict("return_notice_status");

const {
  open,
  title,
  loading,
  showSearch,
  total,
  noticeList,
  queryParams,
  dialogMode,
  dialogEditId,
  getList,
  handleQuery,
  handlePageChange,
  resetQuery,
  handleAdd,
  handleUpdate,
  handleView,
  handleDelete,
  handleSubmit,
  handleConfirm,
  handleVoid,
  handleDialogSuccess,
  canEdit,
  canDelete,
  canSubmit,
  canConfirm,
  canVoid
} = useReturnNotice(proxy);

function handleExport() {
  proxy.download(
    "wms/ReturnNotice/export",
    { ...queryParams.value },
    `返回确认单_${new Date().getTime()}.xlsx`
  );
}
</script>
