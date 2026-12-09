import { describe, expect, it } from 'vitest';
import { VueWrapper, flushPromises, mount } from '@vue/test-utils';
import { setActivePinia } from 'pinia';
import { createTestingPinia } from '@pinia/testing';
import {
  companyRoutingSymbol,
  companyStoreSymbol,
} from '@/store/injectionSymbols';
import { FormItem } from 'ant-design-vue';
import CreateCompanyView from '../CreateCompanyView.vue';
import { useCompanyStore } from '@/store';
import { useFormStore } from '@/components/Form';
import { ResourceActions } from '@/models/utils/ResourceActions.ts';

describe('CreateCompanyView.vue', () => {
  setActivePinia(createTestingPinia({ stubActions: false }));

  let wrapper: VueWrapper;
  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
    }
  });
  const companyStore = useCompanyStore();
  const mockCompanyRoutingService = {
    setCompanyId: vi.fn((id: number) => Promise.resolve()),
  };
  // @ts-expect-error: Overriding getter for testing purposes
  companyStore.getPermissions = [ResourceActions.Create];
  it('renders correctly', () => {
    wrapper = mount(CreateCompanyView, {
      global: {
        provide: {
          [companyStoreSymbol as symbol]: companyStore,
          [companyRoutingSymbol as symbol]: mockCompanyRoutingService,
        },
      },
    });

    const formItems = wrapper.findAllComponents(FormItem);
    expect(formItems).toHaveLength(1);

    expect(formItems[0].find('input').attributes('placeholder')).toBe(
      'Company Name',
    );
  });

  it('submits the form correctly', async () => {
    const formStore = useFormStore('CreateCompanyForm');
    const createSpy = vi
      .spyOn(companyStore, 'create')
      .mockImplementation(() => Promise.resolve(1));

    wrapper = mount(CreateCompanyView, {
      global: {
        stubs: {
          contextHolder: true,
        },
        provide: {
          [companyStoreSymbol as symbol]: companyStore,
          [companyRoutingSymbol as symbol]: mockCompanyRoutingService,
        },
      },
    });

    const formInputs = wrapper.findAllComponents(FormItem);

    await formInputs[0].find('.ant-input').setValue('Test Company');

    await flushPromises();

    await formStore.submit();
    await flushPromises();

    expect(createSpy).toHaveBeenCalled();
    expect(createSpy).toHaveBeenCalledWith({
      companyName: 'Test Company',
    });
  });
});
