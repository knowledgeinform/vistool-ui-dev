#!/bin/bash
function result {
    if [[ "$?" -ne 0 ]]; then
        printf "FAILED!\n"
        exit 1
    else
        printf "SUCCESS!\n"
    fi
}

if [ -z "$1" ]; then
    printf "ERROR: A deployment target is required!\n"
    exit 1
elif [[ "$1" != "vistool-dev" && "$1" != "vistool-test" ]]; then
    printf "ERROR: Invalid deployment target!\n"
    exit 1
fi

printf "======================= deploy.sh =======================\n"
printf "Build Target: vistool-ui\n"
printf "Deployment Target: $1\n\n"

printf "1. Updating NPM packages... "
npm install > /dev/null 2>&1
result

printf "2. Building vistool-ui locally... "
ng build --configuration=$1 > /dev/null 2>&1
result

printf "3. Copying vistool-ui to $1... "
scp -r dist/vistool-ui $1:~ > /dev/null 2>&1
result

printf "4. Deploying vistool-ui on $1... "
ssh $1 "sudo su tomcat -c 'rm -rf /usr/local/tomcat9/webapps/ROOT/*' && sudo su tomcat -c 'rm -rf /usr/local/tomcat9/webapps/ROOT/assets' && sudo mv ~/vistool-ui/* /usr/local/tomcat9/webapps/ROOT && sudo chown -R tomcat:tomcat /usr/local/tomcat9/webapps/ROOT" > /dev/null 2>&1
result

exit 0
