import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { API_BASE_URL } from './app/core/api/api-config';
import { loadRuntimeConfig } from './app/core/api/runtime-config';

// The API location is read at start-up (ADR-050), so one build serves every environment.
loadRuntimeConfig()
  .then((config) =>
    bootstrapApplication(App, {
      ...appConfig,
      providers: [...appConfig.providers, { provide: API_BASE_URL, useValue: config.apiBaseUrl }],
    }),
  )
  .catch((err) => console.error(err));
