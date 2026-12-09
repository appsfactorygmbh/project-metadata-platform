import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import SettingView from '@/views/SettingView/SettingView.vue';
import {
  type RouteRecordRaw,
  type Router,
  createRouter,
  createWebHistory,
} from 'vue-router';
import { createTestingPinia } from '@pinia/testing';
import { ResourceActions } from '@/models/utils';
import {
  useApiTokenStore,
  useBusinessUnitStore,
  useCompanyStore,
  useDepartmentStore,
  useGlobalBillingStore,
  useGlobalPluginStore,
  useLogsStore,
  useOfficeLocationStore,
  useTeamStore,
  useUserStore,
} from '@/store';

interface actualRouter {
  createRouter: typeof createRouter;
  createWebHistory: typeof createWebHistory;
  useRouter: typeof useRouter;
}

// Mock the entire vue-router module
vi.mock('vue-router', async () => {
  const actual: actualRouter = await vi.importActual('vue-router');
  const mockRouter: Router = {
    ...actual.createRouter({
      history: actual.createWebHistory(),
      routes: [],
    }),
    push: vi.fn(),
  };
  return {
    ...actual,
    useRouter: () => mockRouter,
    createRouter: vi.fn().mockImplementation(() => {
      return mockRouter;
    }),
  };
});

interface SettingViewObject {
  collapsed: boolean;
  selectedKeys: string[];
  tab: string;
  clickTab: (name: string) => void;
  goToMain: () => void;
}

describe('SettingView.vue', () => {
  let mockRouter: Router;
  const mountView = async () => {
    const pinia = createTestingPinia({ stubActions: false });
    const allowedPage = {
      resources: [],
      cursor: null,
      permissions: [ResourceActions.Create],
    };

    vi.spyOn(useUserStore(pinia), 'fetchAll').mockResolvedValue(
      allowedPage as never,
    );
    vi.spyOn(useTeamStore(pinia), 'fetchPage').mockResolvedValue(allowedPage);
    vi.spyOn(useDepartmentStore(pinia), 'fetchPage').mockResolvedValue(
      allowedPage,
    );
    vi.spyOn(useBusinessUnitStore(pinia), 'fetchPage').mockResolvedValue(
      allowedPage,
    );
    vi.spyOn(useOfficeLocationStore(pinia), 'fetchPage').mockResolvedValue(
      allowedPage,
    );
    vi.spyOn(useCompanyStore(pinia), 'fetchPage').mockResolvedValue(
      allowedPage,
    );
    vi.spyOn(useGlobalBillingStore(pinia), 'fetchPage').mockResolvedValue(
      allowedPage,
    );
    vi.spyOn(useGlobalPluginStore(pinia), 'fetchPage').mockResolvedValue(
      allowedPage,
    );
    vi.spyOn(useApiTokenStore(pinia), 'fetchPage').mockResolvedValue(
      allowedPage,
    );
    vi.spyOn(useLogsStore(pinia), 'fetchPage').mockResolvedValue(allowedPage);

    const wrapper = mount(SettingView, {
      global: {
        plugins: [pinia, mockRouter],
      },
    });
    await flushPromises();
    return wrapper;
  };
  beforeEach(() => {
    const MockComponent = { template: '<div></div>' };
    const routes: RouteRecordRaw[] = [
      { path: '/', name: 'Home', component: MockComponent },
      {
        path: '/settings/user-management',
        name: 'UserManagement',
        component: MockComponent,
      },
      {
        path: '/settings/global-plugins',
        name: 'GlobalPlugins',
        component: MockComponent,
      },
      {
        path: '/settings/global-logs',
        name: 'GlobalLogs',
        component: MockComponent,
      },
    ];

    mockRouter = createRouter({
      history: createWebHistory(),
      routes,
    });

    // No need for vi.mocked here, we directly control the return value in vi.mock
  });

  it('renders correctly', async () => {
    const wrapper = await mountView();
    expect(wrapper.find('.layout').exists()).toBe(true);
    expect(wrapper.find('.sideSlider').exists()).toBe(true);
    expect(wrapper.find('.menuItem').exists()).toBe(true);
    expect(wrapper.find('.addressBar').exists()).toBe(true);
    expect(wrapper.find('.backButton button').exists()).toBe(true);
  });

  it('has initial state', async () => {
    const wrapper = await mountView();
    const vm = wrapper.vm as unknown as SettingViewObject;
    expect(vm.collapsed).toBe(false);
    expect(vm.tab).toBe('User');
  });

  it('go to main menu when back click', async () => {
    const wrapper = await mountView();
    await wrapper.find('.backButton button').trigger('click');

    expect(mockRouter.push).toHaveBeenCalledWith('/');
  });

  it('go to other tab when tab click', async () => {
    const wrapper = await mountView();
    await wrapper.find('.userManagement').trigger('click');
    expect(mockRouter.push).toHaveBeenCalledWith('/settings/user-management');

    await wrapper.find('.globalLogs').trigger('click');
    expect(mockRouter.push).toHaveBeenCalledWith('/settings/global-logs');
  });
});
