<template>
  <div class="app-container home">
    <div class="station-top">
      <el-row :gutter="12" class="mt5">
        <el-col :span="6">
          <div class="top-item-box item-box-one" style="display: flex;">
            <div style="flex:2;height:100%;">
              <div>入库</div>
              <div style="text-align:center;margin-top:30px;"><span style="font-size:26px;font-weight:bold;">{{ receiptStats.total }}</span>
              </div>
            </div>
            <div style="flex:3;display: flex;flex-direction:column;justify-content:space-evenly">
              <div>待入库：{{ receiptStats.pending }}</div>
              <div>待质检：{{ receiptStats.inspecting }}</div>
              <div>待上架：{{ receiptStats.shelving }}</div>
              <div>待完成：{{ receiptStats.completing }}</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="top-item-box item-box-two" style="display: flex;">
            <div style="flex:2;height:100%;">
              <div>出库</div>
              <div style="text-align:center;margin-top:30px;"><span style="font-size:26px;font-weight:bold;"
              >{{ shipmentStats.total }}</span></div>
            </div>
            <div style="flex:3;display: flex;flex-direction:column;justify-content:space-evenly">
              <div>待配货：{{ shipmentStats.allocating }}</div>
              <div>待波次：{{ shipmentStats.waving }}</div>
              <div>待拣货：{{ shipmentStats.picking }}</div>
              <div>待出库：{{ shipmentStats.shipping }}</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="top-item-box item-box-three" style="display: flex;">
            <div style="flex:2;height:100%;">
              <div>其他</div>
              <div style="text-align:center;margin-top:30px;"><span style="font-size:26px;font-weight:bold;"
              >{{ otherStats.total }}</span></div>
            </div>
            <div style="flex:3;display: flex;flex-direction:column;justify-content:space-evenly">
              <div>待截单：{{ otherStats.cutting }}</div>
              <div>异常单：{{ otherStats.abnormal }}</div>
              <div>今日到货：{{ otherStats.arrival }}</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="top-item-box item-box-four" style="display: flex;">
            <div style="flex:2;height:100%;">
              <div>库存预警</div>
              <div style="text-align:center;margin-top:30px;"><span style="font-size:26px;font-weight:bold;">{{ warningStats.total }}</span>
              </div>
            </div>
            <div style="flex:3;display: flex;flex-direction:column;justify-content:space-evenly">
              <div>松陵仓：{{ warningStats.songlingWarehouse }}</div>
              <div>盛泽仓：{{ warningStats.shengzeWarehouse }}</div>
              <div>园区仓：{{ warningStats.yuanquWarehouse }}</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
    <div class="station-middle">
      <el-row :gutter="12">
        <el-col :span="6">
          <el-card class="box-card" shadow="never">
            <div class="card-title">仓库货物占比</div>
            <div style="height: calc(100% - 30px);">
              <StationPie height="100%" :pieData="warehousePieData"></StationPie>
              <div></div>
            </div>
          </el-card>
        </el-col>
        <el-col :span="18">
          <el-card class="box-card" shadow="never">
            <div style="display:flex;justify-content: space-between;align-items: center;">
              <div class="card-title">入库趋势</div>
              <el-radio-group v-model="tabPosition" @change="dateChange">
                <!-- <el-radio-button label="day">当日</el-radio-button> -->
                <el-radio-button label="month">本月</el-radio-button>
                <el-radio-button label="year">今年</el-radio-button>
              </el-radio-group>
            </div>
            <div style="height: calc(100% - 30px);">
              <StationBar height="100%" :chartData="barChartData" :xName="barXName"/>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    <div class="station-bottom">
      <el-row :gutter="12">
        <el-col :span="6">
          <el-card class="box-card" shadow="never">
            <div class="card-title">近7日销售出库</div>
            <div style="height: calc(100% - 30px);">
              <StationLine height="100%" itemColor="#ee4368" yName="件" :chartData="lineDataOne"/>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="box-card" shadow="never">
            <div class="card-title">近7日领料出库</div>
            <div style="height: calc(100% - 30px);">
              <StationLine height="100%" :chartData="lineDataTwo" yName="件" itemColor="#5470c6"/>
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="box-card" shadow="never">
            <div class="card-title">近7日移库</div>
            <div style="height: calc(100% - 30px);">
              <StationLine height="100%"  :chartData="lineDataThree" yName="件"
                           itemColor="#c58bea"
              />
            </div>
          </el-card>
        </el-col>
        <el-col :span="6">
          <el-card class="box-card" shadow="never">
            <div class="card-title">近7日退货入库</div>
            <div style="height: calc(100% - 30px);">
              <StationLine height="100%" yName="件" :chartData="lineDataFour"
                           itemColor="#c7a428"
              />
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script setup>
import StationPie from './components/StationPie.vue'
import StationLine from './components/StationLine.vue'
import StationBar from './components/StationBar.vue'
import { onMounted, ref } from 'vue'
import moment from 'moment';
import { listInventoryBoard } from '@/api/wms/inventory'
import { listWarehouseNoPage } from '@/api/wms/warehouse'
import { listReceiptOrder } from '@/api/wms/receiptOrder'
import { listShipmentOrder } from '@/api/wms/shipmentOrder'
import { listMovementOrder } from '@/api/wms/movementOrder'

const tabPosition = ref('month')
const warehousePieData = ref([
  { value: 6, name: "苏州园区" },
  { value: 2, name: "常熟冷链仓" },
  { value: 1, name: "吴江仓" },
])

// 顶部统计数据
const receiptStats = ref({
  total: 33,
  pending: 15,
  inspecting: 15,
  shelving: 2,
  completing: 1
})
const shipmentStats = ref({
  total: 20,
  allocating: 5,
  waving: 5,
  picking: 5,
  shipping: 5
})
const otherStats = ref({
  total: 15,
  cutting: 5,
  abnormal: 5,
  arrival: 5
})
const warningStats = ref({
  total: 5,
  songlingWarehouse: 1,
  shengzeWarehouse: 2,
  yuanquWarehouse: 2
})
const barChartData = ref({
  yData: [79, 68, 56, 72, 51, 63, 67, 71, 58, 81, 64, 77, 56, 69]
})
const barXName = ref('日')
const lineDataOne = ref({
  yData: [79, 65, 21, 67, 21, 89, 56],
})
const lineDataTwo = ref({
  yData: [45, 72, 16, 37, 64, 28, 46],
})
const lineDataThree = ref(
  {
    yData: [16, 27, 37, 16, 27, 21, 11],
  }
)
const lineDataFour = ref({
  yData: [134, 107, 94, 173, 37, 143, 86],
})

onMounted((()=>{
  initTime();
  dateChange('month');
  fetchWarehouseData();
  fetchTopStats();
  fetchLineChartData();
}))

// 获取仓库货物占比数据
async function fetchWarehouseData() {
  try {
    // 1. 先获取仓库列表，建立 ID -> 名称的映射
    const warehouseRes = await listWarehouseNoPage({})
    console.log('仓库列表接口返回:', warehouseRes)
    
    if (!warehouseRes || !warehouseRes.data || !Array.isArray(warehouseRes.data) || warehouseRes.data.length === 0) {
      console.warn('仓库列表为空')
      return
    }
    
    // 建立仓库 ID 到名称的映射
    const warehouseMap = new Map()
    warehouseRes.data.forEach(warehouse => {
      warehouseMap.set(warehouse.id, warehouse.warehouseName)
    })
    console.log('仓库映射:', warehouseMap)
    
    // 2. 获取库存数据
    const res = await listInventoryBoard({}, 'warehouse')
    console.log('库存接口返回:', res)
    
    if (res && res.rows && Array.isArray(res.rows)) {
      // 按仓库ID分组统计库存数量
      const warehouseQuantityMap = new Map()
      
      res.rows.forEach(item => {
        const warehouseId = item.warehouseId
        const quantity = parseFloat(item.quantity) || 0
        
        if (warehouseQuantityMap.has(warehouseId)) {
          warehouseQuantityMap.set(warehouseId, warehouseQuantityMap.get(warehouseId) + quantity)
        } else {
          warehouseQuantityMap.set(warehouseId, quantity)
        }
      })
      
      console.log('仓库库存统计:', warehouseQuantityMap)
      
      // 3. 转换为图表需要的格式 (使用仓库名称)
      const chartData = Array.from(warehouseQuantityMap.entries())
        .map(([warehouseId, value]) => ({
          name: warehouseMap.get(warehouseId) || `仓库${warehouseId}`,
          value: Math.round(value * 100) / 100 // 保留2位小数
        }))
        .filter(item => item.value > 0) // 过滤掉库存为0的仓库
      
      console.log('图表数据:', chartData)
      
      if (chartData.length > 0) {
        warehousePieData.value = chartData
        console.log('仓库货物占比数据更新成功:', warehousePieData.value)
      } else {
        console.warn('统计后数据为空，使用默认数据')
      }
    } else {
      console.warn('接口返回数据格式不正确，使用默认数据')
    }
  } catch (error) {
    console.error('获取仓库货物占比数据失败:', error)
    console.log('使用默认数据显示图表')
  }
}

// 获取顶部统计数据
async function fetchTopStats() {
  try {
    // 获取入库单统计
    const receiptRes = await listReceiptOrder({ pageNum: 1, pageSize: 1000 })
    if (receiptRes && receiptRes.rows) {
      const pending = receiptRes.rows.filter(item => item.receiptOrderStatus === 0).length
      const finished = receiptRes.rows.filter(item => item.receiptOrderStatus === 1).length
      receiptStats.value = {
        total: receiptRes.total || 0,
        pending: pending,
        inspecting: Math.floor(pending * 0.5), // 模拟待质检
        shelving: Math.floor(pending * 0.3), // 模拟待上架
        completing: Math.floor(pending * 0.2) // 模拟待完成
      }
    }

    // 获取出库单统计
    const shipmentRes = await listShipmentOrder({ pageNum: 1, pageSize: 1000 })
    if (shipmentRes && shipmentRes.rows) {
      const pending = shipmentRes.rows.filter(item => item.shipmentOrderStatus === 0).length
      shipmentStats.value = {
        total: shipmentRes.total || 0,
        allocating: Math.floor(pending * 0.25), // 模拟待配货
        waving: Math.floor(pending * 0.25), // 模拟待波次
        picking: Math.floor(pending * 0.25), // 模拟待拣货
        shipping: Math.ceil(pending * 0.25) // 模拟待出库
      }
    }

    // 其他统计（暂时使用模拟数据）
    otherStats.value = {
      total: 15,
      cutting: 5,
      abnormal: 5,
      arrival: 5
    }

    // 库存预警（暂时使用模拟数据）
    warningStats.value = {
      total: 5,
      songlingWarehouse: 1,
      shengzeWarehouse: 2,
      yuanquWarehouse: 2
    }

    console.log('顶部统计数据更新成功')
  } catch (error) {
    console.error('获取顶部统计数据失败:', error)
  }
}

// 获取近7日图表数据
async function fetchLineChartData() {
  try {
    // 计算最近7天的日期范围
    const endDate = moment().format('YYYY-MM-DD')
    const startDate = moment().subtract(6, 'days').format('YYYY-MM-DD')
    
    // 获取出库单数据（不传日期过滤，前端自己过滤）
    const shipmentRes = await listShipmentOrder({ 
      pageNum: 1, 
      pageSize: 10000
    })
    
    // 获取入库单数据（不传日期过滤，前端自己过滤）
    const receiptRes = await listReceiptOrder({ 
      pageNum: 1, 
      pageSize: 10000
    })
    
    // 获取移库单数据（不传日期过滤，前端自己过滤）
    const movementRes = await listMovementOrder({ 
      pageNum: 1, 
      pageSize: 10000
    })

    console.log('近7日数据:', { shipmentRes, receiptRes, movementRes })

    // 初始化7天的数据数组
    const lineXData = []
    for(let i = 0; i < 7; i++) {
      lineXData.push(moment().subtract(6-i, 'days').format('MM-DD'))
    }

    // 按日期统计数据（前端过滤近7天）
    const countByDate = (dataList, dateField = 'createTime') => {
      const countMap = new Map()
      lineXData.forEach(date => countMap.set(date, 0))
      
      const startMoment = moment().subtract(6, 'days').startOf('day')
      const endMoment = moment().endOf('day')
      
      if (dataList && dataList.rows) {
        dataList.rows.forEach(item => {
          try {
            if (!item[dateField]) return
            
            const itemMoment = moment(item[dateField])
            // 只统计近7天的数据
            if (itemMoment.isValid() && 
                itemMoment.isSameOrAfter(startMoment) && 
                itemMoment.isSameOrBefore(endMoment)) {
              const date = itemMoment.format('MM-DD')
              if (countMap.has(date)) {
                countMap.set(date, countMap.get(date) + 1)
              }
            }
          } catch (err) {
            console.warn('日期统计出错:', err, item)
          }
        })
      }
      
      return Array.from(countMap.values())
    }

    // 更新各个折线图数据
    lineDataOne.value = {
      xData: lineXData,
      yData: countByDate(shipmentRes) // 销售出库
    }
    
    lineDataTwo.value = {
      xData: lineXData,
      yData: countByDate(shipmentRes) // 领料出库（暂时用相同数据）
    }
    
    lineDataThree.value = {
      xData: lineXData,
      yData: countByDate(movementRes) // 移库
    }
    
    lineDataFour.value = {
      xData: lineXData,
      yData: countByDate(receiptRes) // 退货入库
    }

    console.log('近7日图表数据更新成功')
  } catch (error) {
    console.error('获取近7日图表数据失败:', error)
  }
}

// 时间类型选择 - 入库趋势（统计所有入库单，不区分类型）
async function dateChange(value) {
  try {
    let date = new Date()
    let month = date.getMonth() + 1
    let day = date.getDate()
    let barXData = []
    
    if(value === 'year') {
      // 按月统计本年数据
      const startDate = moment().startOf('year').format('YYYY-MM-DD')
      const endDate = moment().format('YYYY-MM-DD')
      
      // 获取入库单数据（不传日期过滤，前端自己过滤）
      const receiptRes = await listReceiptOrder({ 
        pageNum: 1, 
        pageSize: 10000
      })
      
      console.log('本年入库单数据:', receiptRes)
      
      // 生成月份列表
      for(let i = month - 1; i >= 0; i--) {
        barXData.push(moment().subtract(i, 'months').format('YYYY-MM'))
      }
      
      // 按月统计（前端过滤本年数据，统计入库总量）
      const countMap = new Map()
      barXData.forEach(month => countMap.set(month, 0))
      
      if (receiptRes && receiptRes.rows) {
        receiptRes.rows.forEach(item => {
          try {
            if (!item.createTime) return
            
            const itemDate = moment(item.createTime)
            // 只统计本年的数据
            if (itemDate.isValid() && itemDate.year() === moment().year()) {
              const itemMonth = itemDate.format('YYYY-MM')
              if (countMap.has(itemMonth)) {
                // 累加入库总量（totalQuantity）
                const quantity = parseFloat(item.totalQuantity) || 0
                countMap.set(itemMonth, countMap.get(itemMonth) + quantity)
              }
            }
          } catch (err) {
            console.warn('本年统计出错:', err, item)
          }
        })
      }
      
      barChartData.value = {
        xData: barXData,
        yData: Array.from(countMap.values())
      }
      barXName.value = '月'
      console.log('本年入库趋势:', barChartData.value)
      
    } else {
      // 按日统计本月数据
      const startDate = moment().startOf('month').format('YYYY-MM-DD')
      const endDate = moment().format('YYYY-MM-DD')
      
      // 获取入库单数据（不传日期过滤，前端自己过滤）
      const receiptRes = await listReceiptOrder({ 
        pageNum: 1, 
        pageSize: 10000
      })
      
      console.log('本月入库单数据:', receiptRes)
      
      // 生成日期列表
      for(let i = day - 1; i >= 0; i--) {
        barXData.push(moment().subtract(i, 'days').format('MM-DD'))
      }
      
      // 按日统计（前端过滤本月数据，统计入库总量）
      const countMap = new Map()
      barXData.forEach(date => countMap.set(date, 0))
      
      if (receiptRes && receiptRes.rows) {
        receiptRes.rows.forEach(item => {
          try {
            if (!item.createTime) return
            
            const itemDate = moment(item.createTime)
            // 只统计本月的数据
            if (itemDate.isValid() && 
                itemDate.year() === moment().year() && 
                itemDate.month() === moment().month()) {
              const itemDateStr = itemDate.format('MM-DD')
              if (countMap.has(itemDateStr)) {
                // 累加入库总量（totalQuantity）
                const quantity = parseFloat(item.totalQuantity) || 0
                countMap.set(itemDateStr, countMap.get(itemDateStr) + quantity)
              }
            }
          } catch (err) {
            console.warn('本月统计出错:', err, item)
          }
        })
      }
      
      barChartData.value = {
        xData: barXData,
        yData: Array.from(countMap.values())
      }
      barXName.value = '日'
      console.log('本月入库趋势:', barChartData.value)
    }
    
    console.log('生产入库趋势数据更新成功:', barChartData.value)
  } catch (error) {
    console.error('获取生产入库趋势数据失败:', error)
    // 失败时使用模拟数据
    let date = new Date()
    let month = date.getMonth() + 1
    let day = date.getDate()
    let barXData = []
    let barYData = []
    if(value === 'year') {
      for(let i = 0; i < month; i++) {
        barXData.push(moment().subtract(i, 'months').format('YYYY-MM'))
        barYData.push(Math.floor(Math.random()*(180-120+1))+120)
      }
      barXName.value = '月'
    } else {
      for(let i = 0; i < day; i++) {
        barXData.push(moment().subtract(i, 'days').format('MM-DD'))
        barYData.push(Math.floor(Math.random()*(30-15+1))+15)
      }
      barXName.value = '日'
    }
    barChartData.value = {
      xData: barXData.reverse(),
      yData: barYData
    }
  }
}
// 初始化时间模拟数据
function initTime() {
  let lineXData = []
  for(let i = 0; i < 7; i++) {
    lineXData.push(moment().subtract(i, 'days').format('MM-DD'))
  }
  lineXData = lineXData.reverse()
  lineDataOne.value.xData = lineXData
  lineDataTwo.value.xData = lineXData
  lineDataThree.value.xData = lineXData
  lineDataFour.value.xData = lineXData
}


</script>


<style scoped>
.app-container {
  min-height: calc(100vh - 84px);
  padding: 12px 12px 0 12px;
}

.top-item-box {
  height: 160px;
  background: #fff;
  margin-bottom: 12px;
  border-radius: 12px;
  color: #fff;
  padding: 16px;
}

.item-box-one {
  background: linear-gradient(30deg, #1a94db, #4db1eb, #7acaf9);
  box-shadow: 0 4px 12px #8ed2fa;
}

.item-box-two {
  background: linear-gradient(30deg, #c7a327, #d5ba47, #e3cf65);
  box-shadow: 0 4px 12px #ece7cd;
}

.item-box-three {
  background: linear-gradient(30deg, #6365f7, #9177f1, #cd8ee9);
  box-shadow: 0 4px 12px #dcc9e6;
}

.item-box-four {
  background: linear-gradient(30deg, #ed3a60, #f1557a, #f67da0);
  box-shadow: 0 4px 12px #e7cfd6;
}

.box-card {
  height: 400px;
  margin-bottom: 12px;
  background-color: #fff;
  border-color: #ebe6f5;
}

.box-card >>> .el-card__body {
  height: 100%;
}

.card-title {
  font-weight: bold;
  height: 30px;
  display: flex;
  align-items: center;
}

.card-title::before {
  content: '';
  height: 70%;
  width: 5px;
  background: #3671e8;
  margin-right: 8px;
}

</style>
