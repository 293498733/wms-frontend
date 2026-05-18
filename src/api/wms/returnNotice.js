import request from "@/utils/request";

// 查询返回通知单列表
export function listReturnNotice(query) {
  return request({
    url: "/wms/ReturnNotice/list",
    method: "get",
    params: query
  });
}

// 获取返回通知单详情
export function getReturnNotice(id) {
  return request({
    url: `/wms/ReturnNotice/${id}`,
    method: "get"
  });
}

// 新增返回通知单（保存草稿）
export function addReturnNotice(data) {
  return request({
    url: "/wms/ReturnNotice",
    method: "post",
    data
  });
}

// 编辑返回通知单
export function updateReturnNotice(data) {
  return request({
    url: "/wms/ReturnNotice",
    method: "put",
    data
  });
}

// 删除返回通知单
export function delReturnNotice(ids) {
  return request({
    url: `/wms/ReturnNotice/${ids}`,
    method: "delete"
  });
}

// 提交返回通知单
export function submitReturnNotice(data) {
  return request({
    url: "/wms/ReturnNotice/submit",
    method: "post",
    data
  });
}

// 确认出库
export function confirmReturnNotice(id) {
  return request({
    url: `/wms/ReturnNotice/confirm/${id}`,
    method: "post"
  });
}

// 作废返回通知单
export function voidReturnNotice(id) {
  return request({
    url: `/wms/ReturnNotice/void/${id}`,
    method: "post"
  });
}

// 获取返修通知单可返回 SKU 列表
export function listReturnableSkus(repairNoticeId) {
  return request({
    url: `/wms/ReturnNotice/returnableSkus/${repairNoticeId}`,
    method: "get"
  });
}

/*
## Key Decisions
- 使用 export function 命名导出，与 repairNotice.js 风格一致
- 路径使用模板字符串拼接待路径参数，遵循现有约定
- 函数命名采用 {verb}{DomainName} 驼峰格式，与后端 Controller 路由语义对齐
- 删除接口参数名 ids（复数），与后端 @PathVariable Long[] ids 对应，支持批量删除
- 所有 POST/PUT 请求通过 data 字段传参，GET/DELETE 通过路径模板传参
- 确认出库/作废接口仅需 id，无请求体，使用 POST 方法匹配后端
*/
