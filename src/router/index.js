// Vue Router Configuration
import { createRouter, createWebHashHistory } from 'vue-router';

import DashboardView from '@/views/DashboardView.vue';
import ExamListView from '@/views/ExamListView.vue';
import ExamEditorView from '@/views/ExamEditorView.vue';
import QuestionBankView from '@/views/QuestionBankView.vue';
import SettingsView from '@/views/SettingsView.vue';

const routes = [
  {
    path: '/',
    name: 'dashboard',
    component: DashboardView,
  },
  {
    path: '/exams',
    name: 'exams',
    component: ExamListView,
  },
  {
    path: '/exam/new',
    name: 'exam-new',
    component: ExamEditorView,
  },
  {
    path: '/exam/:id',
    name: 'exam-edit',
    component: ExamEditorView,
  },
  {
    path: '/bank',
    name: 'question-bank',
    component: QuestionBankView,
  },
  {
    path: '/settings',
    name: 'settings',
    component: SettingsView,
  },
];

const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

export default router;
