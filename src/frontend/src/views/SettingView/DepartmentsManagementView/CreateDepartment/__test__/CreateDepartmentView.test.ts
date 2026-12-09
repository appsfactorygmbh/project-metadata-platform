import { describe, expect, it } from 'vitest';
import { VueWrapper, flushPromises, mount } from '@vue/test-utils';
import { setActivePinia } from 'pinia';
import { createTestingPinia } from '@pinia/testing';
import {
  departmentRoutingSymbol,
  departmentStoreSymbol,
} from '@/store/injectionSymbols';
import { FormItem } from 'ant-design-vue';
import CreateDepartmentView from '../CreateDepartmentView.vue';
import { useDepartmentStore } from '@/store';
import { useFormStore } from '@/components/Form';
import { ResourceActions } from '@/models/utils/ResourceActions.ts';

describe('CreateDepartmentView.vue', () => {
  setActivePinia(createTestingPinia({ stubActions: false }));

  let wrapper: VueWrapper;
  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
    }
  });

  const mockDepartmentRoutingService = {
    setDepartmentId: vi.fn((id: number) => Promise.resolve()),
  };
  const departmentStore = useDepartmentStore();
  // @ts-expect-error: Overriding getter for testing purposes
  departmentStore.getPermissions = [ResourceActions.Create];
  it('renders correctly', () => {
    wrapper = mount(CreateDepartmentView, {
      global: {
        provide: {
          [departmentStoreSymbol as symbol]: departmentStore,
          [departmentRoutingSymbol as symbol]: mockDepartmentRoutingService,
        },
      },
    });

    const formItems = wrapper.findAllComponents(FormItem);
    expect(formItems).toHaveLength(1);

    expect(formItems[0].find('input').attributes('placeholder')).toBe(
      'Department Name',
    );
  });

  it('submits the form correctly', async () => {
    const formStore = useFormStore('CreateDepartmentForm');
    const createSpy = vi
      .spyOn(departmentStore, 'create')
      .mockImplementation(() => Promise.resolve(1));

    wrapper = mount(CreateDepartmentView, {
      global: {
        stubs: {
          contextHolder: true,
        },
        provide: {
          [departmentStoreSymbol as symbol]: departmentStore,
          [departmentRoutingSymbol as symbol]: mockDepartmentRoutingService,
        },
      },
    });

    const formInputs = wrapper.findAllComponents(FormItem);

    await formInputs[0].find('.ant-input').setValue('Test Department');

    await flushPromises();

    await formStore.submit();
    await flushPromises();

    expect(createSpy).toHaveBeenCalled();
    expect(createSpy).toHaveBeenCalledWith({
      departmentName: 'Test Department',
    });
  });
});
