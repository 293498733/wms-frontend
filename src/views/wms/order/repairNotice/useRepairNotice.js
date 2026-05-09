import { reactive, ref, toRefs } from "vue";
import {
  listNotice,
  getNotice,
  delNotice,
  saveDraftNotice,
  submitRepairNotice,
  startProcessNotice,
  confirmCheck,
  rejectCheck
} from "@/api/wms/repairNotice";

import useUserStore from "@/store/modules/user";

const userStore = useUserStore();

function normalizeFaultyDetail(detail = {}, index = 0) {
  const itemInfo = detail.item || {};
  const skuInfo = detail.itemSku || {};
  const itemId = detail.itemId ?? detail.id ?? itemInfo.id ?? null;
  const itemCode = detail.itemCode ?? itemInfo.itemCode ?? "";
  const itemName = detail.itemName ?? itemInfo.itemName ?? "";
  const itemCategory = detail.itemCategory ?? itemInfo.itemCategory ?? null;
  const itemCategoryName = detail.itemCategoryName ?? detail.faultyDeviceTypeName ?? "";
  const itemBrand = detail.itemBrand ?? itemInfo.itemBrand ?? null;
  const itemBrandName = detail.itemBrandName ?? "";
  const skuId = detail.skuId ?? skuInfo.id ?? detail.id ?? null;
  const skuName = detail.skuName ?? skuInfo.skuName ?? "";
  const skuCode = detail.skuCode ?? skuInfo.skuCode ?? "";
  const barcode = detail.barcode ?? skuInfo.barcode ?? "";

  return {
    itemId,
    itemCode,
    itemName,
    itemCategory,
    itemCategoryName,
    itemBrand,
    itemBrandName,
    skuId,
    skuName,
    skuCode,
    barcode,
    _detailKey: String(skuId ?? itemId ?? skuCode ?? itemCode ?? `${index}`)
  };
}

function normalizeFaultyDetails(formData = {}) {
  const rawList = Array.isArray(formData.faultyDeviceDetailList)
    ? formData.faultyDeviceDetailList
    : [];

  if (rawList.length) {
    return rawList.map((detail, index) => normalizeFaultyDetail(detail, index));
  }

  return [];
}

function buildSubmitPayload(formData = {}) {
  const details = normalizeFaultyDetails(formData);
  const relationDetails = details
    .map((detail) => ({ skuId: detail.skuId ?? null }))
    .filter((detail) => detail.skuId);

  return {
    ...formData,
    repairContactId: null,
    returnContactId: null,
    faultyDeviceDetailList: relationDetails
  };
}

export default function useRepairNotice(proxy) {
  const open = ref(false);
  const title = ref("");
  const loading = ref(false);
  const buttonLoading = ref(false);
  const showSearch = ref(true);
  const total = ref(0);
  const noticeList = ref([]);
  const listRequestSeq = ref(0);
  const checkDialogOpen = ref(false);
  const checkDetailData = ref(null);
  const currentNoticeId = ref(null);

  const data = reactive({
    queryParams: {
      pageNum: 1,
      pageSize: 10,
      noticeNo: undefined,
      projectPackageCode: undefined,
      applicantName: undefined,
      logisticsNo: undefined,
      sendRepairDate: undefined,
      shippedDate: undefined,
      handoverStatus: undefined,
      status: undefined
    },
    form: {},
    rules: {
      deviceSource: [{ required: true, message: "设备来源不能为空", trigger: "change" }],
      applicantId: [{ required: true, message: "送修人ID不能为空", trigger: "blur" }],
      applicantName: [{ required: true, message: "送修人姓名不能为空", trigger: "blur" }],
      applicantDeptId: [{ required: true, message: "发起机构不能为空", trigger: "change" }],
      applicantDeptName: [{ required: true, message: "发起机构不能为空", trigger: "change" }],
      handlerDeptId: [{ required: true, message: "处理机构不能为空", trigger: "change" }],
      handlerDeptName: [{ required: true, message: "处理机构不能为空", trigger: "change" }],
      provinceCode: [{ required: true, message: "省不能为空", trigger: "change" }],
      provinceName: [{ required: true, message: "省不能为空", trigger: "change" }],
      cityCode: [{ required: true, message: "市不能为空", trigger: "change" }],
      cityName: [{ required: true, message: "市不能为空", trigger: "change" }],
      districtCode: [{ required: true, message: "区县不能为空", trigger: "change" }],
      districtName: [{ required: true, message: "区县不能为空", trigger: "change" }],
      projectPackageCode: [{ required: true, message: "项目包编码不能为空", trigger: "blur" }],
      logisticsCompany: [{ required: true, message: "物流单位不能为空", trigger: "blur" }],
      logisticsNo: [{ required: true, message: "物流单号不能为空", trigger: "blur" }],
      repairContactName: [{ required: true, message: "寄修联系人不能为空", trigger: "blur" }],
      repairContactPhone: [{ required: true, message: "寄修联系人电话不能为空", trigger: "blur" }],
      repairAddress: [{ required: true, message: "寄修地址不能为空", trigger: "blur" }],
      returnContactName: [{ required: true, message: "回寄联系人不能为空", trigger: "blur" }],
      returnContactPhone: [{ required: true, message: "回寄联系人电话不能为空", trigger: "blur" }],
      returnAddress: [{ required: true, message: "回寄地址不能为空", trigger: "blur" }],
      sendRepairDate: [{ required: true, message: "送修日期不能为空", trigger: "change" }],
      faultyDeviceDetailList: [
        {
          validator: (_, value, callback) => {
            const details = Array.isArray(value) ? value : [];
            if (!details.length) {
              callback(new Error("请至少选择一条故障件设备明细"));
              return;
            }

            const invalidDetail = details.find((detail) => !detail?.skuId);
            if (invalidDetail) {
              callback(new Error("故障件明细需包含有效SKU"));
              return;
            }
            callback();
          },
          trigger: "change"
        }
      ],
      shippedDate: [{ required: true, message: "寄出日期不能为空", trigger: "change" }]
    }
  });

  const { queryParams, form, rules } = toRefs(data);

  function normalizePageParams(pageInfo = {}) {
    const allowedPageSizes = [10, 20, 30, 50];
    const page = Number(pageInfo.page ?? queryParams.value.pageNum ?? 1);
    const limit = Number(pageInfo.limit ?? queryParams.value.pageSize ?? 10);

    queryParams.value.pageNum = Number.isFinite(page) && page > 0 ? page : 1;
    queryParams.value.pageSize = allowedPageSizes.includes(limit) ? limit : 10;
  }

  function getList() {
    normalizePageParams();
    const requestSeq = ++listRequestSeq.value;
    loading.value = true;
    listNotice({...queryParams.value})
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

  function resetFormData() {
    form.value = {
      id: null,
      noticeNo: null,
      applicantId: userStore.id,
      applicantName: userStore.nickName,
      applicantDeptId: userStore.deptId,
      applicantDeptName: userStore.deptName,
      handlerId: null,
      handlerName: null,
      handlerDeptId: null,
      handlerDeptName: null,
      provinceCode: null,
      provinceName: null,
      cityCode: null,
      cityName: null,
      districtCode: null,
      districtName: null,
      deviceSource: null,
      projectPackageCode: null,
      logisticsCompany: null,
      logisticsNo: null,
      freight: null,
      repairContactId: null,
      repairContactName: null,
      repairContactPhone: null,
      repairAddress: null,
      returnContactId: null,
      returnContactName: null,
      returnContactPhone: null,
      returnAddress: null,
      faultyDeviceType: null,
      faultyDeviceName: null,
      faultyDeviceBrand: null,
      faultyDeviceModel: null,
      faultyDeviceDetailList: [],
      sendRepairDate: null,
      shippedDate: null,
      handoverStatus: "0",
      status: "0",
      handoverRemark: null,
      remark: null
    };
  }

  function cancel() {
    open.value = false;
    resetFormData();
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

  function handlePageChange(pageInfo = {}) {
    normalizePageParams(pageInfo);
    getList();
  }

  function resetQuery() {
    queryParams.value = {
      pageNum: 1,
      pageSize: 10,
      noticeNo: undefined,
      projectPackageCode: undefined,
      applicantName: undefined,
      logisticsNo: undefined,
      sendRepairDate: undefined,
      shippedDate: undefined,
      handoverStatus: undefined,
      status: undefined
    };
    handleQuery();
  }

  function handleAdd() {
    resetFormData();
    open.value = true;
    title.value = "新增返修通知单";
  }

  function handleUpdate(row) {
    const id = row?.id;
    if (!id) return;

    resetFormData();
    getNotice(id).then((response) => {
      const formData = response.data || {};
      form.value = {
        ...formData,
        faultyDeviceDetailList: normalizeFaultyDetails(formData)
      };
      open.value = true;
      title.value = "编辑返修通知单";
    });
  }

  function handleView(row) {
    const id = row?.id;
    if (!id) return;

    resetFormData();
    getNotice(id).then((response) => {
      const formData = response.data || {};
      form.value = {
        ...formData,
        faultyDeviceDetailList: normalizeFaultyDetails(formData)
      };
      open.value = true;
      title.value = "查看返修通知单";
    });
  }

  function handleDelete(row) {
    const id = row?.id;
    if (!id) return;

    proxy.$modal
      .confirm(`是否确认删除返修通知单【${row.noticeNo || id}】？`)
      .then(() => {
        loading.value = true;
        return delNotice(id);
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

  function handleExport() {
    proxy.download(
      "wms/RepairNotice/export",
      { ...queryParams.value },
      `返修通知单_${new Date().getTime()}.xlsx`
    );
  }

  function isDraftStatus(status) {
    return String(status || "0") === "0" || String(status || "0") === "1";
  }

  function isSubmittedStatus(status) {
    return String(status || "") === "2";
  }

  function isProcessingStatus(status) {
    return String(status || "") === "3";
  }

  function isFinishedStatus(status) {
    return String(status || "") === "5";
  }

  function isApplicant(row) {
    return String(row?.applicantId || "") === String(userStore.id || "");
  }

  function isHandlerDeptUser(row) {
    return String(row?.handlerDeptId || "") === String(userStore.deptId || "");
  }

  function canEdit(row) {
    return isDraftStatus(row?.status) && isApplicant(row);
  }

  function canDelete(row) {
    return isDraftStatus(row?.status) && isApplicant(row);
  }

  function canSubmit(row) {
    return isDraftStatus(row?.status) && isApplicant(row);
  }

  function canStartProcess(row) {
    return isSubmittedStatus(row?.status) && isHandlerDeptUser(row);
  }

  function validateForDraft(formRef, callback) {
    if (!formRef) return;
    callback(true);
  }

  function validateForSubmit(formRef, callback) {
    if (!formRef) return;
    formRef.validate((valid) => {
      callback(valid);
    });
  }

  function saveDraft({ formRef, formData }) {
    validateForDraft(formRef, (valid) => {
      if (!valid) return;

      buttonLoading.value = true;

      const payload = buildSubmitPayload({
        ...formData,
        status: "0",
        handoverStatus: "0"
      });

      saveDraftNotice(payload)
        .then(() => {
          proxy.$modal.msgSuccess(payload.id ? "暂存成功" : "新增草稿成功");
          open.value = false;
          getList();
        })
        .finally(() => {
          buttonLoading.value = false;
        });
    });
  }

  function submitProcess({ formRef, formData }) {
    validateForSubmit(formRef, (valid) => {
      if (!valid) return;

      buttonLoading.value = true;

      const payload = buildSubmitPayload({
        ...formData,
        status: "2",
        handoverStatus: "1"
      });

      submitRepairNotice(payload)
        .then(() => {
          proxy.$modal.msgSuccess("提交处理成功");
          open.value = false;
          getList();
        })
        .finally(() => {
          buttonLoading.value = false;
        });
    });
  }

  function handleStartProcess(row) {
    const id = row?.id;
    if (!id) return;

    proxy.$modal
      .confirm(`是否确认开始处理返修通知单【${row.noticeNo || id}】？`)
      .then(() => {
        loading.value = true;
        return startProcessNotice(id);
      })
      .then((res) => {
        currentNoticeId.value = id;
        checkDetailData.value = res.data;
        checkDialogOpen.value = true;
        getList();
      })
      .catch(() => {})
      .finally(() => {
        loading.value = false;
      });
  }

  function handleCheckConfirm({ warehouseId, details }, done) {
    confirmCheck(currentNoticeId.value, { warehouseId, details })
      .then((res) => {
        proxy.$modal.msgSuccess("核对通过，入库完成");
        checkDialogOpen.value = false;
        getList();
      })
      .catch(() => {})
      .finally(() => {
        if (typeof done === "function") done();
      });
  }

  function handleCheckReject(rejectReason, done) {
    rejectCheck(currentNoticeId.value, { rejectReason })
      .then(() => {
        proxy.$modal.msgSuccess("已退回");
        checkDialogOpen.value = false;
        getList();
      })
      .catch(() => {})
      .finally(() => {
        if (typeof done === "function") done();
      });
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
    isDraftStatus,
    isSubmittedStatus,
    isProcessingStatus,
    isFinishedStatus,
    isApplicant,
    isHandlerDeptUser,
    canEdit,
    canDelete,
    canSubmit,
    canStartProcess,
    checkDialogOpen,
    checkDetailData,
    handleCheckConfirm,
    handleCheckReject
  };
}
