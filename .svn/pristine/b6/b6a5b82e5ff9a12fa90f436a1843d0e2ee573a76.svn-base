import request from '@/utils/request'

export function listItemSkuQrPre(query) {
  return request({
    url: '/wms/itemSkuQrPre/list',
    method: 'get',
    params: query
  })
}

export function listItemSkuQrPreNoPage(query) {
  return request({
    url: '/wms/itemSkuQrPre/listNoPage',
    method: 'get',
    params: query
  })
}

export function getItemSkuQrPreByCode(preCode) {
  return request({
    url: '/wms/itemSkuQrPre/code/' + encodeURIComponent(preCode),
    method: 'get'
  })
}

export function generateItemSkuQrPre(data) {
  return request({
    url: '/wms/itemSkuQrPre/generate',
    method: 'post',
    data
  })
}

export function cancelItemSkuQrPreBatch(batchNo) {
  return request({
    url: '/wms/itemSkuQrPre/cancel/' + batchNo,
    method: 'put'
  })
}

export function expireItemSkuQrPre() {
  return request({
    url: '/wms/itemSkuQrPre/expire',
    method: 'put'
  })
}

export function cleanItemSkuQrPreHistory(retentionDays = 180) {
  return request({
    url: '/wms/itemSkuQrPre/clean',
    method: 'delete',
    params: { retentionDays }
  })
}
