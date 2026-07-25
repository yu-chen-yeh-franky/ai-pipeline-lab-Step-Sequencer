import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/sequencer',
      name: 'sequencer',
      component: () => import('../views/SequencerView.vue'),
    },
    // --- 設計變體比較用:行為與 /sequencer 完全相同,只有呈現方式不同 ---
    {
      path: '/variants/sequencer/1',
      name: 'sequencer-variant-1',
      component: () => import('../views/variants/SequencerVariant1.vue'),
    },
    {
      path: '/variants/sequencer/2',
      name: 'sequencer-variant-2',
      component: () => import('../views/variants/SequencerVariant2.vue'),
    },
    {
      path: '/variants/sequencer/3',
      name: 'sequencer-variant-3',
      component: () => import('../views/variants/SequencerVariant3.vue'),
    },
  ],
});

export default router;
