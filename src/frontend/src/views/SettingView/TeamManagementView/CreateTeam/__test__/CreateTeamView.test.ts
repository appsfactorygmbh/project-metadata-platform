import { describe, expect, it } from 'vitest';
import { VueWrapper, flushPromises, mount } from '@vue/test-utils';
import { setActivePinia } from 'pinia';
import { createTestingPinia } from '@pinia/testing';
import { teamRoutingSymbol, teamStoreSymbol } from '@/store/injectionSymbols';
import { FormItem } from 'ant-design-vue';
import CreateTeamView from '../CreateTeamView.vue';
import { useTeamStore } from '@/store';
import { useFormStore } from '@/components/Form';
import { ResourceActions } from '@/models/utils/ResourceActions.ts';

describe('CreateTeamView.vue', () => {
  setActivePinia(createTestingPinia({ stubActions: false }));

  let wrapper: VueWrapper;
  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
    }
  });

  const mockTeamRoutingService = {
    setTeamId: vi.fn((id: number) => Promise.resolve()),
  };
  const teamStore = useTeamStore();
  // @ts-expect-error: Overriding getter for testing purposes
  teamStore.getPermissions = [ResourceActions.Create];

  it('renders correctly', () => {
    wrapper = mount(CreateTeamView, {
      global: {
        provide: {
          [teamStoreSymbol as symbol]: teamStore,
          [teamRoutingSymbol as symbol]: mockTeamRoutingService,
        },
      },
    });

    const formItems = wrapper.findAllComponents(FormItem);
    expect(formItems).toHaveLength(3);

    expect(formItems[0].find('input').attributes('placeholder')).toBe(
      'Team Name',
    );

    expect(formItems[1].find('.ant-select-selection-placeholder').text()).toBe(
      'Business Unit',
    );

    expect(formItems[2].find('input').attributes('placeholder')).toBe('PTL');
  });

  it('submits the form correctly', async () => {
    const formStore = useFormStore('CreateTeamForm');
    const createSpy = vi
      .spyOn(teamStore, 'create')
      .mockImplementation(() => Promise.resolve(1));

    wrapper = mount(CreateTeamView, {
      global: {
        stubs: {
          contextHolder: true,
        },
        provide: {
          [teamStoreSymbol as symbol]: teamStore,
          [teamRoutingSymbol as symbol]: mockTeamRoutingService,
        },
      },
    });

    const formInputs = wrapper.findAllComponents(FormItem);

    await formInputs[0].find('.ant-input').setValue('Test Team');

    const selectComponent = wrapper.findComponent({ name: 'ASelect' });

    await selectComponent.vm.$emit('update:value', 1);

    await formInputs[2].find('.ant-input').setValue('Test PTL');

    await flushPromises();

    await formStore.submit();
    await flushPromises();

    expect(createSpy).toHaveBeenCalled();
    expect(createSpy).toHaveBeenCalledWith({
      teamName: 'Test Team',
      businessUnitId: 1,
      ptl: 'Test PTL',
    });
  });
});
