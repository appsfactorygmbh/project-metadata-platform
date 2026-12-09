import { reactive } from 'vue';
import {
  enableAutoUnmount,
  flushPromises,
  mount,
  VueWrapper,
} from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SearchBar from '../SearchBar.vue';
import router from '@/router';

vi.mock('vue-auth3', () => ({
  useAuth: () => ({
    ready: vi.fn().mockResolvedValue(undefined),
    check: vi.fn().mockReturnValue(true),
  }),
}));

describe('SearchBar.vue', () => {
  enableAutoUnmount(afterEach);

  const generateWrapper = (initialValue = '') => {
    const state = reactive({ value: initialValue });
    let wrapper: VueWrapper | undefined;
    wrapper = mount(SearchBar, {
      global: {
        plugins: [router],
      },
      props: {
        value: state.value,
        'onUpdate:value': (val: string) => {
          state.value = val;
          wrapper?.setProps({ value: val });
        },
      },
    });
    if (state.value !== initialValue) {
      wrapper.setProps({ value: state.value });
    }
    return wrapper;
  };
  beforeEach(async () => {
    vi.clearAllMocks();
    sessionStorage.clear();
    await router.push({ path: '/', query: {} });
    await router.isReady();
  });

  it('renders correctly', () => {
    const wrapper = generateWrapper();
    expect(wrapper.exists()).toBe(true);
  });

  it('binds input value correctly to v-model', async () => {
    const wrapper = generateWrapper();
    const input = wrapper.find('input');
    await input.setValue('Test');

    expect(input.element.value).toBe('Test');
    expect(wrapper.emitted('update:value')?.[0]).toEqual(['Test']);
  });

  it('stores the input in the searchStorage', async () => {
    const wrapper = generateWrapper();
    const input = wrapper.find('input');
    await input.setValue('Test1');

    const searchQuery = JSON.parse(
      sessionStorage.getItem('searchStorage')!,
    ).searchQuery;

    expect(searchQuery).toBe('Test1');
  });

  it('updates and resets input when value prop changes', async () => {
    const wrapper = generateWrapper('C');
    const input = wrapper.find('input');

    expect(input.element.value).toBe('C');

    await wrapper.setProps({ value: '' });
    await flushPromises();

    expect(input.element.value).toBe('');
  });

  it('adds query to router when searching', async () => {
    const wrapper = generateWrapper();
    const input = wrapper.find('input');
    await input.setValue('Test1');
    await flushPromises();

    expect(router.currentRoute.value.query.searchQuery).toBe('Test1');
  });

  it('emits initial value and updates storage from query in URL', async () => {
    await router.push({
      path: '/',
      query: { searchQuery: 'Test2' },
    });
    await router.isReady();

    const wrapper = generateWrapper();
    await flushPromises();

    expect(wrapper.emitted('update:value')?.[0]).toEqual(['Test2']);
    expect(wrapper.find('input').element.value).toBe('Test2');
    expect(
      JSON.parse(sessionStorage.getItem('searchStorage')!).searchQuery,
    ).toBe('Test2');
  });
});
