<template>
  <div class="region-select">
    <el-row :gutter="12">
      <el-col :span="8">
        <el-select
          v-model="innerProvinceCode"
          placeholder="请选择省"
          clearable
          filterable
          :disabled="disabled"
          style="width: 100%;"
          @change="handleProvinceChange"
        >
          <el-option
            v-for="item in provinceOptions"
            :key="item.code"
            :label="item.name"
            :value="item.code"
          />
        </el-select>
      </el-col>

      <el-col :span="8">
        <el-select
          v-model="innerCityCode"
          :placeholder="isMunicipality ? '直辖市自动带出' : '请选择市'"
          clearable
          filterable
          :disabled="disabled || isMunicipality"
          style="width: 100%;"
          @change="handleCityChange"
        >
          <el-option
            v-for="item in cityOptions"
            :key="item.code"
            :label="item.name"
            :value="item.code"
          />
        </el-select>
      </el-col>

      <el-col :span="8">
        <el-select
          v-model="innerDistrictCode"
          placeholder="请选择区县"
          clearable
          filterable
          :disabled="disabled || !canSelectDistrict"
          style="width: 100%;"
          @change="handleDistrictChange"
        >
          <el-option
            v-for="item in districtOptions"
            :key="item.code"
            :label="item.name"
            :value="item.code"
          />
        </el-select>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { listProvince, listRegionChildren } from '@/api/system/region'

const props = defineProps({
  provinceCode: {
    type: String,
    default: ''
  },
  provinceName: {
    type: String,
    default: ''
  },
  cityCode: {
    type: String,
    default: ''
  },
  cityName: {
    type: String,
    default: ''
  },
  districtCode: {
    type: String,
    default: ''
  },
  districtName: {
    type: String,
    default: ''
  },
  disabled: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits([
  'update:provinceCode',
  'update:provinceName',
  'update:cityCode',
  'update:cityName',
  'update:districtCode',
  'update:districtName',
  'change'
])

const provinceOptions = ref([])
const cityOptions = ref([])
const districtOptions = ref([])

const innerProvinceCode = ref('')
const innerCityCode = ref('')
const innerDistrictCode = ref('')

const currentProvince = ref(null)

/**
 * 当前是否为直辖市
 */
const isMunicipality = computed(() => {
  return currentProvince.value && currentProvince.value.municipality === true
})

/**
 * 是否允许选择区县
 */
const canSelectDistrict = computed(() => {
  if (!innerProvinceCode.value) {
    return false
  }
  if (isMunicipality.value) {
    return true
  }
  return !!innerCityCode.value
})

/**
 * 初始化
 */
onMounted(async () => {
  await loadProvinceOptions()
  await initEcho()
})

/**
 * 监听父组件传值变化，支持编辑页重新赋值
 */
watch(
  () => [props.provinceCode, props.cityCode, props.districtCode],
  async ([provinceCode, cityCode, districtCode]) => {
    if (
      provinceCode === innerProvinceCode.value &&
      cityCode === innerCityCode.value &&
      districtCode === innerDistrictCode.value
    ) {
      return
    }
    await initEcho()
  }
)

/**
 * 加载省级数据
 */
async function loadProvinceOptions() {
  const res = await listProvince()
  provinceOptions.value = res.data || []
}

/**
 * 编辑回显初始化
 */
async function initEcho() {
  innerProvinceCode.value = props.provinceCode || ''
  innerCityCode.value = props.cityCode || ''
  innerDistrictCode.value = props.districtCode || ''

  currentProvince.value = provinceOptions.value.find(item => item.code === innerProvinceCode.value) || null

  cityOptions.value = []
  districtOptions.value = []

  if (!innerProvinceCode.value) {
    return
  }

  if (isMunicipality.value) {
    /**
     * 直辖市：
     * city 固定回填为省本身
     * district 从省下面直接查
     */
    innerCityCode.value = innerProvinceCode.value
    cityOptions.value = currentProvince.value ? [currentProvince.value] : []
    const districtRes = await listRegionChildren(innerProvinceCode.value)
    districtOptions.value = districtRes.data || []
  } else {
    /**
     * 普通省份：
     * 先查市，再根据 city 查区县
     */
    const cityRes = await listRegionChildren(innerProvinceCode.value)
    cityOptions.value = cityRes.data || []

    if (innerCityCode.value) {
      const districtRes = await listRegionChildren(innerCityCode.value)
      districtOptions.value = districtRes.data || []
    }
  }

  syncAllNames()
}

/**
 * 省变化
 */
async function handleProvinceChange(value) {
  const province = provinceOptions.value.find(item => item.code === value) || null
  currentProvince.value = province

  cityOptions.value = []
  districtOptions.value = []
  innerCityCode.value = ''
  innerDistrictCode.value = ''

  emit('update:provinceCode', value || '')
  emit('update:provinceName', province ? province.name : '')

  emit('update:cityCode', '')
  emit('update:cityName', '')
  emit('update:districtCode', '')
  emit('update:districtName', '')

  if (!value) {
    emitChange()
    return
  }

  if (province && province.municipality) {
    /**
     * 直辖市：
     * city 自动等于省
     */
    innerCityCode.value = province.code
    cityOptions.value = [province]

    emit('update:cityCode', province.code)
    emit('update:cityName', province.name)

    const districtRes = await listRegionChildren(value)
    districtOptions.value = districtRes.data || []
  } else {
    const cityRes = await listRegionChildren(value)
    cityOptions.value = cityRes.data || []
  }

  emitChange()
}

/**
 * 市变化
 */
async function handleCityChange(value) {
  const city = cityOptions.value.find(item => item.code === value) || null

  innerDistrictCode.value = ''
  districtOptions.value = []

  emit('update:cityCode', value || '')
  emit('update:cityName', city ? city.name : '')
  emit('update:districtCode', '')
  emit('update:districtName', '')

  if (!value) {
    emitChange()
    return
  }

  const districtRes = await listRegionChildren(value)
  districtOptions.value = districtRes.data || []

  emitChange()
}

/**
 * 区县变化
 */
function handleDistrictChange(value) {
  const district = districtOptions.value.find(item => item.code === value) || null

  emit('update:districtCode', value || '')
  emit('update:districtName', district ? district.name : '')

  emitChange()
}

/**
 * 同步名称
 */
function syncAllNames() {
  const province = provinceOptions.value.find(item => item.code === innerProvinceCode.value) || null
  const city = cityOptions.value.find(item => item.code === innerCityCode.value) || null
  const district = districtOptions.value.find(item => item.code === innerDistrictCode.value) || null

  emit('update:provinceCode', innerProvinceCode.value || '')
  emit('update:provinceName', province ? province.name : '')

  emit('update:cityCode', innerCityCode.value || '')
  emit('update:cityName', city ? city.name : '')

  emit('update:districtCode', innerDistrictCode.value || '')
  emit('update:districtName', district ? district.name : '')

  emitChange()
}

/**
 * 向外抛出完整结果
 */
function emitChange() {
  emit('change', {
    provinceCode: props.provinceCode || innerProvinceCode.value || '',
    provinceName: props.provinceName || '',
    cityCode: props.cityCode || innerCityCode.value || '',
    cityName: props.cityName || '',
    districtCode: props.districtCode || innerDistrictCode.value || '',
    districtName: props.districtName || ''
  })
}
</script>
