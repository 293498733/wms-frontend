import { reactive, ref, toRefs } from "vue";
import {
  listReturnNotice,
  delReturnNotice,
  submitReturnNotice,
  confirmReturnNotice,
  voidReturnNotice
} from "@/api/wms/returnNotice";

import useUserStore from "@/store/modules/user";

const userStore = useUserStore();

function normalizePageParams(queryParamsRef) {
  const allowedPageSizes = [10, 20, 30, 50];
  const page = Number(queryParamsRef.pageNum ?? 1);
  const limit = Number(queryParamsRef.pageSize ?? 10);

  queryParamsRef.pageNum = Number.isFinite(page) && page > 0 ? page : 1;
  queryParamsRef.pageSize = allowedPageSizes.includes(limit) ? limit : 10;
}

export default function useReturnNotice(proxy) {
  const open = ref(false);
  const title = ref("");
  const loading = ref(false);
  const buttonLoading = ref(false);
  const showSearch = ref(true);
  const total = ref(0);
  const noticeList = ref([]);
  const listRequestSeq = ref(0);
  const dialogMode = ref("add");
  const dialogEditId = ref(null);

  const data = reactive({
    queryParams: {
      pageNum: 1,
      pageSize: 10,
      returnNoticeNo: undefined,
      repairNoticeId: undefined,
      status: undefined
    },
    form: {},
    rules: {
      returnNoticeNo: [{ required: true, message: "返回通知单号不能为空", trigger: "blur" }],
      repairNoticeId: [{ required: true, message: "返修通知单ID不能为空", trigger: "blur" }]
    }
  });

  const { queryParams, form, rules } = toRefs(data);

  function getList() {
    normalizePageParams(queryParams.value);
    const requestSeq = ++listRequestSeq.value;
    loading.value = true;
    listReturnNotice({ ...queryParams.value })
      .then((response) => {
        if (requestSeq !== listRequestSeq.value) return;
        noticeList.value = response.rows || [];
        total.value = response.total || 0;
      })
      .finally(() => {
        if (requestSeq !== listRequestSeq.value) return;
        loading.value = false;
      });
  }

  function handleQuery(nextQuery = {}) {
    if (nextQuery && typeof nextQuery === "object") {
      queryParams.value = {
        ...queryParams.value,
        ...nextQuery
      };
    }
    queryParams.value.pageNum = 1;
    getList();
  }

  function resetQuery() {
    queryParams.value = {
      pageNum: 1,
      pageSize: 10,
      returnNoticeNo: undefined,
      repairNoticeId: undefined,
      status: undefined
    };
    handleQuery();
  }

  function handlePageChange(pageInfo = {}) {
    const allowedPageSizes = [10, 20, 30, 50];
    const page = Number(pageInfo.page ?? queryParams.value.pageNum ?? 1);
    const limit = Number(pageInfo.limit ?? queryParams.value.pageSize ?? 10);

    queryParams.value.pageNum = Number.isFinite(page) && page > 0 ? page : 1;
    queryParams.value.pageSize = allowedPageSizes.includes(limit) ? limit : 10;

    getList();
  }

  function cancel() {
    open.value = false;
  }

  /**
   * 新增 — 打开弹窗（空表单）
   */
  function handleAdd() {
    dialogMode.value = "add";
    dialogEditId.value = null;
    title.value = "新增返回确认单";
    open.value = true;
  }

  /**
   * 编辑 — 打开弹窗（加载数据）
   */
  function handleUpdate(row) {
    const id = row?.id;
    if (!id) return;
    dialogMode.value = "edit";
    dialogEditId.value = id;
    title.value = "编辑返回确认单";
    open.value = true;
  }

  /**
   * 查看 — 打开弹窗（只读模式）
   */
  function handleView(row) {
    const id = row?.id;
    if (!id) return;
    dialogMode.value = "view";
    dialogEditId.value = id;
    title.value = `查看返回确认单【${row.returnNoticeNo || id}】`;
    open.value = true;
  }

  /**
   * 弹窗操作成功后刷新列表
   */
  function handleDialogSuccess() {
    getList();
  }

  function handleDelete(row) {
    const id = row?.id;
    if (!id) return;

    proxy.$modal
      .confirm(`是否确认删除返回确认单【${row.returnNoticeNo || id}】？`)
      .then(() => {
        loading.value = true;
        return delReturnNotice(id);
      })
      .then(() => {
        proxy.$modal.msgSuccess("删除成功");
        getList();
      })
      .catch(() => {})
      .finally(() => {
        loading.value = false;
      });
  }

  function handleSubmit(row) {
    const id = row?.id;
    if (!id) return;

    proxy.$modal
      .confirm(`是否确认提交返回确认单【${row.returnNoticeNo || id}】？`)
      .then(() => {
        loading.value = true;
        return submitReturnNotice({ id });
      })
      .then(() => {
        proxy.$modal.msgSuccess("提交成功");
        getList();
      })
      .catch(() => {})
      .finally(() => {
        loading.value = false;
      });
  }

  function handleConfirm(row) {
    const id = row?.id;
    if (!id) return;

    proxy.$modal
      .confirm(`是否确认出库返回确认单【${row.returnNoticeNo || id}】？`)
      .then(() => {
        loading.value = true;
        return confirmReturnNotice(id);
      })
      .then(() => {
        proxy.$modal.msgSuccess("确认出库成功");
        getList();
      })
      .catch(() => {})
      .finally(() => {
        loading.value = false;
      });
  }

  function handleVoid(row) {
    const id = row?.id;
    if (!id) return;

    proxy.$modal
      .confirm(`是否确认作废返回确认单【${row.returnNoticeNo || id}】？`)
      .then(() => {
        loading.value = true;
        return voidReturnNotice(id);
      })
      .then(() => {
        proxy.$modal.msgSuccess("作废成功");
        getList();
      })
      .catch(() => {})
      .finally(() => {
        loading.value = false;
      });
  }

  function isDraft(status) {
    return String(status || "") === "0";
  }

  function isSubmitted(status) {
    return String(status || "") === "2";
  }

  function isShipped(status) {
    return String(status || "") === "3";
  }

  function isVoid(status) {
    return String(status || "") === "9";
  }

  function isApplicant(row) {
    return String(row?.createBy || "") === String(userStore.id || "");
  }

  function canEdit(row) {
    return isDraft(row?.status) && isApplicant(row);
  }

  function canDelete(row) {
    return isDraft(row?.status) && isApplicant(row);
  }

  function canSubmit(row) {
    return isDraft(row?.status) && isApplicant(row);
  }

  function canConfirm(row) {
    return isSubmitted(row?.status) && isApplicant(row);
  }

  function canVoid(row) {
    return isSubmitted(row?.status) && isApplicant(row);
  }

  getList();

  return {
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
    cancel,
    isDraft,
    isSubmitted,
    isShipped,
    isVoid,
    isApplicant,
    canEdit,
    canDelete,
    canSubmit,
    canConfirm,
    canVoid
  };
}
