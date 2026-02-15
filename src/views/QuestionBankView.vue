<template>
  <div class="space-y-4">
    <div class="flex flex-wrap justify-between items-center gap-4">
      <h1 class="text-2xl font-bold">Bank soal</h1>
      <button class="btn btn-primary" @click="showAddModal = true">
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
        Tambah soal
      </button>
    </div>

    <!-- Filters -->
    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <div class="flex flex-wrap gap-4">
          <div class="form-control flex-1 min-w-[200px]">
            <input
              v-model="filters.search"
              type="text"
              placeholder="Cari soal..."
              class="input input-bordered"
              @keyup.enter="applyFilters"
            />
          </div>
          <select
            v-model="filters.question_type"
            class="select select-bordered"
          >
            <option value="">Semua Jenis</option>
            <option value="multiple_choice">Pilihan Ganda</option>
            <option value="essay">Essay</option>
            <option value="fill_blank">Isian Singkat</option>
            <option value="true_false">Benar/Salah</option>
          </select>
          <button class="btn btn-primary" @click="applyFilters">Filter</button>
          <button class="btn btn-ghost" @click="clearFilters">Clear</button>
        </div>
      </div>
    </div>

    <!-- Questions Table -->
    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <div v-if="loading" class="flex justify-center py-8">
          <span class="loading loading-spinner loading-lg text-primary"></span>
        </div>
        <div v-else-if="questions.length === 0" class="alert alert-info">
          <span>Tidak ada soal di bank soal.</span>
        </div>
        <div v-else>
          <div class="overflow-x-auto">
            <table class="table table-zebra">
              <thead>
                <tr>
                  <th>Soal</th>
                  <th>Jenis</th>
                  <th>Poin</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="q in questions" :key="q.id">
                  <td class="max-w-md truncate">{{ q.content }}</td>
                  <td>
                    <span class="badge badge-ghost">{{
                      getQuestionTypeLabel(q.question_type)
                    }}</span>
                  </td>
                  <td>{{ q.points }}</td>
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
                          <a @click="copyToExam(q.id)" class="text-primary"
                            >Salin ke Ujian</a
                          >
                        </li>
                        <li>
                          <a @click="deleteQuestion(q.id)" class="text-error"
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
        </div>
      </div>
    </div>

    <!-- Add Question Modal -->
    <dialog :class="['modal', { 'modal-open': showAddModal }]">
      <div class="modal-box">
        <h3 class="font-bold text-lg">Tambah soal ke Bank</h3>
        <div class="py-4 space-y-4">
          <div class="form-control">
            <label class="label"
              ><span class="label-text">Jenis soal</span></label
            >
            <select
              v-model="newQuestion.question_type"
              class="select select-bordered"
            >
              <option value="multiple_choice">Pilihan Ganda</option>
              <option value="essay">Essay</option>
              <option value="fill_blank">Isian Singkat</option>
              <option value="true_false">Benar/Salah</option>
            </select>
          </div>
          <div class="form-control">
            <label class="label"
              ><span class="label-text">Isi soal</span></label
            >
            <textarea
              v-model="newQuestion.content"
              class="textarea textarea-bordered"
              placeholder="Masukkan soal"
            ></textarea>
          </div>
          <div class="form-control">
            <label class="label"><span class="label-text">Poin</span></label>
            <input
              v-model.number="newQuestion.points"
              type="number"
              class="input input-bordered"
              min="1"
            />
          </div>
        </div>
        <div class="modal-action">
          <button class="btn" @click="showAddModal = false">Batal</button>
          <button class="btn btn-primary" @click="addToBank">Simpan</button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button @click="showAddModal = false">close</button>
      </form>
    </dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { QuestionBankService } from "@/services/api";

const loading = ref(true);
const questions = ref([]);
const showAddModal = ref(false);

const filters = ref({
  search: "",
  question_type: "",
});

const newQuestion = ref({
  question_type: "multiple_choice",
  content: "",
  points: 1,
});

const getQuestionTypeLabel = (type) => {
  const labels = {
    multiple_choice: "Pilihan Ganda",
    essay: "Essay",
    fill_blank: "Isian Singkat",
    true_false: "Benar/Salah",
  };
  return labels[type] || type;
};

const fetchQuestions = async () => {
  loading.value = true;
  try {
    questions.value = await QuestionBankService.getAll({
      ...filters.value,
      limit: 100,
    });
  } catch (error) {
    console.error("Error fetching questions:", error);
  } finally {
    loading.value = false;
  }
};

const applyFilters = () => {
  fetchQuestions();
};

const clearFilters = () => {
  filters.value = { search: "", question_type: "" };
  fetchQuestions();
};

const addToBank = async () => {
  if (!newQuestion.value.content) {
    alert("Isi soal harus diisi");
    return;
  }
  try {
    await QuestionBankService.create(newQuestion.value);
    showAddModal.value = false;
    newQuestion.value = {
      question_type: "multiple_choice",
      content: "",
      points: 1,
    };
    fetchQuestions();
  } catch (error) {
    alert("Gagal menambahkan soal: " + error.message);
  }
};

const copyToExam = async (questionId) => {
  alert("Fitur salin ke ujian akan segera hadir!");
};

const deleteQuestion = async (id) => {
  if (confirm("Hapus soal ini dari bank soal?")) {
    try {
      await QuestionBankService.delete(id);
      fetchQuestions();
    } catch (error) {
      alert("Gagal menghapus soal: " + error.message);
    }
  }
};

onMounted(() => {
  fetchQuestions();
});
</script>
