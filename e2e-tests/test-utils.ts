import { CdkConnectedOverlay, CdkOverlayOrigin } from "@angular/cdk/overlay";
import { Page } from "@playwright/test";
import { ColumnConfiguration } from "src/app/models/component-config/column-configuration";

/**
 * Function for authenticating the user and storing cookies/session state.
 * @param page 
 * @param config 
 */

async function authenticateUser( page:Page, config, username:string, password:string, authFile: string )
{
    await page.getByLabel('5-2-1').fill(username);
    await page.getByLabel('Password').fill(password);
    await page.getByRole('button', { name: 'Login' }).click();
    await page.waitForURL('https://localhost:4200/list', {waitUntil: "domcontentloaded"});
    // save the session state to the state.json file (or file defined in the playwright.config use.storageState variable)
    await page.context().storageState({ path: authFile});

}
 
/**
 * Function for using the column picker to display a single column, and select the desired cell in the column.
 * @param page
 * @param columnHeaderToDisplay
 * @param cellIndex
 */

async function displaySingleColumnAndSelectCell(page: Page, columnHeaderToDisplay: string, cellIndex?: number) {

    try {
        // open the column picker
        await page.locator('app-column-picker div').filter({ hasText: 'Action Items, Bal., Comments, Current Step, Customer, Date Complete, Dept., Desc' }).nth(2).click();

        // click on the 'All' option twice to deselect all columns
        await page.getByText('All', {exact: true}).click();
        await page.getByText('All', {exact: true}).click();

        // click on the desired header option
        await page.getByText(columnHeaderToDisplay).click();

        // get the width and height of the base container - used to force a mouse click to the background so that the column picker closes.
        const width = (await page.locator('.base-container').boundingBox()).width;
        const height = (await page.locator('.base-container').boundingBox()).height;

        // click outside the column picker, force it to close.
        await page.locator('body').click({force: true, position: {x: width, y: height / 2}});

        await selectCellInAColumn(page, cellIndex);

    } catch (error) {
        console.log(error);
    }
}

/**
 * Function for selecting a cell in a column. Assumes that one column is displaying at a time (as of 2023-05-04). If no cell index is passed in, selects the first non-header cell of the column.
 * TODO: Alter this method to allow a columnIndex that would allow selection of the second, third, whatever column.
 * @param page 
 * @param cellIndex
 */
async function selectCellInAColumn(page: Page, cellIndex?: number) {
    if (cellIndex) {
        // select the desired cell
        await page.locator('div:nth-child(' + (cellIndex + 2) + ') > .wj-cell').first().click();
    } else {
        // select first cell
        await page.locator('div:nth-child(2) > .wj-cell').first().click();
        // await page.getByRole('gridcell').first().click({force: true});
    }
}

/**
 * Function to retrieve the text content of a cell; assumes that one column is displaying. This method returns a Promise that must be resolved to access the textContent (a string).
 * TODO: Alter this method to allow a columnIndex that would allow selection of the second, third, whatever column.
 * @param page 
 * @param cellIndex 
 * @returns 
 */
async function getTextContentOfACellInAColumn(page: Page, cellIndex: number): Promise<string> {
    return page.locator('div:nth-child(' + (cellIndex + 2) + ') > .wj-cell').first().textContent();
}

export {authenticateUser as authenticateUser}; 
export {displaySingleColumnAndSelectCell as displaySingleColumnAndSelectCell};
export {selectCellInAColumn as selectCellInAColumn};
export {getTextContentOfACellInAColumn as getTextContentOfACellInAColumn};