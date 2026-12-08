<script setup lang="ts">
  import { type FormStore, type FormSubmitType } from '@/components/Form';
  import { App } from 'ant-design-vue';
  import { reactive, ref, toRaw } from 'vue';
  import type { FormInstance } from 'ant-design-vue';
  import type { CreatePluginModel, PluginModel } from '@/models/Plugin';
  import type { RulesObject } from '@/components/Form/types';
  import type { AddPluginFormData } from './AddPluginFormData.ts';
  import { useGlobalPluginStore } from '@/store/GlobalPluginStore.ts';
  import { useLocalLogStore, usePluginStore, useProjectStore } from '@/store';
  import type { GlobalPluginModel } from '@/models/GlobalPlugin';
  import type { PaginatedFetchParams } from '@/utils/hooks/usePaginatedSelect';

  const { formStore, initialValues } = defineProps<{
    formStore: FormStore;
    initialValues: AddPluginFormData;
  }>();
  const { notification } = App.useApp();
  const globalPluginStore = useGlobalPluginStore();
  const pluginStore = usePluginStore();
  const projectStore = useProjectStore();
  const logStore = useLocalLogStore();
  const emit = defineEmits(['addedPlugin']);
  const formRef = ref<FormInstance>();

  const pluginsByName = new Map<string, GlobalPluginModel>();

  const fetchGlobalPluginPage = async (params?: PaginatedFetchParams) => {
    const res = await globalPluginStore.fetchPage({
      ...params,
      isArchived: false,
    });
    for (const plugin of res.resources ?? []) {
      pluginsByName.set(plugin.pluginName, plugin);
    }
    return res;
  };

  function matchHostnameInCache(hostname: string): string | null {
    for (const plugin of pluginsByName.values()) {
      const pluginUrl = plugin.baseUrl
        ? plugin.baseUrl
            .toLowerCase()
            .split(/[./]/)
            .filter(
              (part) => part !== 'www' && !part.startsWith('http') && part,
            )
            .join('.')
        : '';
      if (pluginUrl === hostname) {
        return plugin.pluginName;
      }
    }
    return null;
  }

  async function findMatchingGlobalPlugin(url: string): Promise<string | null> {
    try {
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        url = 'https://' + url;
      }

      const parsedUrl = new URL(url);
      const hostname = parsedUrl.hostname
        .split('.')
        .filter((part) => part !== 'www')
        .join('.');

      const cachedMatch = matchHostnameInCache(hostname);
      if (cachedMatch) return cachedMatch;

      let cursor: string | null | undefined = undefined;
      do {
        const page = await fetchGlobalPluginPage({ cursor });
        const match = matchHostnameInCache(hostname);
        if (match) return match;
        cursor = page.cursor;
      } while (cursor);

      return null;
    } catch {
      return null;
    }
  }

  const onSubmit: FormSubmitType = async (fields) => {
    try {
      const selectedName = toRaw(fields).globalPlugin;
      let selectedPlugin = pluginsByName.get(selectedName);
      if (!selectedPlugin && selectedName) {
        const res = await fetchGlobalPluginPage({ name: selectedName });
        selectedPlugin = res.resources?.find(
          (plugin) => plugin.pluginName === selectedName,
        );
      }
      if (selectedPlugin === undefined) {
        return;
      }
      const projectId = projectStore.getProject?.id;
      if (!projectId) {
        throw new Error('No active project found.');
      }
      const pluginDef: CreatePluginModel = {
        pluginId: selectedPlugin.id,
        displayName: toRaw(fields).pluginName,
        url: toRaw(fields).pluginUrl,
      };
      await pluginStore.add(projectId, pluginDef);
      logStore.fetch(projectId);
      emit('addedPlugin');
    } catch (error) {
      notification.error({
        message: 'Error!',
        description: (error as Error).message ?? 'An error occurred.',
      });
      console.error('error while adding a new project plugin', error);
    }
  };

  const dynamicValidateForm = reactive<AddPluginFormData>(initialValues);

  const rulesRef = reactive<RulesObject<AddPluginFormData>>({
    pluginName: [
      {
        required: true,
        message: 'Please insert the plugin name.',
        trigger: 'change',
        type: 'string',
      },
    ],
    pluginUrl: [],
    globalPlugin: [
      {
        required: true,
        message: 'Please select a global plugin.',
        trigger: 'change',
        type: 'string',
      },
    ],
    inputsDisabled: [
      {
        required: false,
      },
    ],
  });

  const handleUrlChange = async (url: string | undefined) => {
    if (url && dynamicValidateForm.globalPlugin === '') {
      const matchingPluginName = await findMatchingGlobalPlugin(url);
      if (matchingPluginName && dynamicValidateForm.globalPlugin === '') {
        dynamicValidateForm.globalPlugin = matchingPluginName;
        dynamicValidateForm.inputsDisabled = false;
        handleChange(matchingPluginName);
      }
    }
  };

  const isGlobalPluginAlreadyUsed = (globalPlugin: string) => {
    return pluginStore.getPlugins.some(
      (plugin: PluginModel) => plugin.pluginName === globalPlugin,
    );
  };

  const handleChange = (value: string | string[] | null | undefined) => {
    if (typeof value !== 'string' || !value) {
      dynamicValidateForm.inputsDisabled = true;
      return;
    }

    dynamicValidateForm.inputsDisabled = false;

    if (!isGlobalPluginAlreadyUsed(value)) {
      dynamicValidateForm.pluginName = value;
    } else {
      dynamicValidateForm.pluginName = '';
    }
  };

  formStore.setOnSubmit(onSubmit);
  formStore.setModel(dynamicValidateForm);
  formStore.setRules(rulesRef);

  defineExpose({
    formRef,
    validate: () => formRef.value?.validate(),
  });
</script>

<template>
  <a-form
    ref="formRef"
    :model="dynamicValidateForm"
    :rules="rulesRef"
    layout="vertical"
  >
    <a-form-item
      name="globalPlugin"
      :rules="[{ required: true, whitespace: true }]"
      class="column"
    >
      <PaginatedSelect
        id="inputAddPluginPluginSelect"
        v-model:value="dynamicValidateForm.globalPlugin"
        class="inputField"
        placeholder="Select a global Plugin"
        :fetch-page="fetchGlobalPluginPage"
        :map-option="
          (plugin: GlobalPluginModel) => ({
            label: plugin.pluginName,
            value: plugin.pluginName,
          })
        "
        @update:value="handleChange"
      />
    </a-form-item>
    <a-form-item name="pluginName" class="column" :rules="rulesRef.pluginName">
      <a-input
        id="inputAddPluginPluginName"
        v-model:value="dynamicValidateForm.pluginName"
        class="inputField"
        placeholder="Plugin Name"
        :disabled="dynamicValidateForm.inputsDisabled"
      />
    </a-form-item>
    <a-form-item name="pluginUrl" class="column" :rules="rulesRef.pluginUrl">
      <a-input
        id="inputAddPluginPluginUrl"
        v-model:value="dynamicValidateForm.pluginUrl"
        class="inputField"
        placeholder="Plugin URL"
        @change="(e) => handleUrlChange(e.target.value)"
      />
    </a-form-item>
  </a-form>
</template>

<style>
  .column {
    margin-bottom: 3px; /* Reduce from Ant's default 24px */
  }
</style>
