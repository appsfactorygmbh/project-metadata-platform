<script setup lang="ts">
  import { computed, inject, reactive, ref } from 'vue';
  import {
    FontColorsOutlined,
    PlusOutlined,
    UserOutlined,
    SafetyCertificateOutlined,
    TrademarkOutlined,
    SwapOutlined,
    TeamOutlined,
  } from '@ant-design/icons-vue';
  import type { CreateProjectModel } from '@/models/Project';
  import type { FloatButtonModel } from '@/components/Button/FloatButtonModel';
  import { useProjectStore, useTeamStore, useCompanyStore } from '@/store';
  import { projectRoutingSymbol } from '@/store/injectionSymbols';
  import { useThemeToken } from '@/utils/hooks';
  import { App } from 'ant-design-vue';
  import { ResourceActions } from '@/models/utils';
  import type { CompanyModel } from '@/models/Company';
  import type { TeamModel } from '@/models/Team';

  const { notification } = App.useApp();
  const token = useThemeToken();

  const open = ref<boolean>(false);

  const formRef = ref();
  const labelCol = { style: { width: '150px' } };
  const wrapperCol = { span: 14 };
  const cancelFetch = ref<boolean>();

  const projectStore = useProjectStore();
  const teamStore = useTeamStore();
  const companyStore = useCompanyStore();

  const { setProjectId } = inject(projectRoutingSymbol)!;

  const isAdding = computed(() => projectStore.getIsLoadingAdd);

  interface CreateProjectFormState extends Omit<
    CreateProjectModel,
    'companyId' | 'teamId'
  > {
    businessUnit: string;
    department: string;
    offerId: string;
    companyId: number | undefined;
    teamId: number | undefined;
  }

  const formState = reactive<CreateProjectFormState>({
    projectName: '',
    businessUnit: '',
    department: '',
    clientName: '',
    offerId: '',
    companyState: 'EXTERNAL',
    ismsLevel: 'NORMAL',
    isArchived: false,
    teamId: undefined,
    companyId: undefined,
    isEoC: false,
    notes: '',
  });

  const validateMessages = {
    required: 'Please enter valid input.',
    whitespace: 'Please enter valid input.',
  };

  const button: FloatButtonModel = {
    name: 'CreateProjectButton',
    onClick: () => {
      showModal();
    },
    type: 'primary',
    icon: PlusOutlined,
    status: 'activated',
    size: 'large',
    tooltip: 'Click here to create a new project',
  };

  const showModal = () => {
    open.value = true;
  };

  const closeModal = () => {
    open.value = false;
  };

  const resetModal = () => {
    formRef.value.resetFields();
    formState.isEoC = false;
  };

  const handleOk = () => {
    cancelFetch.value = false;
    formRef.value
      .validate()
      .then(() => {
        submit();
      })
      .catch((error: unknown) => {
        console.error('error', error);
      });
  };

  const submit = async () => {
    const projectData: CreateProjectModel = {
      projectName: formState.projectName,
      teamId: formState.teamId!,
      clientName: formState.clientName,
      isArchived: false,
      companyId: formState.companyId!,
      companyState: formState.companyState,
      ismsLevel: formState.ismsLevel,
      isEoC: formState.isEoC,
      notes: formState.notes ?? '',
    };

    try {
      const newProjectId = await projectStore.create(projectData);
      notification.success({
        message: 'Success!',
        description: 'Project created successfully.',
      });
      resetModal();
      closeModal();
      if (newProjectId !== undefined) {
        setProjectId(newProjectId);
      }
    } catch (error) {
      notification.error({
        message: 'Error!',
        description: (error as Error).message ?? 'An error occurred.',
      });
      return;
    }
  };
</script>

<template>
  <div>
    <FloatingButton :button="button" />

    <!-- Modal for project creation -->
    <a-modal
      v-model:open="open"
      width="400px"
      title="Create Project"
      :ok-button-props="{
        disabled:
          isAdding ||
          !projectStore.getPermissions.includes(ResourceActions.Create),
      }"
      @ok="handleOk"
      @cancel="resetModal"
    >
      <a-form
        ref="formRef"
        :model="formState"
        :validate-messages="validateMessages"
        :label-col="labelCol"
        :wrapper-col="wrapperCol"
        class="formContainer"
      >
        <a-form-item
          name="projectName"
          :rules="[{ required: true, whitespace: true }]"
          class="column"
        >
          <a-input
            v-model:value="formState.projectName"
            placeholder="Project Name"
          >
            <template #suffix>
              <FontColorsOutlined class="icon" />
            </template>
          </a-input>
        </a-form-item>
        <a-form-item
          name="clientName"
          :rules="[{ required: true, whitespace: true }]"
        >
          <a-input
            v-model:value="formState.clientName"
            placeholder="Client Name"
          >
            <template #suffix>
              <UserOutlined class="icon" />
            </template>
          </a-input>
        </a-form-item>
        <a-form-item
          name="companyId"
          :rules="[
            {
              required: true,
              type: 'number',
              min: 1,
              message: 'Please select a company',
            },
          ]"
        >
          <PaginatedSelect
            v-model:value="formState.companyId"
            placeholder="Company"
            class="company-select"
            style="width: 100%"
            data-test="company-id-select"
            :get-popup-container="
              (triggerNode: HTMLElement) => triggerNode.parentNode
            "
            :fetch-page="companyStore.fetchPage"
            :map-option="
              (c: CompanyModel) => ({
                label: c.companyName,
                value: c.id,
              })
            "
          >
            <template #suffixIcon>
              <TrademarkOutlined class="icon" />
            </template>
          </PaginatedSelect>
        </a-form-item>
        <a-form-item name="companyState" :rules="[{ required: true }]">
          <a-select
            v-model:value="formState.companyState"
            placeholder="Company State"
          >
            <template #suffixIcon>
              <SwapOutlined class="icon" />
            </template>
            <a-select-option value="INTERNAL">Internal</a-select-option>
            <a-select-option value="EXTERNAL">External</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item name="ismsLevel" :rules="[{ required: true }]">
          <a-select
            v-model:value="formState.ismsLevel"
            placeholder="ISMS Level"
          >
            <template #suffixIcon>
              <SafetyCertificateOutlined class="icon" />
            </template>
            <a-select-option value="NORMAL">Normal</a-select-option>
            <a-select-option value="HIGH">High</a-select-option>
            <a-select-option value="VERY_HIGH">Very High</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item name="teamId" :rules="[{ required: false }]">
          <PaginatedSelect
            :value="formState.teamId"
            placeholder="Team"
            class="team-select"
            style="width: 100%"
            data-test="team-id-select"
            :get-popup-container="
              (triggerNode: HTMLElement) => triggerNode.parentNode
            "
            :fetch-page="teamStore.fetchPage"
            :map-option="
              (t: TeamModel) => ({
                label: t.teamName,
                value: t.id,
              })
            "
            :extra-options="[
              { label: 'No Team', value: null as unknown as number },
            ]"
            @update:value="
              (val) => {
                formState.teamId = (val as number | null) ?? undefined;
              }
            "
          >
            <template #suffixIcon>
              <TeamOutlined class="icon" />
            </template>
          </PaginatedSelect>
        </a-form-item>
        <a-form-item name="isEoC" :rules="[{ required: true }]">
          <a-checkbox
            v-model:checked="formState.isEoC"
            class="custom-color-switch"
            >Is Engineer on Call project?</a-checkbox
          >
        </a-form-item>
        <a-form-item name="notes" :rules="[{ required: false }]">
          <a-textarea
            v-model:value="formState.notes"
            placeholder="Notes"
            :auto-size="{ minRows: 3, maxRows: 15 }"
            :maxlength="500"
            :show-count="true"
          />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<style scoped lang="scss">
  .formItem {
    max-width: none !important;
  }

  .formContainer > * {
    margin-bottom: 20px;
  }

  .icon {
    width: 12px;
    height: 12px;
    color: v-bind('token.colorText');
  }

  :deep(.ant-select .ant-select-arrow) {
    color: unset;
  }

  :deep(.ant-col-14) {
    max-width: 100%;
  }
</style>
