import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:'.',testMatch:'**/*.spec.mjs',workers:1,retries:0,timeout:60000,reporter:[['list'],['html',{open:'never'}]],use:{baseURL:process.env.PEOPLECORE_WEB_URL||'http://localhost:8091',headless:true,channel:process.env.PEOPLECORE_BROWSER||undefined,trace:'retain-on-failure'}});
