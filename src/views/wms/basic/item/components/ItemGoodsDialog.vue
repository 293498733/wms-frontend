<template>
  <el-dialog
    :title="title"
    :model-value="visible"
    width="900px"
    append-to-body
    @update:model-value="$emit('update:visible', $event)"
  >
    <el-form ref="formRef" :model="localForm" :rules="rules" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="物品名称" prop="skuName">
            <el-input v-model="localForm.skuName" placeholder="请输入物品名称" />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="条码" prop="barcode">
            <el-input v-model="localForm.barcode" placeholder="请输入条码" @input="syncSkuCode" />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="编号">
            <el-input v-model="localForm.skuCode" disabled placeholder="自动与条码一致" />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="维修状态" prop="repairStatus">
            <el-select v-model="localForm.repairStatus" style="width: 100%;">
              <el-option
                v-for="item in repairStatusOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
        </el-col>

        <el-col :span="8">
          <el-form-item label="长(cm)">
            <el-input-number v-model="localForm.length" :controls="false" :min="0" :precision="1" style="width: 100%;" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="宽(cm)">
            <el-input-number v-model="localForm.width" :controls="false" :min="0" :precision="1" style="width: 100%;" />
          </el-form-item>
        </el-col>
        <el-col :span="8">
          <el-form-item label="高(cm)">
            <el-input-number v-model="localForm.height" :controls="false" :min="0" :precision="1" style="width: 100%;" />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="净重(kg)">
            <el-input-number v-model="localForm.netWeight" :controls="false" :min="0" :precision="3" style="width: 100%;" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="毛重(kg)">
            <el-input-number v-model="localForm.grossWeight" :controls="false" :min="0" :precision="3" style="width: 100%;" />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="故障类型">
            <el-input v-model="localForm.faultType" placeholder="请输入故障类型" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="维修单位">
            <el-input v-model="localForm.repairVendor" placeholder="请输入维修单位" />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="送修时间">
            <el-date-picker
              v-model="localForm.sendRepairTime"
              type="datetime"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%;"
            />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="维修完成时间">
            <el-date-picker
              v-model="localForm.repairFinishTime"
              type="datetime"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%;"
            />
          </el-form-item>
        </el-col>

        <el-col :span="12">
          <el-form-item label="回寄时间">
            <el-date-picker
              v-model="localForm.returnTime"
              type="datetime"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%;"
            />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item label="故障描述">
            <el-input v-model="localForm.faultDesc" type="textarea" :rows="3" placeholder="请输入故障描述" />
          </el-form-item>
        </el-col>

        <el-col :span="24">
          <el-form-item label="维修备注">
            <el-input v-model="localForm.repairRemark" type="textarea" :rows="3" placeholder="请输入维修备注" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button :loading="buttonLoading" type="primary" @click="handleSubmit">确 定</el-button>
        <el-button @click="$emit('update:visible', false)">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, getCurrentInstance, reactive, ref, watch } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  form: {
    type: Object,
    required: true
  },
  buttonLoading: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:visible', 'submit'])

const { proxy } = getCurrentInstance()
const { repair_status } = proxy.useDict('repair_status')

const formRef = ref()

const localForm = reactive({
  id: undefined,
  itemId: undefined,
  skuName: '',
  barcode: '',
  skuCode: '',
  length: null,
  width: null,
  height: null,
  grossWeight: null,
  netWeight: null,
  repairStatus: 0,
  faultType: '',
  faultDesc: '',
  repairVendor: '',
  sendRepairTime: '',
  repairFinishTime: '',
  returnTime: '',
  repairRemark: ''
})

const rules = {
  skuName: [{ required: true, message: '物品名称不能为空', trigger: 'blur' }],
  barcode: [{ required: true, message: '条码不能为空', trigger: 'blur' }],
  repairStatus: [{ required: true, message: '维修状态不能为空', trigger: 'change' }]
}

const repairStatusOptions = computed(() => {
  return (repair_status.value || []).map(item => ({
    ...item,
    value: Number(item.value)
  }))
})

watch(
  () => props.form,
  (val) => {
    Object.assign(localForm, {
      id: undefined,
      itemId: undefined,
      skuName: '',
      barcode: '',
      skuCode: '',
      length: null,
      width: null,
      height: null,
      grossWeight: null,
      netWeight: null,
      repairStatus: 0,
      faultType: '',
      faultDesc: '',
      repairVendor: '',
      sendRepairTime: '',
      repairFinishTime: '',
      returnTime: '',
      repairRemark: ''
    }, val || {})
    syncSkuCode()
  },
  { deep: true, immediate: true }
)

function syncSkuCode() {
  localForm.skuCode = localForm.barcode || ''
}

function handleSubmit() {
  formRef.value?.validate((valid) => {
    if (!valid) return
    syncSkuCode()
    emit('submit', { ...localForm })
  })
}
</script>

<style scoped>
.dialog-footer {
  text-align: right;
}
</style>
