/**
 * The Menu item configuration is the interface to be used to configure an individual menu item.
 * label: string that will be displayed on the tooltip of the menu item.
 * iconName: string name for the mat-icon to be used. 
 * route: optional field that will have the route to navigate to.
 * action: callback function. e.g. open a dialog within the same route, logout, etc.
 */
export interface MenuItemConfiguration {
    label: string;
    iconName: string;
    route?: string;
    action?: string;
    permission?: string[]; // Did not make it specific because this will be moved to the common code.
}

export interface MenuGroup {
    groupName: string;
    menuItems: MenuItemConfiguration[]
}

export interface MenuConfiguration {
    menuConfig: MenuGroup[];
}

