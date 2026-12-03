import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';

import HomePage from '../views/HomePage.vue';
import LoginPage from '@/views/LoginPage.vue';
import TabsPage from '@/views/TabsPage.vue';

// const routes: RouteRecordRaw[] = [
//   {
//     path: '/',
//     redirect: '/auth',
//   },
//   {
//     path: '/home',
//     name: 'Home',
//     component: HomePage,
//   },
//   {
//     path: '/auth',
//     name: 'Auth',
//     component: LoginPage,
//   }
// ];

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/tabs/accueil' },
  { path: '/auth', component: () => import('@/views/LoginPage.vue') },
  {
    path: '/tabs/',
    component: TabsPage,
    children: [
      { path: '', redirect: '/tabs/accueil' },
      { path: 'accueil', component: () => import('@/views/HomePage.vue') },
      // { path: 'accueil/:id', component: () => import('@/views/ListingDetailPage.vue') },
      { path: 'publier', component: () => import('@/views/PublierPage.vue') },
      { path: 'profil', component: () => import('@/views/ProfilPage.vue') },
      { path: 'favoris', component: () => import('@/views/FavoritesPage.vue') },
      { path: 'vendeur/:sellerId', component: () => import('@/views/VendeurProfilePage.vue') },

    ],
  },
];
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(async (to) => {
  const { user } = await FirebaseAuthentication.getCurrentUser();
  if (!user && to.path !== '/auth') return '/auth';
  if (user && to.path === '/auth') return '/tabs/accueil';
});

export default router;
