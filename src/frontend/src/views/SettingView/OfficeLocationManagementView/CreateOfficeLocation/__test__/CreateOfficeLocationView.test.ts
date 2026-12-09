import { describe, expect, it } from 'vitest';
import { VueWrapper, flushPromises, mount } from '@vue/test-utils';
import { setActivePinia } from 'pinia';
import { createTestingPinia } from '@pinia/testing';
import {
  officeLocationRoutingSymbol,
  officeLocationStoreSymbol,
} from '@/store/injectionSymbols';
import { FormItem } from 'ant-design-vue';
import CreateOfficeLocationView from '../CreateOfficeLocationView.vue';
import { useOfficeLocationStore } from '@/store';
import { useFormStore } from '@/components/Form';
import { ResourceActions } from '@/models/utils/ResourceActions.ts';

describe('CreateOfficeLocationView.vue', () => {
  setActivePinia(createTestingPinia({ stubActions: false }));

  let wrapper: VueWrapper;
  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
    }
  });

  const mockOfficeLocationRoutingService = {
    setOfficeLocationId: vi.fn((id: number) => Promise.resolve()),
  };
  const locationStore = useOfficeLocationStore();
  // @ts-expect-error: Overriding getter for testing purposes
  locationStore.getPermissions = [ResourceActions.Create];
  it('renders correctly', () => {
    wrapper = mount(CreateOfficeLocationView, {
      global: {
        provide: {
          [officeLocationStoreSymbol as symbol]: locationStore,
          [officeLocationRoutingSymbol as symbol]:
            mockOfficeLocationRoutingService,
        },
      },
    });

    const formItems = wrapper.findAllComponents(FormItem);
    expect(formItems).toHaveLength(1);

    expect(formItems[0].find('input').attributes('placeholder')).toBe(
      'Office Location Name',
    );
  });

  it('submits the form correctly', async () => {
    const formStore = useFormStore('CreateOfficeLocationForm');
    const createSpy = vi
      .spyOn(locationStore, 'create')
      .mockImplementation(() => Promise.resolve(1));

    wrapper = mount(CreateOfficeLocationView, {
      global: {
        stubs: {
          contextHolder: true,
        },
        provide: {
          [officeLocationStoreSymbol as symbol]: locationStore,
          [officeLocationRoutingSymbol as symbol]:
            mockOfficeLocationRoutingService,
        },
      },
    });

    const formInputs = wrapper.findAllComponents(FormItem);

    await formInputs[0].find('.ant-input').setValue('Test OfficeLocation');

    await flushPromises();

    await formStore.submit();
    await flushPromises();

    expect(createSpy).toHaveBeenCalled();
    expect(createSpy).toHaveBeenCalledWith({
      officeLocationName: 'Test OfficeLocation',
    });
  });
});
