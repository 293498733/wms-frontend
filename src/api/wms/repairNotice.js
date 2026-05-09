import request from "@/utils/request";

// 查询列表
export function listNotice(query) {
  return request({
    url: "/wms/RepairNotice/list",
    method: "get",
    params: query
  });
}

// 入库单选择返修通知单（仅当前机构且已提交）
export function listReceiptSelectableNotice(query) {
  return request({
    url: "/wms/RepairNotice/receiptSelectList",
    method: "get",
    params: query
  });
}

// 查询详情
export function getNotice(id) {
  return request({
    url: `/wms/RepairNotice/${id}`,
    method: "get"
  });
}

// 新增
export function addNotice(data) {
  return request({
    url: "/wms/RepairNotice",
    method: "post",
    data
  });
}

// 修改
export function updateNotice(data) {
  return request({
    url: "/wms/RepairNotice",
    method: "put",
    data
  });
}

// 删除
export function delNotice(id) {
  return request({
    url: `/wms/RepairNotice/${id}`,
    method: "delete"
  });
}

// 暂存
export function saveDraftNotice(data) {
  return request({
    url: "/wms/RepairNotice/draft",
    method: "post",
    data
  });
}

// 提交处理
export function submitRepairNotice(data) {
  return request({
    url: "/wms/RepairNotice/submit",
    method: "post",
    data
  });
}

// 移动端轻量提交
export function submitRepairNoticeMobile(data) {
  return request({
    url: "/wms/RepairNotice/mobileSubmit",
    method: "post",
    data
  });
}

// 开始处理
export function startProcessNotice(id) {
  return request({
    url: `/wms/RepairNotice/startProcess/${id}`,
    method: "post"
  });
}

// 核对通过-自动创建入库单草稿
export function confirmCheck(noticeId, data) {
  return request({
    url: `/wms/RepairNotice/confirmCheck/${noticeId}`,
    method: "post",
    data
  });
}

// 核对退回
export function rejectCheck(noticeId, data) {
  return request({
    url: `/wms/RepairNotice/rejectCheck/${noticeId}`,
    method: "post",
    data
  });
}
