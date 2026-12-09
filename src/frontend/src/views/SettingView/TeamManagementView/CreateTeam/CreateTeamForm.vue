<script setup lang="ts">
  import { type FormStore, type FormSubmitType } from '@/components/Form';
  import { App } from 'ant-design-vue';
  import { reactive, toRaw } from 'vue';
  import type { RulesObject } from '@/components/Form/types';
  import type { CreateTeamFormData } from './CreateTeamFormData.ts';

  import type { CreateTeamModel } from '@/models/Team/CreateTeamModel.ts';
  import type { TeamStore } from '@/store/TeamStore.ts';
  import { useBusinessUnitStore } from '@/store/BusinessUnitStore.ts';

  import type { BusinessUnitModel } from '@/models/BusinessUnit/BusinessUnitModel.ts';

  const { formStore, initialValues, teamStore } = defineProps<{
    formStore: FormStore;
    initialValues: CreateTeamFormData;
    teamStore: TeamStore;
  }>();
  const { notification } = App.useApp();
  const buStore = useBusinessUnitStore();

  const emit = defineEmits<(e: 'newId', id: number) => void>();
  const onSubmit: FormSubmitType = async (fields) => {
    try {
      const teamDef: CreateTeamModel = {
        ptl: toRaw(fields).ptl,
        businessUnitId: toRaw(fields).businessUnit,
        teamName: toRaw(fields).teamName,
      };
      const id = await teamStore.create(teamDef);
      await teamStore.fetchAll();
      notification.success({
        message: 'Success!',
        description: 'Team created successfully.',
      });
      emit('newId', id);
    } catch (error) {
      notification.error({
        message: 'Error!',
        description: (error as Error).message ?? 'An error occurred.',
      });
      console.error('Error creating team:', error);

      throw error;
    }
  };

  const formItemLayoutWithOutLabel = {
    wrapperCol: {
      xs: { span: 24, offset: 0 },
      sm: { span: 20, offset: 4 },
    },
  };

  const dynamicValidateForm = reactive<CreateTeamFormData>(initialValues);

  const rulesRef = reactive<RulesObject<CreateTeamFormData>>({
    teamName: [],
    ptl: [
      {
        required: false,
        type: 'string',
      },
    ],
    businessUnit: [
      {
        required: true,
        type: 'number',
      },
    ],
    inputsDisabled: [
      {
        required: false,
      },
    ],
  });

  formStore.setOnSubmit(onSubmit);
  formStore.setModel(dynamicValidateForm);
  formStore.setRules(rulesRef);
</script>

<template>
  <a-form
    ref="formRef"
    :model="dynamicValidateForm"
    v-bind="formItemLayoutWithOutLabel"
    :wrapper-col="{ span: 24 }"
  >
    <a-form-item
      has-feedback
      name="teamName"
      class="column"
      :whitespace="true"
      :rules="rulesRef.teamName"
    >
      <a-input
        id="inputCreateTeamTeamName"
        v-model:value="dynamicValidateForm.teamName"
        class="inputField"
        placeholder="Team Name"
        :disabled="dynamicValidateForm.inputsDisabled"
        :rules="rulesRef.teamName"
      />
    </a-form-item>
    <a-form-item
      has-feedback
      name="businessUnit"
      class="column"
      :whitespace="false"
      :rules="rulesRef.businessUnit"
    >
      <PaginatedSelect
        id="inputCreateTeamBusinessUnit"
        v-model:value="dynamicValidateForm.businessUnit"
        placeholder="Business Unit"
        :disabled="dynamicValidateForm.inputsDisabled"
        :fetch-page="(p) => buStore.fetchPage(p)"
        :map-option="
          (bu: BusinessUnitModel) => ({
            label: bu.businessUnitName,
            value: bu.id,
          })
        "
      />
    </a-form-item>
    <a-form-item
      has-feedback
      name="ptl"
      class="column"
      :whitespace="true"
      :rules="rulesRef.ptl"
    >
      <a-input
        id="inputCreateTeamPtl"
        v-model:value="dynamicValidateForm.ptl"
        class="inputField"
        placeholder="PTL"
        :disabled="dynamicValidateForm.inputsDisabled"
        :rules="rulesRef.ptl"
      />
    </a-form-item>
  </a-form>
</template>

<style scoped>
  .column {
    margin: 0;
  }
</style>
