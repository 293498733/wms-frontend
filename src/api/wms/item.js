import request from '@/utils/request'

/**
 * 查询规格型号列表
 */
export function listItemPage(query) {
  return request({
    url: '/wms/item/list',
    method: 'get',
    params: query
  })
}

export function listItem(query) {
  return request({
    url: '/wms/item/listNoPage',
    method: 'get',
    params: query
  })
}

export function getItem(id) {
  return request({
    url: '/wms/item/' + id,
    method: 'get'
  })
}

export function addItem(data) {
  return request({
    url: '/wms/item',
    method: 'post',
    data: data
  })
}

export function updateItem(data) {
  return request({
    url: '/wms/item',
    method: 'put',
    data: data
  })
}

export function delItem(id) {
  return request({
    url: '/wms/item/' + id,
    method: 'delete'
  })
}
