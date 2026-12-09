import { describe, it, expect, expectTypeOf } from 'vitest';
import { flushPromises, mount, VueWrapper } from '@vue/test-utils';
import { GlobalPluginForm } from '..';
import type { GlobalPluginFormData } from '..';
import { useFormStore } from '@/components/Form';
import { createPinia, setActivePinia } from 'pinia';

const testForm: GlobalPluginFormData = {
  pluginName: 'testPlugin',
  baseUrl: 'testplugin.de',
};

describe('GlobalPluginForm.vue', () => {
  let wrapper: VueWrapper;
  let formStore: ReturnType<typeof useFormStore>;

  beforeEach(() => {
    setActivePinia(createPinia());
    formStore = useFormStore('testForm');
    formStore.resetFields();

    wrapper = mount(GlobalPluginForm, {
      props: {
        formStore,
        initialValues: testForm,
      },
    });
  });

  it('should export a valid component', () => {
    expect(GlobalPluginForm).not.toBeUndefined();
    expectTypeOf(GlobalPluginForm).toExtend<import('vue').Component>();
  });

  it("should render an empty form if there's no initialValues", () => {
    setActivePinia(createPinia());
    const formStore = useFormStore('testForm');

    wrapper = mount(GlobalPluginForm, {
      props: {
        formStore,
        initialValues: { pluginName: '', keys: [], baseUrl: '' },
      },
    });
  });

  it('should render a form', () => {
    expect(wrapper.find('form').exists()).toBe(true);
  });

  it('should render the correct number of input fields', () => {
    expect(wrapper.findAll('input').length).toBe(2);
  });

  it("should effect the form store's values", async () => {
    const input = wrapper.find('input');
    await input.setValue('test');
    expect(formStore.getFieldValue('pluginName')).toBe('test');
  });

  it('should reset the form', async () => {
    const input = wrapper.find('input');
    await input.setValue('test');
    expect(formStore.getFieldValue('pluginName')).toBe('test');

    await formStore.resetFields();
    expect(formStore.getFieldValue('pluginName')).toBe(undefined);
  });

  it('should validate the form if pluginName is not set', async () => {
    await flushPromises();
    const input = wrapper.find('input');
    await input.setValue('');
    await flushPromises();

    await expect(formStore.validate()).rejects.toMatchObject({
      errorFields: [
        {
          errors: ['Please insert the plugin name.'],
          name: 'pluginName',
          warnings: [],
        },
      ],
    });

    await input.setValue('testPlugin');
    await expect(formStore.validate()).resolves.toEqual(testForm);
  });
});
