import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // 首頁直接導到音序器
    {
      path: '/',
      redirect: '/sequencer',
    },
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
    {
      path: '/variants/sequencer/4',
      name: 'sequencer-variant-4',
      component: () => import('../views/variants/SequencerVariant4.vue'),
    },
    {
      path: '/variants/sequencer/5',
      name: 'sequencer-variant-5',
      component: () => import('../views/variants/SequencerVariant5.vue'),
    },
    {
      path: '/variants/sequencer/6',
      name: 'sequencer-variant-6',
      component: () => import('../views/variants/SequencerVariant6.vue'),
    },
    {
      path: '/variants/sequencer/7',
      name: 'sequencer-variant-7',
      component: () => import('../views/variants/SequencerVariant7.vue'),
    },
    {
      path: '/variants/sequencer/8',
      name: 'sequencer-variant-8',
      component: () => import('../views/variants/SequencerVariant8.vue'),
    },
    {
      path: '/variants/sequencer/9',
      name: 'sequencer-variant-9',
      component: () => import('../views/variants/SequencerVariant9.vue'),
    },
    {
      path: '/variants/sequencer/10',
      name: 'sequencer-variant-10',
      component: () => import('../views/variants/SequencerVariant10.vue'),
    },
    {
      path: '/variants/sequencer/11',
      name: 'sequencer-variant-11',
      component: () => import('../views/variants/SequencerVariant11.vue'),
    },
    {
      path: '/variants/sequencer/12',
      name: 'sequencer-variant-12',
      component: () => import('../views/variants/SequencerVariant12.vue'),
    },
    {
      path: '/variants/sequencer/13',
      name: 'sequencer-variant-13',
      component: () => import('../views/variants/SequencerVariant13.vue'),
    },
  ],
});

export default router;
