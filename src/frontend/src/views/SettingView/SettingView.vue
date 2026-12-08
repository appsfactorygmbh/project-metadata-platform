<script lang="ts" setup>
  //import icons for navigation buttons
  import type { FloatButtonModel } from '@/components/Button';
  import {
    AppstoreAddOutlined,
    BarsOutlined,
    LeftOutlined,
    TeamOutlined,
    UserOutlined,
    RobotOutlined,
    HomeOutlined,
    GoldOutlined,
    EnvironmentOutlined,
    PicRightOutlined,
    SafetyCertificateOutlined,
    CreditCardOutlined,
  } from '@ant-design/icons-vue';
  import { onMounted, ref } from 'vue';
  import { useRouter } from 'vue-router';
  import { useThemeToken } from '@/utils/hooks';
  import {
    useUserStore,
    useTeamStore,
    useDepartmentStore,
    useBusinessUnitStore,
    useOfficeLocationStore,
    useCompanyStore,
    useGlobalBillingStore,
    useGlobalPluginStore,
    useApiTokenStore,
    useLogsStore,
  } from '@/store';
  import { ResourceActions } from '@/models/utils';

  const token = useThemeToken();

  // Component state using refs
  const collapsed = ref<boolean>(false);
  const selectedKeys = ref<string[]>([]);
  const tab = ref<string>('');

  // Router instance
  const router = useRouter();

  const userStore = useUserStore();
  const teamStore = useTeamStore();
  const departmentStore = useDepartmentStore();
  const buStore = useBusinessUnitStore();
  const officeLocationStore = useOfficeLocationStore();
  const companyStore = useCompanyStore();
  const globalBillingStore = useGlobalBillingStore();
  const globalPluginStore = useGlobalPluginStore();
  const apiTokenStore = useApiTokenStore();
  const globalLogStore = useLogsStore();
  const isLoadingMenu = ref<boolean>(true);
  const visibleTabs = reactive({
    user: false,
    team: false,
    department: false,
    businessUnit: false,
    officeLocation: false,
    company: false,
    globalBilling: false,
    globalPlugins: false,
    apiToken: false,
    globalLogs: false,
  });

  type ListResponse = {
    resources?: unknown[];
    Resources?: unknown[];
    permissions?: ResourceActions[];
  };

  const canAccess = async (
    loader: () => Promise<ListResponse | void>,
    fallback?: () => { permissions?: ResourceActions[]; items?: unknown[] },
  ): Promise<boolean> => {
    try {
      const res = await loader();
      const permissions = res?.permissions ?? fallback?.().permissions ?? [];
      const items =
        res?.resources ?? res?.Resources ?? fallback?.().items ?? [];
      return permissions.includes(ResourceActions.Create) || items.length > 0;
    } catch {
      return false;
    }
  };
  // Method to go back to the mainpage
  const goToMain = () => {
    router.push('/');
  };

  const backButton: FloatButtonModel = {
    icon: LeftOutlined,
    onClick: goToMain,
    name: 'Back',
    size: 'large',
    type: 'primary',
    isLink: false,
    status: 'activated',
  };

  //Methods for URL link  by clickin the navigation buttons
  const clickTab = (name: string) => {
    tab.value = name;
    switch (name) {
      case 'User': {
        router.push(`/settings/user-management`);
        break;
      }
      case 'Global Plugins': {
        router.push(`/settings/global-plugins`);
        break;
      }
      case 'Global Billing': {
        router.push(`/settings/global-billing-management`);
        break;
      }
      case 'Team': {
        router.push(`/settings/team-management`);
        break;
      }
      case 'Department': {
        router.push(`/settings/department-management`);
        break;
      }
      case 'Business Unit': {
        router.push(`/settings/business-unit-management`);
        break;
      }
      case 'Office Location': {
        router.push(`/settings/office-location-management`);
        break;
      }
      case 'Company': {
        router.push(`/settings/company-management`);
        break;
      }
      case 'Global Logs': {
        router.push(`/settings/global-logs`);
        break;
      }
      case 'API-Token': {
        router.push(`/settings/api-token-management`);
        break;
      }
      case 'Permissions': {
        router.push(`/settings/authorization`);
        break;
      }
      default: {
        router.push(`/settings`);
        break;
      }
    }
  };

  onMounted(async () => {
    // set the selected tab based on the current route
    if (router.currentRoute) {
      switch (router?.currentRoute.value.path) {
        case '/settings/team-management': {
          tab.value = 'Team';
          selectedKeys.value = ['2'];
          break;
        }
        case '/settings/department-management': {
          tab.value = 'Department';
          selectedKeys.value = ['3'];
          break;
        }
        case '/settings/business-unit-management': {
          tab.value = 'Business Unit';
          selectedKeys.value = ['4'];
          break;
        }
        case '/settings/office-location-management': {
          tab.value = 'Office Location';
          selectedKeys.value = ['5'];
          break;
        }
        case '/settings/company-management': {
          tab.value = 'Company';
          selectedKeys.value = ['6'];
          break;
        }
        case '/settings/global-plugins': {
          tab.value = 'Global Plugins';
          selectedKeys.value = ['8'];
          break;
        }
        case '/settings/api-token-management': {
          tab.value = 'API-Token';
          selectedKeys.value = ['7'];
          break;
        }
        case '/settings/global-logs': {
          tab.value = 'Global Logs';
          selectedKeys.value = ['9'];
          break;
        }
        case '/settings/authorization': {
          tab.value = 'Permissions';
          selectedKeys.value = ['10'];
          break;
        }
        case '/settings/global-billing-management': {
          tab.value = 'Global Billing';
          selectedKeys.value = ['11'];
          break;
        }
        case '/settings/user-management':
        default: {
          tab.value = 'User';
          selectedKeys.value = ['1'];
          break;
        }
      }
    }
    try {
      const [
        user,
        team,
        department,
        businessUnit,
        officeLocation,
        company,
        globalBilling,
        globalPlugins,
        apiToken,
        globalLogs,
      ] = await Promise.all([
        canAccess(
          () => userStore.fetchAll(),
          () => ({
            permissions: userStore.getPermissions,
            items: userStore.getUsers,
          }),
        ),
        canAccess(() => teamStore.fetchPage({ limit: 1 })),
        canAccess(() => departmentStore.fetchPage({ limit: 1 })),
        canAccess(() => buStore.fetchPage({ limit: 1 })),
        canAccess(() => officeLocationStore.fetchPage({ limit: 1 })),
        canAccess(() => companyStore.fetchPage({ limit: 1 })),
        canAccess(() => globalBillingStore.fetchPage({ limit: 1 })),
        canAccess(() => globalPluginStore.fetchPage({ limit: 1 })),
        canAccess(() => apiTokenStore.fetchPage({ limit: 1 })),
        canAccess(() => globalLogStore.fetchPage({ limit: 1 })),
      ]);
      Object.assign(visibleTabs, {
        user,
        team,
        department,
        businessUnit,
        officeLocation,
        company,
        globalBilling,
        globalPlugins,
        apiToken,
        globalLogs,
      });

      if (router.currentRoute.value.path === '/settings' && !visibleTabs.user) {
        selectedKeys.value = ['10'];
        clickTab('Permissions');
      }
    } finally {
      isLoadingMenu.value = false;
    }
  });

  const version = __APP_VERSION__;
</script>

<template>
  <a-layout class="layout">
    <!-- sidebar -->
    <a-layout-sider
      v-model:collapsed="collapsed"
      class="sideSlider"
      collapsible
      :width="318"
    >
      <!-- return to homepage button-->
      <div class="listHeader">
        <FloatingButtonGroup
          class="backButton"
          :buttons="[backButton]"
        ></FloatingButtonGroup>
      </div>
      <!-- navigation elements -->
      <a-skeleton
        v-if="isLoadingMenu"
        active
        :title="false"
        :paragraph="{ rows: 8 }"
        style="padding: 16px"
      />
      <a-menu
        v-else
        v-model:selected-keys="selectedKeys"
        class="menuItem"
        mode="inline"
      >
        <a-menu-item
          v-if="visibleTabs.user"
          key="1"
          class="userManagement"
          @click="clickTab('User')"
        >
          <UserOutlined class="icons" />
          <span>User Management</span>
        </a-menu-item>
        <a-menu-item
          v-if="visibleTabs.team"
          key="2"
          class="teamManagement"
          @click="clickTab('Team')"
        >
          <TeamOutlined class="icons" />
          <span>Team Management</span>
        </a-menu-item>
        <a-menu-item
          v-if="visibleTabs.department"
          key="3"
          class="departmentManagement"
          @click="clickTab('Department')"
        >
          <PicRightOutlined class="icons" />
          <span>Department Management</span>
        </a-menu-item>
        <a-menu-item
          v-if="visibleTabs.businessUnit"
          key="4"
          class="businessUnitManagement"
          @click="clickTab('Business Unit')"
        >
          <GoldOutlined class="icons" />
          <span>BU Management</span>
        </a-menu-item>
        <a-menu-item
          v-if="visibleTabs.officeLocation"
          key="5"
          class="officeLocationManagement"
          @click="clickTab('Office Location')"
        >
          <EnvironmentOutlined class="icons" />
          <span>Location Management</span>
        </a-menu-item>
        <a-menu-item
          v-if="visibleTabs.company"
          key="6"
          class="companyManagement"
          @click="clickTab('Company')"
        >
          <HomeOutlined class="icons" />
          <span>Company Management</span>
        </a-menu-item>
        <a-menu-item
          v-if="visibleTabs.globalBilling"
          key="11"
          class="globalBillingManagement"
          @click="clickTab('Global Billing')"
        >
          <CreditCardOutlined class="icons" />
          <span>Billing Management</span>
        </a-menu-item>
        <a-menu-item
          v-if="visibleTabs.globalPlugins"
          key="8"
          class="globalPlugins"
          @click="clickTab('Global Plugins')"
        >
          <AppstoreAddOutlined class="icons" />
          <span>Global Plugins</span>
        </a-menu-item>
        <a-menu-item
          v-if="visibleTabs.apiToken"
          key="7"
          class="apiTokenManagement"
          @click="clickTab('API-Token')"
        >
          <RobotOutlined class="icons" />
          <span>API-Token Management</span>
        </a-menu-item>
        <a-menu-item
          v-if="visibleTabs.globalLogs"
          key="9"
          class="globalLogs"
          @click="clickTab('Global Logs')"
        >
          <BarsOutlined class="icons" />
          <span>Global Logs</span>
        </a-menu-item>
        <a-menu-item
          key="10"
          class="authorization"
          @click="clickTab('Permissions')"
        >
          <SafetyCertificateOutlined class="icons" />
          <span>Permissions</span>
        </a-menu-item>
      </a-menu>
      <footer class="app-version">v{{ version }}</footer>
    </a-layout-sider>
    <a-layout class="addressBar">
      <a-layout-content>
        <!-- breadcrumbs -->
        <a-breadcrumb>
          <a-breadcrumb-item>Settings</a-breadcrumb-item>
          <a-breadcrumb-item> {{ tab }} </a-breadcrumb-item>
        </a-breadcrumb>
        <div style="padding: 10px; min-height: 650px; height: 100vh">
          <RouterView />
        </div>
      </a-layout-content>
    </a-layout>
  </a-layout>
</template>

<style scoped>
  .ant-float-btn-group {
    position: absolute;
    left: 20px;
    top: 20px;
    z-index: 1;
    /* Ensure they're above other elements */
    height: fit-content;
    width: fit-content;
  }

  /* Style for the sidebar icons */
  .icons * {
    width: 1.4em;
    height: 1.4em;
  }

  .layout {
    min-height: 100%;
    background-color: v-bind('token.colorFill');
  }

  /* Style for the sidebar menu */
  :deep(.ant-menu-root) {
    border-inline-end: none !important;
  }

  :deep(.ant-menu-item) {
    font-size: 1.2em;
  }

  :deep(.ant-menu-item-selected),
  :deep(.ant-menu-item):active {
    background-color: v-bind('token.colorFillContentHover');
    color: v-bind('token.colorText');
  }

  :deep(.ant-menu-item):hover {
    background-color: v-bind('token.colorFillContentHover') !important;
  }

  :deep(.ant-menu-item-selected):hover {
    background-color: v-bind('token.colorBgElevated');
  }

  span {
    font-size: 1.2em;
  }

  .ant-layout-content {
    margin: 0;
  }

  .ant-breadcrumb {
    margin: 15px 15px 5px;
  }

  .addressBar {
    padding: 0;
  }

  /* Style for the expandable button on bottom*/
  :deep(.ant-layout-sider-trigger) {
    background-color: v-bind('token.colorPrimary');
  }

  .sideSlider {
    background-color: v-bind('token.colorBgElevated');
  }

  .listHeader {
    height: 80px;
    background-color: v-bind('token.colorBgElevated');
  }

  :deep(.ant-layout-content) {
    background-color: v-bind('token.colorFill');
  }

  .menuItem {
    background-color: v-bind('token.colorBgElevated');
  }

  .app-version {
    position: absolute;
    bottom: 90px;
    width: 100%;
    left: 1%;
    text-align: left;
    color: v-bind('token.colorTextSecondary');
    font-size: 0.85em;
    opacity: 0.7;
  }
</style>
