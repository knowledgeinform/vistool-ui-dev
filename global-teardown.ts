import { firefox } from "@playwright/test";
import defineConfig from "./playwright.config"


async function globalTeardown() {
    const { storageState } = defineConfig.use;
    // Launching in FF, but this can be changed (Chrominium is default). The headless attribute means that the browser will open.
    const browser = await firefox.launch();

    // Sets the browswer context to ignore HTTPS errors.
    const context = await browser.newContext({
        ignoreHTTPSErrors: true
    });

    await context.clearCookies();
    await context.storageState({path : storageState as string});
}

export default globalTeardown;