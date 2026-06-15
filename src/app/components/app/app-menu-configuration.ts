import { MenuConfiguration, MenuGroup } from "src/app/models/component-config/MenuConfiguration";
import { VistoolUserRoleNames } from "src/app/models/vistooluser/VisToolUserRole";

const menuGroups: MenuGroup[] = [
    {
        groupName: "top-nav-items",
        menuItems: [
            {
                label: "Home",
                iconName: "home",
                route: "/list"
            },
            {
                label: "Line Items",
                iconName: "table_chart",
                route: "/list"
            },
            {
                label: "Dashboard",
                iconName: "dashboard"
            }
        ]
    },
    {
        groupName: "center-nav-items",
        menuItems: [
            {
                label: "Notifications",
                iconName: "notifications"
            },
            {
                label: "Settings",
                iconName: "settings"
            },
            {
                label: "Logout",
                iconName: "logout",
                action: "logout"
            }
        ]
    },
    {
        groupName: "bottom-nav-items",
        menuItems: [
            {
                label: "Account",
                iconName: "account_circle"
            },
            {
                label: "Admin",
                iconName: "admin_panel_settings",
                route: "/admin",
            },
            {
                label: "Help",
                iconName: "help",
                action: "open-support"
            }
        ]
    }
]

export const appMenuConfiguration: MenuConfiguration = { menuConfig: menuGroups };