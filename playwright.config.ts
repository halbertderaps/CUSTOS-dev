import {defineConfig} from '@playwright/test'
export default defineConfig({testDir:'./tests',testMatch:'**/*.spec.ts',workers:1,timeout:30000,
 webServer:{command:'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI},
 use:{baseURL:'http://127.0.0.1:4173',launchOptions:{executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']},trace:'retain-on-failure'}})
