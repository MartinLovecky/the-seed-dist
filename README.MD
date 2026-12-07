## Node is required to be installed
npm run build

## Build will be in dist folder
git is used localy to revert any change

npm version patch --no-git-tag-version
npm run build
git add . && git commit -m "release" && git push
npm run deploy:dist