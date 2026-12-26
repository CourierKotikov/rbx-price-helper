import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-svelte'],
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  manifest: {
    name: 'Rbx Price Helper - Выгодное пополнение Robux в Roblox',
    description: 'Сравнение цен на подарочные карты и пополнение баланса для игры Roblox в РФ и СНГ.',
    permissions: ['storage'],
    host_permissions: ['https://yourdomain.com*'],
  },
});
