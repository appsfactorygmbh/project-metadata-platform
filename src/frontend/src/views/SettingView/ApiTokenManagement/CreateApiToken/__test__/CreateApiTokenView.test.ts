import { describe, expect, it } from 'vitest';
import { VueWrapper, flushPromises, mount } from '@vue/test-utils';
import { setActivePinia } from 'pinia';
import { createTestingPinia } from '@pinia/testing';
import {
  apiTokenRoutingSymbol,
  apiTokenStoreSymbol,
} from '@/store/injectionSymbols';
import { FormItem, Input, Select } from 'ant-design-vue';
import CreateApiTokenView from '../CreateApiTokenView.vue';
import { useApiTokenStore } from '@/store';
import { useFormStore } from '@/components/Form';
import { ResourceActions } from '@/models/utils/ResourceActions.ts';

describe('CreateApiTokenView.vue', () => {
  setActivePinia(createTestingPinia({ stubActions: false }));

  let wrapper: VueWrapper;
  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
    }
  });
  const tokenStore = useApiTokenStore();

  tokenStore.fetchAll = vi.fn();
  // @ts-expect-error: Overriding getter for testing purposes
  tokenStore.getPermissions = [ResourceActions.Create];

  const mockApiTokenRoutingService = {
    setTeamId: vi.fn((id: number) => Promise.resolve()),
  };

  it('renders correctly', () => {
    wrapper = mount(CreateApiTokenView, {
      global: {
        provide: {
          [apiTokenStoreSymbol as symbol]: tokenStore,
          [apiTokenRoutingSymbol as symbol]: mockApiTokenRoutingService,
        },
      },
    });

    const formItems = wrapper.findAllComponents(FormItem);
    expect(formItems).toHaveLength(2);

    const nameInput = wrapper.findComponent(Input);
    expect(nameInput.props('placeholder')).toBe('Token Name');

    const scopeSelect = wrapper.findComponent(Select);
    expect(scopeSelect.props('placeholder')).toBe('Token Scopes');
  });

  it('submits the form correctly', async () => {
    const formStore = useFormStore('CreateApiTokenForm');
    const createSpy = vi
      .spyOn(tokenStore, 'create')
      .mockImplementation(() => Promise.resolve(1));
    const mockApiTokenRoutingService = {
      setApiTokenId: vi.fn(),
    };
    wrapper = mount(CreateApiTokenView, {
      global: {
        provide: {
          [apiTokenStoreSymbol as symbol]: tokenStore,
          [apiTokenRoutingSymbol as symbol]: mockApiTokenRoutingService,
        },
      },
    });
    const nameInput = wrapper.findComponent(Input);
    nameInput.vm.$emit('update:value', 'Test Token');
    nameInput.vm.$emit('change', 'Test Token');
    await flushPromises();
    const scopeSelect = wrapper.findComponent(Select) as VueWrapper;

    scopeSelect.vm.$emit('update:value', ['SCIM']);
    scopeSelect.vm.$emit('change', ['SCIM']);

    await flushPromises();

    await formStore.submit();
    await flushPromises();

    expect(createSpy).toHaveBeenCalled();

    expect(createSpy).toHaveBeenCalledWith({
      name: 'Test Token',
      scopes: ['SCIM'],
    });
  });
});
