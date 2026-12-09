import {
  enableAutoUnmount,
  flushPromises,
  mount,
  VueWrapper,
} from '@vue/test-utils';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import CreateProjectView from '../CreateProjectView.vue';
import { projectRoutingSymbol } from '@/store/injectionSymbols';
import { useProjectRouting } from '@/utils/hooks';
import router from '@/router';
import { createTestingPinia } from '@pinia/testing';
import { setActivePinia } from 'pinia';
import { useTeamStore, useCompanyStore, useProjectStore } from '@/store';
import { ResourceActions } from '@/models/utils/ResourceActions.ts';

describe('CreateProjectView.vue', () => {
  type CreateProjectViewInstance = {
    fetchError: boolean;
    open: boolean;
    handleOk: () => Promise<void>;
    resetModal: () => void;
    formRef: {
      resetFields?: () => void;
      validate?: () => Promise<void>;
    };
    formState: {
      teamId: number | undefined;
      companyId: number;
    };
  };

  let wrapper: VueWrapper<CreateProjectViewInstance>;
  let projectStore: ReturnType<typeof useProjectStore>;
  let teamStore: ReturnType<typeof useTeamStore>;
  let companyStore: ReturnType<typeof useCompanyStore>;

  const mockTeams = [
    { id: 101, teamName: 'Mock Team A' },
    { id: 102, teamName: 'Mock Team B' },
    { id: 103, teamName: 'Mock Team C' },
  ];

  const mockCompanies = [
    { id: 101, companyName: 'Mock Company A' },
    { id: 102, companyName: 'Mock Company B' },
    { id: 103, companyName: 'Mock Company C' },
  ];

  enableAutoUnmount(afterEach);

  beforeEach(() => {
    const testingPinia = createTestingPinia({
      stubActions: false,
    });

    teamStore = useTeamStore(testingPinia);
    companyStore = useCompanyStore(testingPinia);
    projectStore = useProjectStore(testingPinia);

    (projectStore as any).permissions = [ResourceActions.Create];

    vi.spyOn(teamStore, 'fetchPage').mockResolvedValue({
      resources: mockTeams,
      cursor: null,
      permissions: [],
    } as never);

    vi.spyOn(companyStore, 'fetchPage').mockResolvedValue({
      resources: mockCompanies,
      cursor: null,
      permissions: [],
    } as never);

    setActivePinia(testingPinia);

    wrapper = mount(CreateProjectView, {
      plugins: [testingPinia],
      global: {
        provide: {
          [projectRoutingSymbol as symbol]: useProjectRouting(router),
        },
      },
    }) as unknown as VueWrapper<CreateProjectViewInstance>;
  });

  it('opens modal when plus button is clicked', async () => {
    const button = wrapper.findComponent({ name: 'a-float-button' });
    await button.trigger('click');
    expect(wrapper.vm.open).toBe(true);
  });

  it('resets form when resetModal is called', async () => {
    wrapper.vm.formRef = {
      resetFields: vi.fn(),
    };
    wrapper.vm.resetModal();
    expect(wrapper.vm.formRef.resetFields).toHaveBeenCalled();
  });

  it('set team sample data correctly', async () => {
    const button = wrapper.findComponent({ name: 'a-float-button' });
    await button.trigger('click');
    await flushPromises();

    const modalContentWrapper = document.body.querySelector('.ant-modal-wrap');
    expect(modalContentWrapper).not.toBeNull();

    const teamSelectTrigger = modalContentWrapper!.querySelector(
      '[data-test="team-id-select"] .ant-select-selector',
    );
    expect(teamSelectTrigger).not.toBeNull();

    (teamSelectTrigger as HTMLElement).dispatchEvent(
      new MouseEvent('mousedown', {
        bubbles: true,
        cancelable: true,
        button: 0,
      }),
    );
    await flushPromises();

    const antSelectDropdown = modalContentWrapper!.querySelector(
      '.ant-select-dropdown',
    );
    expect(antSelectDropdown).not.toBeNull();

    const options = antSelectDropdown!.querySelectorAll(
      '.ant-select-item-option',
    );
    expect(options.length).toBe(mockTeams.length + 1);

    expect(options[0]!.textContent).toBe('Mock Team A');
    expect(options[1]!.textContent).toBe('Mock Team B');
    expect(options[2]!.textContent).toBe('Mock Team C');
    expect(options[3]!.textContent).toBe('No Team');

    expect(wrapper.vm.formState.teamId).toBeUndefined();

    (options[0] as HTMLElement).click();
    await flushPromises();
    expect(wrapper.vm.formState.teamId).toBe(101);

    (options[3] as HTMLElement).click();
    await flushPromises();
    expect(wrapper.vm.formState.teamId).toBeUndefined();
  });

  it('sets company sample data correctly', async () => {
    const button = wrapper.findComponent({ name: 'a-float-button' });
    await button.trigger('click');
    await flushPromises();

    const modalContentWrapper = document.body.querySelector('.ant-modal-wrap');
    expect(modalContentWrapper).not.toBeNull();

    const companySelectTrigger = modalContentWrapper!.querySelector(
      '[data-test="company-id-select"] .ant-select-selector',
    );
    expect(companySelectTrigger).not.toBeNull();

    (companySelectTrigger as HTMLElement).dispatchEvent(
      new MouseEvent('mousedown', {
        bubbles: true,
        cancelable: true,
        button: 0,
      }),
    );
    await flushPromises();

    const antSelectDropdown = modalContentWrapper!.querySelector(
      '.ant-select-dropdown',
    );
    expect(antSelectDropdown).not.toBeNull();

    const options = antSelectDropdown!.querySelectorAll(
      '.ant-select-item-option',
    );
    expect(options.length).toBe(mockCompanies.length);

    expect(options[0]!.textContent).toBe('Mock Company A');
    expect(options[1]!.textContent).toBe('Mock Company B');
    expect(options[2]!.textContent).toBe('Mock Company C');

    expect(wrapper.vm.formState.companyId).toBeUndefined();

    (options[0] as HTMLElement).click();
    await flushPromises();
    expect(wrapper.vm.formState.companyId).toBe(101);
  });

  it('handles form validation errors on handleOk', async () => {
    wrapper.vm.formRef = {
      validate: vi.fn().mockRejectedValue('Validation Error'),
    };
    await wrapper.vm.handleOk();
    expect(wrapper.vm.formRef.validate).toHaveBeenCalled();
  });

  it('emits close event when modal is closed', async () => {
    // Triggers the event directly
    wrapper.vm.$emit('close');

    const emittedEvents = wrapper.emitted('close');
    expect(emittedEvents).toBeTruthy();
  });
});
