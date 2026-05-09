<template>
  <div>
    <div class="receipt-order-edit-wrapper app-container" style="margin-bottom: 60px" v-loading="loading">
      <el-card header="入库单基本信息">
        <el-form label-width="108px" :model="form" ref="receiptForm" :rules="rules">
          <el-row :gutter="24">
            <el-col :span="11">
              <el-form-item label="入库单号" prop="orderNo">
                <el-input class="w200" v-model="form.orderNo" placeholder="入库单号" :disabled="form.id"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="仓库" prop="warehouseId">
                <el-select v-model="form.warehouseId" placeholder="请选择仓库" filterable>
                  <el-option v-for="item in useWmsStore().warehouseList" :key="item.id" :label="item.warehouseName" :value="item.id"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="总数量" prop="totalQuantity">
                <el-input-number style="width:100%" v-model="form.totalQuantity" :controls="false" :precision="0" :disabled="true"></el-input-number>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="11">
              <el-form-item label="入库类型" prop="optType">
                <el-radio-group v-model="form.optType">
                  <el-radio-button
                    v-for="item in wms_receipt_type"
                    :key="item.value"
                    :label="item.value"
                    >{{ item.label }}</el-radio-button
                  >
                </el-radio-group>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="供应商" prop="merchantId">
                <el-select v-model="form.merchantId" placeholder="请选择供应商" clearable filterable>
                  <el-option v-for="item in useWmsStore().merchantList" :key="item.id" :label="item.merchantName" :value="item.id"/>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="业务单号" prop="bizOrderNo">
                <el-input
                  v-if="String(form.optType) === '1'"
                  v-model="form.bizOrderNo"
                  placeholder="请选择返修通知单"
                  readonly
                >
                  <template #append>
                    <el-button @click="openNoticeDialog">选择</el-button>
                  </template>
                </el-input>
                <el-input
                  v-else
                  v-model="form.bizOrderNo"
                  placeholder="请输入业务单号"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="24">
            <el-col :span="11">
              <el-form-item label="备注" prop="remark">
                <el-input
                  v-model="form.remark"
                  placeholder="备注...100个字符以内"
                  rows="4"
                  maxlength="100"
                  type="textarea"
                  show-word-limit="show-word-limit"
                ></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-card>
      <el-card header="物品明细" class="mt10">
        <div class="receipt-order-content">
          <div class="flex-space-between mb8">
          <!--
            <div>
              <span>审批 | 一物一码：</span>
              <el-switch
                :before-change="goSaasTip"
                class="mr10 ml10"
                inline-prompt
                size="large"
                v-model="mode"
                :active-value="true"
                :inactive-value="false"
                active-text="开启"
                inactive-text="关闭"
              />
            </div>-->
            <el-popover
              placement="left"
              title="提示"
              :width="200"
              trigger="hover"
              :disabled="!addItemDisabled"
              :content="addItemDisabledTip"
            >
              <template #reference>
                <el-button type="primary" plain="plain" size="default" @click="showAddItem" icon="Plus" :disabled="addItemDisabled">添加物品</el-button>
              </template>
            </el-popover>
          </div>
          <el-table :data="form.details" border empty-text="暂无物品明细">
            <el-table-column label="物品分类" min-width="140" show-overflow-tooltip>
              <template #default="{ row }">
                <div>{{ getItemCategoryName(row) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="规格型号名称" min-width="180" show-overflow-tooltip>
              <template #default="{ row }">
                <div>{{ getSpecModelName(row) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="物品名称" min-width="180" show-overflow-tooltip>
              <template #default="{ row }">
                <div>{{ getSkuName(row) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="物品编码" min-width="160" show-overflow-tooltip>
              <template #default="{ row }">
                <div>{{ getSkuCode(row) }}</div>
              </template>
            </el-table-column>
            <el-table-column label="数量" prop="quantity" width="180">
              <template #default>
                <span class="quantity-fixed">1</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="100" align="right" fixed="right">
              <template #default="scope">
                <el-button icon="Delete" type="danger" plain size="small" @click="handleDeleteDetail(scope.row, scope.$index)" link>删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-card>
      <SkuSelect
        ref="skuSelectRef"
        :model-value="skuSelectShow"
        :selected-sku="selectedSku"
        :extra-query="skuSelectExtraQuery"
        @handleOkClick="handleOkClick"
        @handleCancelClick="skuSelectShow = false"
        :size="'80%'"
      />
      <RepairNoticeSelectDialog
        v-model="noticeDialogVisible"
        :selected-notice-no="form.bizOrderNo"
        @select="handleNoticeSelect"
      />
    </div>
    <div class="footer-global">
      <div class="btn-box">
        <div>
          <el-button @click="doWarehousing" type="primary" class="ml10">完成入库</el-button>
          <el-button @click="updateToInvalid" type="danger" v-if="form.id">作废</el-button>
        </div>
        <div>
          <el-button @click="save" type="primary">暂存</el-button>
          <el-button @click="cancel" class="mr10">取消</el-button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup name="ReceiptOrderEdit">
import {computed, getCurrentInstance, onMounted, reactive, ref, toRef, toRefs, watch} from "vue";
import {addReceiptOrder, getReceiptOrder, updateReceiptOrder, warehousing} from "@/api/wms/receiptOrder";
import {ElMessage, ElMessageBox} from "element-plus";
import SkuSelect from "../../../components/SkuSelect.vue";
import RepairNoticeSelectDialog from "@/components/RepairNoticeSelectDialog";
import {useRoute} from "vue-router";
import {useWmsStore} from '@/store/modules/wms'
import { generateNo } from '@/utils/ruoyi'
import { delReceiptOrderDetail } from '@/api/wms/receiptOrderDetail'
import {getWarehouseAndSkuKey} from "@/utils/wmsUtil";

const {proxy} = getCurrentInstance();
const { wms_receipt_type } = proxy.useDict("wms_receipt_type");
const wmsStore = useWmsStore();
const selectedSku = ref([])
const mode = ref(false)
const loading = ref(false)
const skuSelectRef = ref(null)
const initFormData = {
  id: undefined,
  orderNo: undefined,
  optType: "2",
  merchantId: undefined,
  bizOrderNo: undefined,
  orderStatus: 0,
  remark: undefined,
  warehouseId: undefined,
  totalQuantity: 0,
  details: [],
}
const data = reactive({
  form: {...initFormData},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    orderNo: undefined,
    optType: undefined,
    bizOrderNo: undefined,
    orderStatus: undefined,
  },
  rules: {
    orderNo: [
      {required: true, message: "入库单号不能为空", trigger: "blur"}
    ],
    warehouseId: [
      {required: true, message: "请选择仓库", trigger: ['blur', 'change']}
    ],
    bizOrderNo: [
      {
        validator: (_rule, value, callback) => {
          if (String(form.value.optType) === '1' && !value) {
            callback(new Error('返修入库请选择返修通知单'))
            return
          }
          callback()
        },
        trigger: ['change', 'blur']
      }
    ]
  }
});
const { form, rules} = toRefs(data);

const cancel = async () => {
  await proxy?.$modal.confirm('确认取消编辑入库单吗？');
  close()
}
const close = () => {
  const obj = {path: "/receiptOrder"};
  proxy?.$tab.closeOpenPage(obj);
}
const skuSelectShow = ref(false)
const noticeDialogVisible = ref(false)
const selectedNotice = ref(null)
const skuSelectExtraQuery = computed(() => {
  const baseQuery = {
    warehouseId: form.value.warehouseId,
    excludeInStock: true
  }
  if (String(form.value.optType) === '1') {
    return {
      ...baseQuery,
      repairNoticeNo: form.value.bizOrderNo
    }
  }
  return baseQuery
})
const addItemDisabled = computed(() => {
  if (!form.value.warehouseId) {
    return true
  }
  if (String(form.value.optType) === '1' && !form.value.bizOrderNo) {
    return true
  }
  return false
})
const addItemDisabledTip = computed(() => {
  if (!form.value.warehouseId) {
    return '请先选择仓库！'
  }
  if (String(form.value.optType) === '1' && !form.value.bizOrderNo) {
    return '返修入库请先选择返修通知单！'
  }
  return ''
})

// 选择物品 start
const showAddItem = () => {
  if (String(form.value.optType) === '1' && !form.value.bizOrderNo) {
    return ElMessage.warning('返修入库请先选择返修通知单')
  }
  if (!form.value.warehouseId) {
    return ElMessage.warning('请先选择仓库')
  }
  skuSelectRef.value.getList()
  skuSelectShow.value = true
}
// 选择成功
const handleOkClick = (item) => {
  skuSelectShow.value = false
  selectedSku.value = [...item]
  item.forEach((it) => {
    if (!form.value.details.find(detail => detail.itemSku.id === it.id)) {
      form.value.details.push(
        {
          itemSku: it.itemSku,
          item: it.item,
          quantity: 1,
          warehouseId: form.value.warehouseId
        }
      )
    }
  })
  handleChangeQuantity()
}
// 选择物品 end

// 初始化receipt-order-form ref
const receiptForm = ref()

const save = async () => {
  await proxy?.$modal.confirm('确认暂存入库单吗？');
  doSave()
}

const getParamsBeforeSave = (orderStatus) => {
  let details = []
  if (form.value.details?.length) {
    details = form.value.details.map(it => {
      return {
        id: it.id,
        skuId: it.itemSku.id,
        quantity: 1,
        warehouseId: form.value.warehouseId,
      }
    })
  }

  return {
    id: form.value.id,
    orderNo: form.value.orderNo,
    orderStatus,
    optType: form.value.optType,
    merchantId: form.value.merchantId,
    bizOrderNo: form.value.bizOrderNo,
    remark: form.value.remark,
    totalQuantity: form.value.totalQuantity,
    warehouseId: form.value.warehouseId,
    details: details
  }
}

const doSave = async (orderStatus = 0) => {
  //验证receiptForm表单
  receiptForm.value?.validate((valid) => {
    // 校验
    if (!valid) {
      return ElMessage.error('请填写必填项')
    }
    const params = getParamsBeforeSave(orderStatus)
    loading.value = true
    if (params.id) {
      updateReceiptOrder(params).then((res) => {
        if (res.code === 200) {
          ElMessage.success(res.msg)
          close()
        } else {
          ElMessage.error(res.msg)
        }
      }).finally(() => {
        loading.value = false
      })
    } else {
      addReceiptOrder(params).then((res) => {
        if (res.code === 200) {
          ElMessage.success(res.msg)
          close()
        } else {
          ElMessage.error(res.msg)
        }
      }).finally(() => {
        loading.value = false
      })
    }
  })
}

const doWarehousing = async () => {
  await proxy?.$modal.confirm('确认入库吗？');
  receiptForm.value?.validate((valid) => {
    // 校验
    if (!valid) {
      return ElMessage.error('请填写必填项')
    }

    if (!form.value.details?.length) {
      return ElMessage.error('请选择物品')
    }
    const params = getParamsBeforeSave(1);
    loading.value = true
    warehousing(params).then((res) => {
      if (res.code === 200) {
        ElMessage.success('入库成功')
        close()
      } else {
        ElMessage.error(res.msg)
      }
    }).finally(() => {
      loading.value = false
    })
  })
}

const updateToInvalid = async () => {
  await proxy?.$modal.confirm('确认作废入库单吗？');
  doSave(-1)
}

const route = useRoute();
onMounted(() => {
  const id = route.query && route.query.id;
  if (id) {
    loadDetail(id)
  } else {
    form.value.orderNo = 'RK' + generateNo()
  }
})


// 获取入库单详情
const loadDetail = (id) => {
  loading.value = true
  getReceiptOrder(id).then((response) => {
    form.value = {...response.data}
    if (form.value.details?.length) {
      form.value.details = form.value.details.map(detail => ({
        ...detail,
        quantity: 1
      }))
      handleChangeQuantity()
    }
    if (response.data.details?.length) {
      selectedSku.value = response.data.details.map(it => {
        return {
          id: it.skuId
        }
      })
    }
    Promise.resolve();
  }).then(() => {
  }).finally(() => {
    loading.value = false
  })
}

const handleChangeQuantity = () => {
  form.value.totalQuantity = form.value.details?.length || 0
}

function getItemCategoryName(row) {
  const item = row?.item || {};
  const category = item.itemCategoryInfo;
  if (category?.categoryName) {
    return category.categoryName;
  }
  const categoryId = item.itemCategory;
  if (categoryId === null || categoryId === undefined || categoryId === "") {
    return "-";
  }
  return (
    wmsStore.itemCategoryMap.get(Number(categoryId))?.categoryName ||
    wmsStore.itemCategoryMap.get(String(categoryId))?.categoryName ||
    "-"
  );
}

function getSpecModelName(row) {
  return row?.item?.itemName || "-";
}

function getSkuName(row) {
  return row?.itemSku?.skuName || "-";
}

function getSkuCode(row) {
  return row?.itemSku?.skuCode || row?.itemSku?.barcode || "-";
}

const handleDeleteDetail = (row, index) => {
  if (row.id) {
    proxy.$modal.confirm('确认删除本条物品明细吗？如确认会立即执行！').then(function () {
      loading.value = true
      return delReceiptOrderDetail(row.id);
    }).then(() => {
      form.value.details.splice(index, 1)
      proxy.$modal.msgSuccess("删除成功");
    }).finally(() => {
      loading.value = false
    });
  } else {
    form.value.details.splice(index, 1)
  }
  const indexOfSelected = selectedSku.value.findIndex(it => row.itemSku.id=== it.id)
  selectedSku.value.splice(indexOfSelected, 1)
  handleChangeQuantity()
}
const goSaasTip = () => {
  ElMessageBox.alert('如需体验，请在公众号内回复：saas', '请去Saas版本体验', {
    confirmButtonText: '确定'
  })
  return false
}

const openNoticeDialog = () => {
  if (String(form.value.optType) !== '1') {
    return
  }
  noticeDialogVisible.value = true
}

const handleNoticeSelect = (row) => {
  selectedNotice.value = row || null
  form.value.bizOrderNo = row?.noticeNo
}

watch(
  () => form.value.optType,
  (val) => {
    if (String(val) !== '1') {
      selectedNotice.value = null
    }
    receiptForm.value?.clearValidate(['bizOrderNo'])
  }
)
</script>

<style lang="scss" scoped>
@import "@/assets/styles/variables.module";

.btn-box {
  width: calc(100% - #{$base-sidebar-width});
  display: flex;
  align-items: center;
  justify-content: space-between;
  float: right;
}

.quantity-fixed {
  display: inline-block;
  min-width: 16px;
  text-align: center;
}
</style>
