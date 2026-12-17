import { addons } from 'storybook/manager-api';
import { retrodeckTheme } from './theme';

addons.setConfig({
  theme: retrodeckTheme,
});
