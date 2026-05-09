import request from '@/utils/request'

// 查询省级列表
export function listProvince() {
  return request({
    url: '/system/region/province/list',
    method: 'get'
  })
}

// 根据父编码查询子级列表
export function listRegionChildren(parentCode) {
  return request({
    url: '/system/region/children/' + parentCode,
    method: 'get'
  })
}

// 根据编码查询详情
export function getRegion(code) {
  return request({
    url: '/system/region/' + code,
    method: 'get'
  })
}
