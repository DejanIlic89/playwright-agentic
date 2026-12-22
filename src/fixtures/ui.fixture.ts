import { test as base, expect } from '@playwright/test';
import { CheckBoxPage } from '../ui/pages/check-box.page.js';
import { TextBoxPage } from '../ui/pages/text-box.page.js';
import { WebTablesPage } from '../ui/pages/web-tables.page.js';

type UiFixtures = {
  checkBoxPage: CheckBoxPage;
  textBoxPage: TextBoxPage;
  webTablesPage: WebTablesPage;
};

export const test = base.extend<UiFixtures>({
  checkBoxPage: async ({ page }, use) => {
    const checkBoxPage = new CheckBoxPage(page);

    await use(checkBoxPage);
  },

  textBoxPage: async ({ page }, use) => {
    const textBoxPage = new TextBoxPage(page);

    await use(textBoxPage);
  },

  webTablesPage: async ({ page }, use) => {
    const webTablesPage = new WebTablesPage(page);

    await use(webTablesPage);
  },
});

export { expect };
