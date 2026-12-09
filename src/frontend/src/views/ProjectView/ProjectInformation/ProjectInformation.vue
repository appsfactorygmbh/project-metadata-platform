<script lang="ts" setup>
  import { computed, inject, onMounted, ref, toRaw } from 'vue';
  import {
    localLogStoreSymbol,
    projectRoutingSymbol,
  } from '@/store/injectionSymbols';
  import { storeToRefs } from 'pinia';
  import type {
    DetailedProjectModel,
    UpdateProjectModel,
  } from '@/models/Project';
  import type { ComputedRef } from 'vue';
  import {
    DeleteOutlined,
    EditOutlined,
    UndoOutlined,
  } from '@ant-design/icons-vue';
  import { useEditing } from '@/utils/hooks/useEditing';
  import { useCompanyStore, useProjectStore, useTeamStore } from '@/store';
  import ConfirmAction from '@/components/Modal/ConfirmAction.vue';
  import IconButton from '@/components/Button/IconButton.vue';
  import _ from 'lodash';
  import {
    EditableTextField,
    ProjectInformationInputField,
    ProjectInformationSearchSelectField,
  } from '@/components/EditableTextField';
  import { useDeselect, useThemeToken } from '@/utils/hooks';
  import { CompanyState, SecurityLevel } from '@/api/generated';
  import { ResourceActions } from '@/models/utils';
  import { App } from 'ant-design-vue';
  import type { CompanyModel } from '@/models/Company';
  import type { TeamModel } from '@/models/Team';

  const { notification } = App.useApp();
  const localLogStore = inject(localLogStoreSymbol);
  const projectStore = useProjectStore();
  const teamStore = useTeamStore();
  const companyStore = useCompanyStore();
  const projectRouting = inject(projectRoutingSymbol)!;
  const token = useThemeToken();

  const projectEdits = inject('projectEdits') as Ref<UpdateProjectModel | null>;

  const editingClass = computed(() => ({
    'editing-mode': isEditing.value,
  }));

  const nonEditingClass = computed(() => ({
    'non-editing-mode': !isEditing.value,
  }));

  const { getIsLoadingProject } = storeToRefs(projectStore);
  const { getIsLoading } = storeToRefs(projectStore);
  const isLoading = computed(
    () => getIsLoadingProject.value || getIsLoading.value,
  );

  const { isEditing, stopEditing, startEditing } = useEditing();

  const { isDeselected } = useDeselect();

  onMounted(async () => {
    const project = projectStore.getProject;
    if (project) addData(project);

    const data: ComputedRef<DetailedProjectModel | null> = computed(
      () => projectStore.getProject,
    );

    watch(
      () => data.value,
      (newProject, oldProject) => {
        if (!newProject) return;
        if (!_.isEqual(newProject, oldProject)) {
          addData(toRaw(newProject));
        }
      },
    );
  });

  // set watcher for isEditing. if isEditing is false reset the input status fields
  watch(
    () => isEditing.value,
    (newVal) => {
      if (!newVal) {
        BUInputStatus.value = '';
        teamNumberInputStatus.value = '';
        PtlInputStatus.value = '';
        clientNameInputStatus.value = '';

        companyNameInputStatus.value = '';
        companyStateInputState.value = '';
        ismsLevelInputState.value = '';
        isEoCInputState.value = '';
        teamNameInputStatus.value = '';
        teamNameInput.value = '';
        addData(projectStore.getProject!);
        projectNotesInputStatus.value = '';
        projectNameInputStatus.value = '';
      }
    },
  );

  const toggleEditingMode = async () => {
    if (isEditing.value) {
      await stopEditing();
    } else {
      await startEditing();
    }
  };

  const projectData = {
    id: ref<number>(0),
    slug: ref<string>(''),
    projectName: ref<string>(''),
    businessUnit: ref<string>(''),
    teamId: ref<number | undefined>(undefined),
    teamName: ref<string>(''),
    ptl: ref<string>(''),
    clientName: ref<string>(''),
    companyId: ref<number | undefined>(undefined),
    companyName: ref<DetailedProjectModel['company']['companyName']>(''),
    companyState: ref<DetailedProjectModel['companyState']>('EXTERNAL'),
    ismsLevel: ref<DetailedProjectModel['ismsLevel']>('NORMAL'),
    isEoC: ref<boolean>(false),
    isArchived: ref<boolean>(false),
    notes: ref<string>(''),
  };

  type Status = '' | 'error' | 'warning' | undefined;

  const BUInputStatus = ref<Status>('');
  const teamNameInputStatus = ref<Status>('');
  const teamNumberInputStatus = ref<Status>('');
  const PtlInputStatus = ref<Status>('');
  const clientNameInputStatus = ref<Status>('');
  const companyNameInputStatus = ref<Status>('');
  const companyStateInputState = ref<Status>('');
  const ismsLevelInputState = ref<Status>('');
  const isEoCInputState = ref<Status>('');
  const projectNotesInputStatus = ref<Status>('');
  const projectNameInputStatus = ref<Status>('');

  const clientNameInput = ref(projectData.clientName);
  const teamNameInput = ref(projectData.teamName);
  const teamIdInput = ref(projectData.teamId);
  const companyIdInput = ref(projectData.companyId);
  const companyStateInput = ref(projectData.companyState);
  const ismsLevelInput = ref(projectData.ismsLevel);
  const isEoCInput = ref(projectData.isEoC);
  const notesInput = ref(projectData.notes);
  const projectNameInput = ref(projectData.projectName);

  type BaseInputField<T = string | number | undefined | null> = {
    label: string;
    name: string;
    value: Ref<T>;
    status: Ref<Status>;
    requiredValue: boolean;
    displayValue?: (value: T) => string | number | boolean | undefined;
  };

  type InputField<T = string | number> = BaseInputField<T> &
    (
      | {
          options?: string[] | (keyof T)[] | (() => string[]);
          getValue?: (value: string) => T;
          inputType: 'select';
        }
      | {
          inputType?: 'text';
        }
    );

  const requiredTextFields = ref<InputField[]>([
    {
      label: 'Client\xa0Name',
      name: 'clientName',
      value: clientNameInput,
      status: clientNameInputStatus,
      requiredValue: true,
    },
    {
      label: 'ISMS\xa0Level',
      name: 'ismsLevel',
      value: ismsLevelInput,
      status: ismsLevelInputState,
      options: Object.keys(SecurityLevel) as (keyof typeof SecurityLevel)[],
      displayValue: (value) =>
        Object.keys(SecurityLevel).find(
          (key) => SecurityLevel[key as keyof typeof SecurityLevel] === value,
        ),
      getValue: (value) => SecurityLevel[value as keyof typeof SecurityLevel],
      inputType: 'select',
      requiredValue: true,
    },
    {
      label: 'Company\xa0State',
      name: 'companyState',
      value: companyStateInput,
      status: companyStateInputState,
      options: Object.keys(CompanyState) as (keyof typeof CompanyState)[],
      displayValue: (value) =>
        Object.keys(CompanyState).find(
          (key) => CompanyState[key as keyof typeof CompanyState] === value,
        ),
      getValue: (value) => CompanyState[value as keyof typeof CompanyState],
      inputType: 'select',
      requiredValue: true,
    },
  ]);

  // Function to update the project information
  function updateProjectInformation(): void {
    projectEdits.value = {
      ...projectEdits.value,
      projectName: projectNameInput.value,
      clientName: clientNameInput.value,
      companyId: companyIdInput.value ?? 0,
      companyState: companyStateInput.value,
      ismsLevel: ismsLevelInput.value,
      isEoC: isEoCInput.value,
      teamId: teamIdInput.value ?? undefined,
      notes: notesInput.value,
      isArchived: projectEdits.value?.isArchived ?? false,
    };
  }

  //Function to load the data from projectViewService to projectView
  function addData(loadedData: DetailedProjectModel) {
    projectData.id.value = loadedData.id;
    projectData.slug.value = loadedData.slug;
    projectData.businessUnit.value =
      loadedData.team == undefined
        ? ''
        : loadedData.team.businessUnit.businessUnitName;
    projectData.teamName.value =
      loadedData.team == undefined ? '' : loadedData.team.teamName;
    projectData.teamId.value = loadedData.team?.id;
    projectData.ptl.value =
      loadedData.team?.ptl == undefined ? '' : loadedData.team.ptl;
    projectData.projectName.value = loadedData.projectName;
    projectData.clientName.value = loadedData.clientName;
    projectData.companyId.value = loadedData.company.id;
    projectData.companyName.value = loadedData.company.companyName;
    projectData.companyState.value = loadedData.companyState;
    projectData.ismsLevel.value = loadedData.ismsLevel;
    projectData.isEoC.value = loadedData.isEoC;
    projectData.notes.value = loadedData.notes;
  }

  const isDeleteModalOpen = ref(false);

  const handleDelete = async () => {
    isDeleteModalOpen.value = true;
  };

  const confirmDelete = async () => {
    const project = projectStore.getProject;

    if (!project?.id) {
      isDeleteModalOpen.value = false;
      return;
    }

    try {
      await projectStore.delete(project.id);
      notification.success({
        message: 'Success!',
        description: 'Project deleted successfully.',
      });
    } catch (error) {
      console.error('Error deleting project:', error);
      notification.error({
        message: 'Error!',
        description: (error as Error).message ?? 'An error occurred.',
      });
      return;
    } finally {
      isDeleteModalOpen.value = false;
      const newProjectId = getNextArchivedProjectId();

      projectRouting.setProjectId(newProjectId);
    }
  };

  const getNextArchivedProjectId = (): number | undefined => {
    const projects = projectStore.getProjects;
    const nextProject = projects.find((project) => project.isArchived);
    if (!nextProject) return undefined;
    return nextProject.id;
  };

  const reactivateProject = async () => {
    const detailedProject = projectStore?.getProject;

    try {
      if (!detailedProject) {
        throw new Error('No project found to update');
      }

      const projectId = projectStore.getProject?.id;

      await projectStore.unarchive(projectId);
      await localLogStore?.fetch(projectId);
      notification.success({
        message: 'Success!',
        description: 'Project reactivated successfully.',
      });
    } catch (error) {
      console.error('Error reactivating project:', error);
      notification.error({
        message: 'Error!',
        description: (error as Error).message ?? 'An error occurred.',
      });
    } finally {
      const newProjectId = getNextArchivedProjectId();
      projectRouting.setProjectId(newProjectId);
    }
  };
</script>

<template>
  <div class="pane">
    <div v-if="!isDeselected" class="main">
      <!-- create box for the project name -->
      <div v-if="!isEditing" class="projectNameContainer">
        <!-- Reactivate Button -->
        <IconButton
          v-if="
            projectStore.getProject?.isArchived &&
            projectStore.getProject?.permissions?.includes(ResourceActions.Edit)
          "
          tooltip-position="left"
          tooltip="Click here to reactivate"
          @click="reactivateProject"
        >
          <template #icon>
            <UndoOutlined class="icon" />
          </template>
        </IconButton>

        <!-- Delete Button -->
        <IconButton
          v-if="
            projectStore.getProject?.isArchived &&
            projectStore.getProject?.permissions?.includes(
              ResourceActions.Delete,
            )
          "
          tooltip-position="right"
          tooltip="Click here to delete the project"
          @click="handleDelete"
        >
          <template #icon>
            <DeleteOutlined class="icon" />
          </template>
        </IconButton>

        <ConfirmAction
          :is-open="isDeleteModalOpen"
          title="Delete Project"
          message="Are you sure you want to delete this project permanently?"
          @confirm="confirmDelete"
          @cancel="isDeleteModalOpen = false"
          @update:is-open="(value) => (isDeleteModalOpen = value)"
        />

        <!-- Edit Button -->
        <IconButton
          v-if="
            !projectStore.getProject?.isArchived &&
            !isEditing &&
            projectStore.getProject?.permissions?.includes(ResourceActions.Edit)
          "
          tooltip-position="left"
          tooltip="Click here to activate Edit-View"
          @click="toggleEditingMode"
        >
          <template #icon>
            <EditOutlined class="icon" />
          </template>
        </IconButton>

        <h1 v-if="!isLoading" class="projectName">
          {{ projectData.projectName.value }}
        </h1>
        <a-skeleton v-else active :paragraph="false" style="max-width: 20em" />
      </div>
      <div v-else class="projectNameInput">
        <ProjectInformationInputField
          class="editField projectName"
          :input-value="projectData.projectName.value"
          :input-status="projectNameInputStatus"
          :is-editing="true"
          :required-value="true"
          @updated="
            (newValue: string) => {
              projectData.projectName.value = newValue;
              updateProjectInformation();
            }
          "
          @error="projectNameInputStatus = 'error'"
          @success="projectNameInputStatus = ''"
        />
      </div>
      <!-- create box for project description (BU, Team Nr, Department, Client Name) -->
      <a-flex
        class="projectInformationBox"
        :body-style="{
          height: 'fit-content',
        }"
      >
        <a-divider class="SectionSeperator" orientation="left"
          >General Information</a-divider
        >
        <EditableTextField
          v-if="!isEditing"
          class="infoCard non-editing-mode"
          :value="projectData.slug.value"
          :is-loading="isLoading"
          :label="'Project\xa0Slug'"
          :has-edit-keys="false"
        />

        <EditableTextField
          v-for="field in requiredTextFields"
          :key="field.name"
          class="infoCard"
          :class="[editingClass, nonEditingClass]"
          :value="field.value"
          :is-loading="isLoading"
          :label="field.label"
          :has-edit-keys="false"
          :display-value="field.displayValue"
        >
          <ProjectInformationSearchSelectField
            v-if="field.inputType === 'select'"
            class="editField"
            :input-value="field.value"
            :input-status="field.status"
            :options="
              typeof field.options === 'function'
                ? field.options()
                : field.options!
            "
            :get-value="field.getValue!"
            :display-value="field.displayValue!"
            :is-editing="true"
            @updated="
              (newValue) => {
                field.value = newValue;
                updateProjectInformation();
              }
            "
            @error="field.status = 'error'"
            @success="field.status = ''"
          />
          <ProjectInformationInputField
            v-else
            class="editField"
            :input-value="field.value"
            :input-status="field.status"
            :required-value="field.requiredValue"
            @updated="
              (newValue: string | number) => {
                field.value = newValue;
                updateProjectInformation();
              }
            "
            @error="field.status = 'error'"
            @success="field.status = ''"
          />
        </EditableTextField>

        <!-- Company specific input -->
        <EditableTextField
          class="infoCard"
          :class="[editingClass, nonEditingClass]"
          :value="projectData.companyName.value"
          :is-loading="isLoading"
          :label="'Company'"
          :has-edit-keys="false"
        >
          <PaginatedSelect
            v-model:value="companyIdInput"
            class="editField"
            :allow-clear="false"
            :status="companyNameInputStatus"
            :placeholder="projectData.companyName.value || 'Select Company'"
            :fetch-page="companyStore.fetchPage"
            :map-option="
              (c: CompanyModel) => ({
                label: c.companyName,
                value: c.id,
              })
            "
            :initial-options="
              companyIdInput !== undefined && projectData.companyName.value
                ? [
                    {
                      label: projectData.companyName.value,
                      value: companyIdInput,
                    },
                  ]
                : []
            "
            @update:value="
              (newValue) => {
                companyIdInput = newValue as number | undefined;
                companyNameInputStatus = companyIdInput ? '' : 'error';
                updateProjectInformation();
              }
            "
          />
        </EditableTextField>
        <!-- isEoC specific input -->

        <EditableProjectInputSwitch
          column-name="isEoC"
          class="infoCard"
          :class="[editingClass, nonEditingClass]"
          :input-value="isEoCInput"
          :is-editing="isEditing"
          :required-value="true"
          @updated="
            (newValue) => {
              isEoCInput = newValue;
              updateProjectInformation();
            }
          "
        />

        <!-- team specific inputs -->

        <a-divider
          v-if="
            isEditing ||
            projectData.teamName.value ||
            projectData.businessUnit.value ||
            projectData.ptl.value
          "
          orientation="left"
          class="SectionSeperator"
          >Team</a-divider
        >
        <EditableTextField
          v-if="isEditing"
          :key="'Team'"
          class="infoCard"
          :class="[editingClass, nonEditingClass]"
          :value="projectData.teamName.value"
          :is-loading="isLoading"
          :label="'Team\xa0Select'"
          :has-edit-keys="false"
          :display-value="() => 'Team\xa0Select'"
        >
          <PaginatedSelect
            v-model:value="teamIdInput"
            class="editField"
            :placeholder="projectData.teamName.value || 'Select Team'"
            :fetch-page="teamStore.fetchPage"
            :map-option="
              (t: TeamModel) => ({
                label: t.teamName,
                value: t.id,
              })
            "
            :initial-options="
              teamIdInput !== undefined && projectData.teamName.value
                ? [
                    {
                      label: projectData.teamName.value,
                      value: teamIdInput,
                    },
                  ]
                : []
            "
            :extra-options="[
              { label: 'No Team', value: null as unknown as number },
            ]"
            @update:value="
              (newValue) => {
                teamIdInput = (newValue as number | null) ?? undefined;
                updateProjectInformation();
              }
            "
          />
        </EditableTextField>

        <EditableTextField
          v-if="!isEditing && projectData.teamName.value"
          class="infoCard non-editing-mode teamNameField"
          :value="projectData.teamName.value"
          :is-loading="isLoading"
          :label="'Team\xa0Name'"
          :has-edit-keys="false"
        />

        <EditableTextField
          v-if="!isEditing && projectData.businessUnit.value"
          class="infoCard non-editing-mode buField"
          :value="projectData.businessUnit.value"
          :is-loading="isLoading"
          :label="'Business\xa0Unit'"
          :has-edit-keys="false"
        />

        <EditableTextField
          v-if="!isEditing && projectData.ptl.value"
          class="infoCard non-editing-mode ptlField"
          :value="projectData.ptl.value"
          :is-loading="isLoading"
          :label="'PTL'"
          :has-edit-keys="false"
        />
        <!-- notes specific inputs -->
        <a-divider
          v-if="isEditing || projectData.notes.value != ''"
          orientation="left"
          class="SectionSeperator"
          >Notes</a-divider
        >
        <EditableTextField
          v-if="!isEditing"
          class="notesCard"
          :value="projectData.notes.value"
          :is-loading="isLoading"
          :has-edit-keys="false"
        />
        <NotesTextArea
          v-else
          :column-name="'notes'"
          class="editArea"
          :input-value="projectData.notes.value"
          :input-status="projectNotesInputStatus"
          :is-editing="true"
          :required-value="false"
          @updated="
            (newValue) => {
              projectData.notes.value = newValue;
              updateProjectInformation();
            }
          "
          @error="projectNotesInputStatus = 'error'"
          @success="projectNotesInputStatus = ''"
        />
      </a-flex>
    </div>
    <a-flex
      v-else
      justify="center"
      align="center"
      class="emptyProjects"
      :loading="isLoading"
    >
      <a-spin v-if="isLoading" />
      <a-empty v-else description="No project selected." />
    </a-flex>
  </div>
</template>

<style scoped lang="scss">
  /* Style for the seperator */
  .SectionSeperator {
    font-size: large;
  }

  /* Style for the middle section */
  .main {
    width: 100%;
    max-height: 80vh;
    height: max-content;
    padding: 0 3.5em 0 3em;
    display: flex;
    flex-direction: column;
    align-items: center;
  }

  .emptyProjects {
    height: 100vh;
    width: 100vh;
    margin: 0 auto;
    color: v-bind('token.colorText');
  }

  /* Style for the right panel */
  .pane {
    display: flex;
    flex-direction: row;
  }

  /* Style for the Project name input box */
  .projectNameInput {
    width: 100%;
    height: 5%;
    margin: 10px;
    border-radius: 10px;
    text-align: center;
    align-items: center;
    flex-direction: row;
    display: flex;
    justify-content: center;
    margin-top: 15px;
  }

  /* Style for the Project title box */
  .projectNameContainer {
    width: 100%;
    height: 5%;

    margin: 10px;
    border-radius: 10px;
    text-align: center;
    align-items: center;
    flex-direction: row;
    display: flex;
    justify-content: center;
  }

  .projectName {
    font-size: 2.5em;
    font-weight: bold;
    color: v-bind('token.colorText');
    margin: 10px;
    max-width: 80%;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: center;
  }

  .projectInformationBox {
    width: 100%;
    height: auto;
    justify-content: start;
    flex-direction: row;
    flex-wrap: wrap;
    padding: 0.5em 0;
    border-radius: 10px;
    container-type: inline-size;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    background-color: v-bind('token.colorBgElevated') !important;
  }

  @container (max-width: 53vw) {
    .infoCard.editing-mode {
      width: 100% !important;
    }
  }

  .infoCard.editing-mode {
    margin: 0.2em 0;
  }

  @container (max-width: 42vw) {
    .infoCard.non-editing-mode {
      width: 24vw !important;
      margin: 0 auto;
      padding: 0 0.5em;
    }
  }

  .infoCard {
    border: none;
    width: 50%;
    display: table;
    padding: 0 0 0 1em;
    white-space: nowrap;
    overflow: hidden;
    max-width: 100%;
    background-color: v-bind('token.colorBgElevated');
  }

  .notesCard {
    border: none;
    width: 100%;
    display: flex;
    padding: 0 0 0 1em;
    word-break: break-all;
    white-space: pre-line;
    max-width: 100%;
    max-height: 200px;
    background-color: v-bind('token.colorBgElevated');
    font-size: 1em;
  }

  .editField {
    margin: 0 2em 0 1em;
    flex: 1;
    min-width: 0;
    width: calc(100% - 3em);
  }

  .editArea {
    border: none;
    width: 100%;
    display: flex;
    padding: 0 0 0 1em;
    word-break: break-all;
    white-space: pre-wrap;
    max-width: 100%;
    background-color: v-bind('token.colorBgElevated');
  }

  .button {
    margin-bottom: 10px;
    height: 40px;
    width: 40px;
    border: none;
  }

  .icon {
    color: v-bind('token.colorText');
    font-size: 1.5em;
  }

  .label {
    font-size: 1.4em;
    font-weight: bold;
    margin: 0;
  }

  .text {
    font-size: 1.4em;
    margin: 0 auto 0 0.5em;
    white-space: nowrap;
  }

  :deep(.custom-color-switch.ant-switch-checked),
  :deep(.custom-color-switch.ant-switch-checked:hover) {
    background-color: #27d157;
  }

  :deep(.custom-color-switch:not(.ant-switch-checked)),
  :deep(.custom-color-switch:not(.ant-switch-checked):hover) {
    background-color: #ff002e;
  }
</style>
