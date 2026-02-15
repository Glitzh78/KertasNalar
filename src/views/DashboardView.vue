<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold">Dashboard</h1>

    <!-- Stats Cards -->
    <div class="stats stats-vertical lg:stats-horizontal shadow w-full">
      <div class="stat">
        <div class="stat-figure text-primary">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            class="inline-block w-8 h-8 stroke-current"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            ></path>
          </svg>
        </div>
        <div class="stat-title">Total Ujian</div>
        <div class="stat-value text-primary">{{ stats.totalExams }}</div>
      </div>

      <div class="stat">
        <div class="stat-figure text-secondary">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            class="inline-block w-8 h-8 stroke-current"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
            ></path>
          </svg>
        </div>
        <div class="stat-title">Draft</div>
        <div class="stat-value text-secondary">{{ stats.draftExams }}</div>
      </div>

      <div class="stat">
        <div class="stat-figure text-accent">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            class="inline-block w-8 h-8 stroke-current"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
        </div>
        <div class="stat-title">Published</div>
        <div class="stat-value text-accent">{{ stats.publishedExams }}</div>
      </div>

      <div class="stat">
        <div class="stat-title">Kategori</div>
        <div class="stat-value">{{ stats.totalCategories }}</div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="flex flex-wrap gap-2">
      <router-link to="/exam/new" class="btn btn-primary">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          class="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 4v16m8-8H4"
          />
        </svg>
        Buat Ujian Baru
      </router-link>
      <router-link to="/exams" class="btn btn-outline"
        >Lihat Semua Ujian</router-link
      >
      <router-link to="/bank" class="btn btn-outline">Bank soal</router-link>
    </div>

    <!-- Recent Exams -->
    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <h2 class="card-title">Ujian Terbaru</h2>
        <div v-if="loading" class="flex justify-center py-8">
          <span class="loading loading-spinner loading-lg text-primary"></span>
        </div>
        <div v-else-if="recentExams.length === 0" class="alert alert-info">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="stroke-current shrink-0 h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span>Belum ada ujian. Buat ujian pertama Anda!</span>
        </div>
        <div v-else class="overflow-x-auto">
          <table class="table table-zebra">
            <thead>
              <tr>
                <th>Judul</th>
                <th>Jenis</th>
                <th>Status</th>
                <th>Tanggal</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="exam in recentExams" :key="exam.id">
                <td>{{ exam.title }}</td>
                <td>
                  <span class="badge badge-ghost">{{ exam.exam_type }}</span>
                </td>
                <td>
                  <span
                    :class="[
                      'badge',
                      exam.status === 'published'
                        ? 'badge-success'
                        : 'badge-warning',
                    ]"
                  >
                    {{ exam.status }}
                  </span>
                </td>
                <td>{{ formatDate(exam.created_at) }}</td>
                <td>
                  <router-link
                    :to="`/exam/${exam.id}`"
                    class="btn btn-sm btn-ghost"
                  >
                    Edit
                  </router-link>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { useExamStore } from "@/stores/examStore";

const examStore = useExamStore();

const loading = ref(true);

const stats = computed(() => ({
  totalExams: examStore.pagination.total,
  draftExams: examStore.exams.filter((e) => e.status === "draft").length,
  publishedExams: examStore.exams.filter((e) => e.status === "published")
    .length,
  totalCategories: 0,
}));

const recentExams = computed(() => examStore.exams.slice(0, 5));

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("id-ID");
};

onMounted(async () => {
  try {
    await examStore.fetchExams(1);
  } finally {
    loading.value = false;
  }
});
</script>
