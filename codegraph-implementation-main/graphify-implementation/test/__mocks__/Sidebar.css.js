function recipe() { return '' }

module.exports = {
  // ── common/components/Sidebar/Sidebar.css.ts ──────────────────────────────

  // style() exports — plain strings
  mobileMenuButton: 'mobileMenuButton',
  mobileOverlay: 'mobileOverlay',
  sidebarContent: 'sidebarContent',
  menuItemContent: 'menuItemContent',
  menuIcon: 'menuIcon',
  divider: 'divider',
  collapseButton: 'collapseButton',

  // styleVariants() export — plain object of strings
  menuIconVariants: {
    createOrder: 'menuIconVariants_createOrder',
    groupOrder: 'menuIconVariants_groupOrder',
    manageOrder: 'menuIconVariants_manageOrder',
    flightStatus: 'menuIconVariants_flightStatus',
    tools: 'menuIconVariants_tools',
    aiMode: 'menuIconVariants_aiMode',
  },

  // recipe() exports
  sidebar: recipe,
  menuButton: recipe,
  menuLabel: recipe,
  menuShortcut: recipe,
  collapseIcon: recipe,

  // ── admin-console/components/Sidebar/Sidebar.css.ts ───────────────────────

  // style() exports — plain strings
  modulesHeaderTab: 'modulesHeaderTab',
  menuContainer: 'menuContainer',
  menuItem: 'menuItem',
  menuItemActive: 'menuItemActive',
  menuItemWithSeparator: 'menuItemWithSeparator',
  menuItemAfterSeparator: 'menuItemAfterSeparator',

  // recipe() exports
  sidebarContainer: recipe,
  modulesHeader: recipe,
  menuList: recipe,
}
