import { test, expect } from "@playwright/test";
import defineConfig from "playwright.config";
import {authenticateUser} from "./test-utils";


// parameters for authenticateUser method to run the login test
let userName01:string = process.env.USERNAME01;
let userPassword01:string = process.env.PASSWORD01;
const userAuthfile01:string = '.auth/authenticateUser01.json';

// Here .describe declares a group of tests
test.describe('login', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/login', { waitUntil: 'domcontentloaded'});
    });  
    // Test that the page title is as expected.
    test('has title', async ({ page }) => {
        await expect(page).toHaveTitle(/VistoolUi/);
    });
    
    // Test that the sidenav with expected icons displays. Some icons should be hidden.
    test('has sidenav with icons', async ({ page }) => {
        await expect(page.locator('mat-drawer')).toBeVisible();
    
        await expect(page.getByText('home', {exact: true})).toBeVisible();
        await expect(page.getByText('home', {exact: true})).toBeEnabled();
        
        await expect(page.getByText('table_chart', {exact: true})).toBeVisible();
        await expect(page.getByText('table_chart', {exact: true})).toBeEnabled();
    
        await expect(page.getByText('dashboard', {exact: true})).toBeVisible();
        // TODO: The dashboard icon should probably be set to 'disabled' when on the login page.
        // await expect(page.getByText('dashboard', {exact: true})).toBeDisabled();

        await expect(page.getByText('help', {exact: true})).toBeVisible();
        await expect(page.getByText('help', {exact: true})).toBeEnabled();
    
        await expect(page.getByText('notifications', {exact: true})).not.toBeVisible();
        await expect(page.getByText('settings', {exact: true})).not.toBeVisible();
        await expect(page.getByText('logout', {exact: true})).not.toBeVisible();
        await expect(page.getByText('account_circle', {exact: true})).not.toBeVisible();
        await expect(page.getByText('admin_panel_settings', {exact: true})).not.toBeVisible();
    }); 
    
    
    test('has login area', async ({ page }) => {
        // The login section is on a mat-card. Assert that the elements are present.
        await expect(page.locator('mat-card-title')).toBeVisible();
        await expect(page.getByText('Please enter your 5-2-1 User ID and Password')).toBeVisible();
        await expect(page.getByLabel('5-2-1')).toBeVisible();
        await expect(page.getByLabel('Password')).toBeVisible();
        await expect(page.getByRole('button', {name: 'Login'})).toBeVisible();
    }) 

    
    // assert that cannot log in without credentials.
    test('cannot login with empty credentials', async ({ page }) => {
        await page.getByRole('button', { name: 'Login' }).click();
        // snackbar displays with an error message
        // TODO: When error messaging is fixed, update this test to test against message from server.
        await expect(page.locator('simple-snack-bar')).toBeVisible();
        await expect(page.getByText(/Error:/)).toBeVisible();
    }) 

    test('cannot login with non-existent 5-2-1', async ({ page }) => {
        await page.getByLabel('5-2-1').fill('user34');
        await page.getByLabel('Password').fill('test');
        await page.getByRole('button', { name: 'Login' }).click();
        // snackbar displays with an error message
        // TODO: When error messaging is fixed, update this test to test against message from server.
        await expect(page.locator('simple-snack-bar')).toBeVisible();
        await expect(page.getByText(/Error:/)).toBeVisible();
    }) 

    test('cannot login with wrong password', async ({ page }) => {
        await page.getByLabel('5-2-1').fill(process.env.USERNAME01);
        await page.getByLabel('Password').fill('test');
        await page.getByRole('button', { name: 'Login' }).click();
        // snackbar displays with an error message
        // TODO: When error messaging is fixed, update this test to test against message from server.
        await expect(page.locator('simple-snack-bar')).toBeVisible();
        await expect(page.getByText(/Error:/)).toBeVisible();
    }) 


    // Test that the user 01 can login and calling authentication 
    test('can log in with correct credentials for user 01', async ({ page,context }) => {
        if (await page.getByText('logout', {exact: true}).isVisible()) {
            await page.getByText('logout', {exact: true}).click();
        }
        await authenticateUser(page, defineConfig, userName01, userPassword01, userAuthfile01)
        await expect(page.url()).toEqual(defineConfig.use.baseURL + '/list');
    }) 

}); 