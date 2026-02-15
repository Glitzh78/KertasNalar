<template>
  <div class="space-y-4">
    <div class="flex flex-wrap justify-between items-center gap-4">
      <h1 class="text-2xl font-bold">Daftar Ujian</h1>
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
        Buat Ujian
      </router-link>
    </div>

    <!-- Filters -->
    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <div class="flex flex-wrap gap-4">
          <div class="form-control flex-1 min-w-[200px]">
            <input
              v-model="filters.search"
              type="text"
              placeholder="Cari ujian..."
              class="input input-bordered"
              @keyup.enter="applyFilters"
            />
          </div>
          <select v-model="filters.exam_type" class="select select-bordered">
            <option value="">Semua Jenis</option>
            <option value="TKA">TKA</option>
            <option value="ANBK">ANBK</option>
            <option value="UAS">UAS</option>
            <option value="UTS">UTS</option>
            <option value="UH">UH</option>
            <option value="PAS">PAS</option>
            <option value="PTS">PTS</option>
            <option value="CUSTOM">CUSTOM</option>
          </select>
          <select v-model="filters.status" class="select select-bordered">
            <option value="">Semua Status</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
          <button class="btn btn-primary" @click="applyFilters">Filter</button>
          <button class="btn btn-ghost" @click="clearFilters">Clear</button>
        </div>
      </div>
    </div>

    <!-- Exam Table -->
    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <div v-if="examStore.loading" class="flex justify-center py-8">
          <span class="loading loading-spinner loading-lg text-primary"></span>
        </div>
        <div v-else-if="examStore.exams.length === 0" class="alert alert-info">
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
          <span>Tidak ada ujian ditemukan.</span>
        </div>
        <div v-else>
          <div class="overflow-x-auto">
            <table class="table table-zebra">
              <thead>
                <tr>
                  <th>Judul</th>
                  <th>Jenis</th>
                  <th>Waktu</th>
                  <th>Status</th>
                  <th>Tanggal</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="exam in examStore.exams" :key="exam.id">
                  <td class="font-medium">{{ exam.title }}</td>
                  <td>
                    <span class="badge badge-ghost">{{ exam.exam_type }}</span>
                  </td>
                  <td>{{ exam.time_limit || 0 }} menit</td>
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
                    <div class="dropdown dropdown-end">
                      <button tabindex="0" class="btn btn-sm btn-ghost">
                        Aksi
                      </button>
                      <ul
                        tabindex="0"
                        class="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-32"
                      >
                        <li>
                          <router-link :to="`/exam/${exam.id}`"
                            >Edit</router-link
                          >
                        </li>
                        <li>
                          <a @click="deleteExam(exam.id)" class="text-error"
                            >Hapus</a
                          >
                        </li>
                      </ul>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div class="flex justify-center mt-4">
            <div class="join">
              <button
                class="join-item btn"
                :disabled="examStore.pagination.page === 1"
                @click="changePage(examStore.pagination.page - 1)"
              >
                «
              </button>
              <button class="join-item btn btn-active">
                {{ examStore.pagination.page }}
              </button>
              <button
                class="join-item btn"
                :disabled="
                  examStore.pagination.page * examStore.pagination.limit >=
                  examStore.pagination.total
                "
                @click="changePage(examStore.pagination.page + 1)"
              >
                »
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useExamStore } from "@/stores/examStore";

const examStore = useExamStore();

const filters = ref({
  search: "",
  exam_type: "",
  status: "",
});

const applyFilters = () => {
  examStore.setFilters(filters.value);
  examStore.fetchExams(1);
};

const clearFilters = () => {
  filters.value = { search: "", exam_type: "", status: "" };
  examStore.clearFilters();
  examStore.fetchExams(1);
};

const changePage = (page) => {
  examStore.fetchExams(page);
};

const deleteExam = async (id) => {
  if (confirm("Apakah Anda yakin ingin menghapus ujian ini?")) {
    try {
      await examStore.deleteExam(id);
    } catch (error) {
      alert("Gagal menghapus ujian: " + error.message);
    }
  }
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString("id-ID");
};

onMounted(() => {
  examStore.fetchExams(1);
});
</script>
