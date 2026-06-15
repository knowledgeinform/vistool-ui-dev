import { chromium, firefox } from "@playwright/test";
import { authenticateUser } from "e2e-tests/test-utils";
import defineConfig from "./playwright.config"

async function globalSetup() {

    const { baseURL } = defineConfig.use;

    // Launching in FF, but this can be changed (Chrominium is default).
    const browser = await firefox.launch({headless: false});

    // Sets the browser context to ignore HTTPS errors.
    const context = await browser.newContext({
        ignoreHTTPSErrors: true
    });

    // Get the first page, navigate to the base URL.
    const page01 = await context.newPage();
    await page01.goto(baseURL, {waitUntil: 'load'});
    // Get the second page, navigate to the base URL.
    const page02 = await context.newPage();
    await page02.goto(baseURL, {waitUntil: 'load'});

    // pass the parameters for authenticateUsers method for user 01
    let userName01:string = process.env.USERNAME01;
    let userPassword01:string = process.env.PASSWORD01;
    const userAuthfile01:string = '.auth/authenticateUser01.json';
    
     // pass the parameters for authenticateUsers method for user 02
    let userName02:string = process.env.USERNAME02;
    let userPassword02:string = process.env.PASSWORD02;
    const userAuthfile02:string = '.auth/authenticateUser02.json';

    // to authenticate multiple users promise.all authenticate users in parallel
    await Promise.all([
        authenticateUser(page01, defineConfig,userName01, userPassword01,userAuthfile01),
        authenticateUser(page02, defineConfig,userName02, userPassword02,userAuthfile02),
    ]);   
}

export default globalSetup;