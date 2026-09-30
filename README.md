# VistoolUi

This project was generated with [Angular CLI](https://github.com/angular/angular-cli) version 11.2.8.

## Copyright
© 2021 The Johns Hopkins University Applied Physics Laboratory LLC.  All Rights Reserved.

## Installation/Version Control Instructions
VistoolUI uses git for version control. To clone the repository, type 'git clone https://sd-bitbucket.jhuapl.edu/scm/vis/vistool-ui.git' into your command line tool at the desired path.

## Configuration Instructions
For the most part, VistoolUI can be used out of the box. However, to connect it to the web service, the URL of the webservice needs to be placed into src/assets/data/app-config.json, under the "apiUrl" key.

## Wijmo License
VisTool uses Wijmo, a COTS, for the data table in the List view, which requires a license. Currently the license is for version 5.20242.21 of Wijmo (compatible with Angular 15). The Wijmo license is in two places - the src/assets/data/wijmo-license.txt file, and in the `setLicenseKey()` method in src/app/modules/app.module.ts.

Kelly Fox and is the official owner of the Wijmo license; any upgrades to the license version should go through her.

## Deployment Instructions
VistoolUi is a Maven project. The pom.xml file is configured to use the configAssembly.xml file configuration for packaging, and the configAssembly.xml file specifies that the artifact will be a tar.gz file that contains everything for the UI. To create a local artifact that can be used for deployment, run 'mvn clean package'. For the most part though, artifacts will be created for branches built through Bamboo, and saved to sd-artifactory.

## Development server

### Using Docker (Recommended)
You can develop within Docker with the following commands:

```
docker-compose up # Launches the containers in your composition, replacing any already running instances. It will not rebuild containers if a built version already exists. Append the `--build` argument to force a rebuild. Append the name of a service (e.g. `epic-db` or `epic-ws`) to limit the command to a specific service.

docker-compose stop # Stops the containers in your composition.

docker-compose down #Stops and destroys the containers in your composition. All data contained in the containers will be lost. 

docker-compose build --build-arg PROFILE={dev, dev-secure, test, ...} # Changes the build environment. Don't include {} and choose one argument for PROFILE. Run docker-compose up to relaunch container with new build environment changes. 
```
To do a build: See `build.sh` for example.

To save space, you may need to remove unused images occasionally. This can be done through the Docker Desktop client,
or via command line using the following command with the desired image name to be removed: `docker rmi <image-name-here>`

Note if running multiple Angular applications using Docker on Windows: If you run one Angular application in Docker using the 49153 port for hot reloading, then switch to running a second Angular application in a Docker container, you may get an error message that access is denied for that port. To troubleshoot:
- Make sure the application you're not running is disabled and the Docker container is stopped.

Windows Instructions: 
- Open Windows Powershell as an administrator.
- Enter `net stop winnat`
- Start the desired container(s)
- Enter `net start winnat`

MacOS Instructions:
- Open a terminal window.
- Enter `sudo lsof -i -P -n | grep 49153`
- Kill the process `sudo kill -9 <process id>`
- Start the desired container(s)

### Using Angular CLI Server
To develop locally on your machine, run `npm install` to install the npm packages listed in `package.json`. You may also need to run `npm install -g @angular/cli` to use the Angular CLI.

Then, run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The app will automatically reload if you change any of the source files.

It is recommended to append the `--configuration=local-dev-secure` option to `ng serve` when developing locally. This will connect you to the backend via HTTPS rather than HTTP. 

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory. Use the `--configuration production` flag for a production build.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## E2E Testing with Playwright
VisTool uses the Playwright testing framework for end-to-end testing. Further documentation on Playwright and configuration can be found at the IST wiki at https://aplwiki.jhuapl.edu/confluence/pages/viewpage.action?spaceKey=SESSIG&title=Setting+up+Automated+End-to-End+UI+Testing+with+Playwright

Eventually the Playwright tests will be containerized, but as of 2023-07-05 they can be run manually. Follow the instructions below for setting up and running the tests. Note that e2e Docker files do currently exist in the code, but they do not yet work correctly.

### Setting up to run end-to-end tests with Playwright
1. Assuming the Node 18 is installed on the local machine, install the Playwright packages locally by running `npm install`.
2. Playwright will not work with a self-signed certificate in Node. Create an environmental variable that points to the vistool-ui/docker/assets/apl-certs/JHUAPL-MS-Root-CA-05-21-2038-B64-text.crt certificate:
    a. `export NODE_EXTRA_CA_CERTS="path/to/the/certificate"`
    b. Don't forget the quotation marks. 
3. Initialize Playwright from the command line: `npm init playwright@latest --yes -- --quiet --browser=chromium --browser=firefox --browser=webkit --gha`
    a. If you get a message that several files already exist and question about overriding them, choose yes.
4. Add a .auth folder where the specified files for storage state will be saved as authenticateUser01 & authenticateUser02.
5. Add a file to the top level project directory titled ".env".
6. In the ".env", put the following:
  replace the username and password provided at the following link: https://aplwiki.jhuapl.edu/confluence/display/SESSIG/IST+Credentials
  `````
    USERNAME01= svc01
    PASSWORD01= svc01_pwd
    USERNAME02= svc02
    PASSWORD02= svc02_pwd
  ``````

Note that .env & .auth/ should never be committed to the repository. Ensure that these files are in the `.gitignore` file.

Note that the .env file should never be shown to anyone else, since it contains your login information. This will be changed as of VIS-942, which will update to use one of the Playwright test service accounts instead.

### Running end-to-end tests with Playwright (via the command line)
Note that the WS container and the UI must be running to allow tests to run.

Run `npx playwright test` to execute the end-to-end tests via [Playwright](https://playwright.dev/).
Run `npx playwright test --ui` to display a browser based UI that can be used to navigate and run tests. Click on the "watch" icon for a given test to have tests re-run as changes are saved.
Run `npx playwright show-report` to display the results of the last run test.

### Running end-to-end tests with Playwright (via VSCode)
Note that the WS container and the UI must be running to allow tests to run.

Assuming the Playwright extension for Playwright is installed:
1. Navigate to the "Test" icon in the VSCode left sidenav (looks like a chemistry flask).
2. Navigate through the Test Explorer to find the desired test(s)
3. Click the play buttons to either run the test or debug it.

## Further help on the Angular CLI

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.

