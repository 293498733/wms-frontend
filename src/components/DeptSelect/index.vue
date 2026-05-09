<template>
  <div class="dept-select">
    <el-tree-select
      v-model="innerValue"
      :data="deptOptions"
      :props="treeProps"
      :value-key="valueKey"
      :placeholder="placeholder"
      :clearable="clearable"
      :check-strictly="checkStrictly"
      :disabled="disabled"
      :filterable="filterable"
      :render-after-expand="false"
      node-key="deptId"
      style="width: 100%"
      @change="handleChange"
      @clear="handleClear"
    />
  </div>
</template>

<script setup name="DeptSelect">
import { computed, getCurrentInstance, onMounted, ref, watch } from "vue";
import { listDept } from "@/api/system/dept";

const { proxy } = getCurrentInstance();

const props = defineProps({
  modelValue: {
    type: [String, Number, null],
    default: undefined
  },
  deptName: {
    type: String,
    default: ""
  },
  placeholder: {
    type: String,
    default: "请选择部门"
  },
  clearable: {
    type: Boolean,
    default: true
  },
  checkStrictly: {
    type: Boolean,
    default: true
  },
  disabled: {
    type: Boolean,
    default: false
  },
  filterable: {
    type: Boolean,
    default: true
  },
  status: {
    type: String,
    default: undefined
  }
});

const emit = defineEmits([
  "update:modelValue",
  "update:deptName",
  "change"
]);

const innerValue = ref(props.modelValue);
const deptOptions = ref([]);
const deptFlatMap = ref(new Map());

const valueKey = "deptId";

const treeProps = {
  value: "deptId",
  label: "deptName",
  children: "children"
};

watch(
  () => props.modelValue,
  val => {
    innerValue.value = val;
  }
);

watch(
  () => props.status,
  () => {
    getDeptTree();
  }
);

function buildFlatMap(list = [], map = new Map()) {
  list.forEach(item => {
    map.set(String(item.deptId), item);
    if (item.children && item.children.length) {
      buildFlatMap(item.children, map);
    }
  });
  return map;
}

async function getDeptTree() {
  try {
    const params = {};
    if (props.status !== undefined && props.status !== null && props.status !== "") {
      params.status = props.status;
    }

    const response = await listDept(params);
    const treeData = proxy.handleTree(response.data || [], "deptId");

    deptOptions.value = treeData;
    deptFlatMap.value = buildFlatMap(treeData, new Map());

    syncDeptName(innerValue.value);
  } catch (error) {
    console.error("查询部门树失败", error);
    deptOptions.value = [];
    deptFlatMap.value = new Map();
  }
}

function syncDeptName(deptId) {
  if (deptId === undefined || deptId === null || deptId === "") {
    emit("update:deptName", "");
    return;
  }

  const row = deptFlatMap.value.get(String(deptId));
  emit("update:deptName", row?.deptName || "");
}

function handleChange(val) {
  emit("update:modelValue", val);

  const row = deptFlatMap.value.get(String(val));
  const deptName = row?.deptName || "";
  emit("update:deptName", deptName);

  emit("change", {
    deptId: val,
    deptName,
    row: row || null
  });
}

function handleClear() {
  emit("update:modelValue", undefined);
  emit("update:deptName", "");
  emit("change", {
    deptId: undefined,
    deptName: "",
    row: null
  });
}

onMounted(() => {
  getDeptTree();
});
</script>

<style scoped lang="scss">
.dept-select {
  width: 100%;
}
</style>
