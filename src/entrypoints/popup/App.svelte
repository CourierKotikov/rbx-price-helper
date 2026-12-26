<script lang="ts">
  import { onMount } from 'svelte';

  type Currency = 'RUB' | 'KZT' | 'BYN';

  interface Offer {
    store: string;
    type: string;
    payment: string;
    prices: Record<Currency, number>;
    url: string;
    promo?: string;
  }

  type PricesResponse = Record<string, Offer[]>;

  const API_URL = 'https://yourdomain.com';

  const FALLBACK_DATA: PricesResponse = {
    '800': [
      {
        store: 'Kupikod',
        type: 'Код (РФ / Global)',
        payment: 'СБП, Карты РФ',
        prices: { RUB: 890, KZT: 4850, BYN: 32 },
        url: 'https://kupikod.com',
        promo: 'RBXHELP5',
      },
      {
        store: 'Donatov.net',
        type: 'Подарочный код',
        payment: 'СБП, SberPay',
        prices: { RUB: 915, KZT: 4990, BYN: 33 },
        url: 'https://donatov.net',
      },
      {
        store: 'МТС Оплата',
        type: 'Ваучер на почту',
        payment: 'СБП, Любой банк',
        prices: { RUB: 950, KZT: 5200, BYN: 35 },
        url: 'https://mts.ru',
      },
    ],
    '400': [
      {
        store: 'Donatov.net',
        type: 'Подарочный код',
        payment: 'СБП, SberPay',
        prices: { RUB: 460, KZT: 2500, BYN: 16.5 },
        url: 'https://donatov.net',
      },
      {
        store: 'Kupikod',
        type: 'Код (РФ / Global)',
        payment: 'СБП, Карты РФ',
        prices: { RUB: 475, KZT: 2590, BYN: 17 },
        url: 'https://kupikod.com',
      },
    ],
  };

  const CURRENCY_SYMBOLS: Record<Currency, string> = {
    RUB: '₽',
    KZT: '₸',
    BYN: 'Br',
  };

  let amount = $state('800');
  let currency = $state<Currency>('RUB');
  let pricesCache = $state<PricesResponse>(FALLBACK_DATA);
  let loading = $state(true);
  let copiedStore = $state<string | null>(null);

  let sortedOffers = $derived.by(() => {
    const list = pricesCache[amount] || [];
    return [...list].sort((a, b) => a.prices[currency] - b.prices[currency]);
  });

  onMount(async () => {
    const saved = await browser.storage.local.get(['amount', 'currency']);
    if (saved.amount) amount = saved.amount as string;
    if (saved.currency) currency = saved.currency as Currency;

    try {
      const response = await fetch(API_URL);
      if (response.ok) {
        pricesCache = await response.json();
      }
    } catch {
      pricesCache = FALLBACK_DATA;
    } finally {
      loading = false;
    }
  });

  $effect(() => {
    browser.storage.local.set({ amount, currency });
  });

  async function copyPromo(promo: string, store: string) {
    await navigator.clipboard.writeText(promo);
    copiedStore = store;
    setTimeout(() => {
      if (copiedStore === store) copiedStore = null;
    }, 2000);
  }
</script>

<div class="p-4 select-none">
  <header class="mb-3.5">
    <h1 class="text-[17px] font-bold text-white leading-tight">Выгодные цены на Robux</h1>
    <p class="text-xs text-zinc-400 mt-0.5">Сравнение площадок РФ и СНГ</p>
  </header>

  <div class="flex gap-2 mb-3.5">
    <select
      bind:value={amount}
      aria-label="Количество Robux"
      class="flex-1 bg-[#1e2228] text-white text-[13px] px-2.5 py-2 rounded-lg border border-zinc-700/80 focus:border-emerald-500 outline-none cursor-pointer"
    >
      <option value="400">400 Robux</option>
      <option value="800">800 Robux</option>
      <option value="1700">1 700 Robux</option>
      <option value="4500">4 500 Robux</option>
    </select>

    <select
      bind:value={currency}
      aria-label="Валюта"
      class="flex-1 bg-[#1e2228] text-white text-[13px] px-2.5 py-2 rounded-lg border border-zinc-700/80 focus:border-emerald-500 outline-none cursor-pointer"
    >
      <option value="RUB">RUB (₽)</option>
      <option value="KZT">KZT (₸)</option>
      <option value="BYN">BYN (Br)</option>
    </select>
  </div>

  <main class="flex flex-col gap-2 min-h-45">
    {#if loading}
      <div class="text-center text-zinc-400 text-[13px] py-10">
        Загрузка актуальных цен...
      </div>
    {:else if sortedOffers.length === 0}
      <div class="text-center text-zinc-400 text-[13px] py-10">
        Нет предложений для этого номинала
      </div>
    {:else}
            {#each sortedOffers as item, index (item.store)}
        {const isBest = $derived(index === 0)}
        <div
          class="rounded-xl p-3 border flex items-center justify-between transition-colors {isBest
            ? 'bg-[#16241c] border-emerald-500/80'
            : 'bg-[#1e2228] border-zinc-800 hover:border-zinc-700'}"
        >
          <div class="min-w-0 pr-2">
            {#if isBest}
              <span class="inline-block text-[10px] font-semibold bg-emerald-600 text-white px-1.5 py-0.5 rounded mb-1">
                Лучшая цена
              </span>
            {/if}
            <div class="font-semibold text-sm text-white truncate">{item.store}</div>
            <div class="text-[11px] text-zinc-400 truncate mt-0.5">
              {item.type} • {item.payment}
            </div>

            {#if item.promo}
              <button
                type="button"
                onclick={() => copyPromo(item.promo!, item.store)}
                class="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded bg-zinc-800 hover:bg-zinc-700 text-emerald-400 border border-dashed border-emerald-500/40 cursor-pointer"
              >
                {#if copiedStore === item.store}
                  Скопировано!
                {:else}
                  Промокод: {item.promo}
                {/if}
              </button>
            {/if}
          </div>

          <div class="text-right shrink-0">
            <div class="text-[15px] font-bold text-white mb-1.5">
              {item.prices[currency]} {CURRENCY_SYMBOLS[currency]}
            </div>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              class="inline-block bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3 py-1.5 rounded-md transition-colors"
            >
              Купить
            </a>
          </div>
        </div>
      {/each}
    {/if}
  </main>

  <footer class="mt-3.5 pt-2.5 border-t border-zinc-800/80 text-[10px] text-zinc-500 leading-snug">
    Цены обновляются каждые 15 минут с учетом комиссий. Расширение использует партнерские ссылки для монетизации сервиса.
  </footer>
</div>
