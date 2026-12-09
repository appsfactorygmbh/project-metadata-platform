import { describe, expect, it } from 'vitest';
import { VueWrapper, flushPromises, mount } from '@vue/test-utils';
import { setActivePinia } from 'pinia';
import { createTestingPinia } from '@pinia/testing';
import {
  businessUnitRoutingSymbol,
  businessUnitStoreSymbol,
} from '@/store/injectionSymbols';
import { FormItem } from 'ant-design-vue';
import CreateBusinessUnitView from '../CreateBusinessUnitView.vue';
import { useBusinessUnitStore } from '@/store';
import { useFormStore } from '@/components/Form';
import { ResourceActions } from '@/models/utils/ResourceActions.ts';

describe('CreateBusinessUnitView.vue', () => {
  setActivePinia(createTestingPinia({ stubActions: false }));

  let wrapper: VueWrapper;
  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
    }
  });

  const mockBusinessUnitRoutingService = {
    setBusinessUnitId: vi.fn((id: number) => Promise.resolve()),
  };
  const businessUnitStore = useBusinessUnitStore();
  // @ts-expect-error: Overriding getter for testing purposes
  businessUnitStore.getPermissions = [ResourceActions.Create];

  it('renders correctly', () => {
    wrapper = mount(CreateBusinessUnitView, {
      global: {
        provide: {
          [businessUnitStoreSymbol as symbol]: businessUnitStore,
          [businessUnitRoutingSymbol as symbol]: mockBusinessUnitRoutingService,
        },
      },
    });

    const formItems = wrapper.findAllComponents(FormItem);
    expect(formItems).toHaveLength(1);

    expect(formItems[0].find('input').attributes('placeholder')).toBe(
      'Business Unit Name',
    );
  });
  it('submits the form correctly', async () => {
    const formStore = useFormStore('CreateBusinessUnitForm');
    const createSpy = vi
      .spyOn(businessUnitStore, 'create')
      .mockImplementation(() => Promise.resolve(1));

    wrapper = mount(CreateBusinessUnitView, {
      global: {
        stubs: {
          contextHolder: true,
        },
        provide: {
          [businessUnitStoreSymbol as symbol]: businessUnitStore,
          [businessUnitRoutingSymbol as symbol]: mockBusinessUnitRoutingService,
        },
      },
    });

    const formInputs = wrapper.findAllComponents(FormItem);

    await formInputs[0].find('.ant-input').setValue('Test BusinessUnit');

    await flushPromises();

    await formStore.submit();
    await flushPromises();

    expect(createSpy).toHaveBeenCalled();
    expect(createSpy).toHaveBeenCalledWith({
      businessUnitName: 'Test BusinessUnit',
    });
  });
});
