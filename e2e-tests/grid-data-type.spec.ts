import { test, expect } from "@playwright/test";
import defineConfig from "playwright.config";
import { displaySingleColumnAndSelectCell, getTextContentOfACellInAColumn, selectCellInAColumn } from "./test-utils";


// .describe declare group of tests
test.describe('table data types', () => {

    // tells the browser to load the storage state into the browser context
    test.use({storageState: '.auth/authenticateUser01.json'});

    test('grid is displayed', async ({page}) => {
        await page.goto('/list', {waitUntil: 'domcontentloaded'});
        await expect(page.url()).toEqual(defineConfig.use.baseURL + '/list');
        await expect(page.getByRole('heading', {name: 'Line Items'})).toBeVisible();
        await expect(page.locator('wj-flex-grid')).toBeVisible;
    });

    test('date fields fail with non-dates', async ({page}) => {
        const dateToUseForTest = '03/01/2023';
        const expectedDateResult = '3/1/2023';

        await page.goto('/list', {waitUntil: 'domcontentloaded'});

        // wait for the table to fully load and display.
        await page.waitForSelector('.wj-cells');

        // set up table so that just the desired column displays, and select the first cell in the column.
        await displaySingleColumnAndSelectCell(page, 'ETA to Assembly', 0);
        
        // type a date into the active cell of the date column
        await page.locator('.wj-state-active').first().type(dateToUseForTest);
        // select the second cell in the column to take the focus off the first cell.
        await selectCellInAColumn(page, 1);

        // look at the text content of the first cell and compare to the expected value.
        await expect(getTextContentOfACellInAColumn(page, 0)).resolves.toEqual(expectedDateResult);
        
        // reselect the first cell and type in a non-date string.
        await selectCellInAColumn(page, 0);
        await page.locator('.wj-state-active').first().type('test text');

        // select the second cell in the column to take the focus off the first cell.
        await selectCellInAColumn(page, 1);
        
        // look at the content of the first cell and compare to the expected value (i.e., cell should still be 3/1/2023);
        await expect(getTextContentOfACellInAColumn(page, 0)).resolves.toEqual(expectedDateResult);

        // reselect the first cell and type in a non-date number
        await selectCellInAColumn(page, 0);
        await page.locator('.wj-state-active').first().type('2');

        // select the second cell in the column to take the focus off the first cell.
        await selectCellInAColumn(page, 1);

        // look at the content of the first cell and compare to the expected value (i.e., cell should be still be 3/1/2023);
        await expect(getTextContentOfACellInAColumn(page, 0)).resolves.toEqual(expectedDateResult);
    })
}); 