import request from '@/utils/request'

/**
 * 查询物品列表（原接口保留）
 */
export function listItemSkuPage(query) {
  return request({
    url: '/wms/itemSku/list',
    method: 'get',
    params: query
  })
}

/**
 * 根据规格型号分页查询物品列表
 */
export function pageItemSkuByItemId(query) {
  return request({
    url: '/wms/itemSku/pageByItemId',
    method: 'get',
    params: query
  })
}

/**
 * 根据规格型号分页查询返修通知单可选物品（排除其他通知单已选）
 */
export function pageItemSkuByItemIdForRepairNotice(query) {
  return request({
    url: '/wms/itemSku/pageByItemIdForRepairNotice',
    method: 'get',
    params: query
  })
}

export function listItemSku(query) {
  return request({
    url: '/wms/itemSku/listNoPage',
    method: 'get',
    params: query
  })
}

export function ItemWithSkuVoList(query) {
  return request({
    url: '/wms/itemSku/ItemWithSkuVo',
    method: 'get',
    params: query
  })
}

export function getItemSku(id) {
  return request({
    url: '/wms/itemSku/' + id,
    method: 'get'
  })
}

export function addItemSku(data) {
  return request({
    url: '/wms/itemSku',
    method: 'post',
    data: data
  })
}

export function updateItemSku(data) {
  return request({
    url: '/wms/itemSku',
    method: 'put',
    data: data
  })
}

export function delItemSku(id) {
  return request({
    url: '/wms/itemSku/' + id,
    method: 'delete'
  })
}
