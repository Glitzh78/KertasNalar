<template>
  <div class="space-y-4">
    <div class="flex flex-wrap justify-between items-center gap-4">
      <h1 class="text-2xl font-bold">
        {{ isNewExam ? "Buat Ujian Baru" : "Edit Ujian" }}
      </h1>
      <div class="flex gap-2">
        <button class="btn btn-success" @click="saveExam" :disabled="saving">
          {{ saving ? "Menyimpan..." : isNewExam ? "Buat" : "Simpan" }}
        </button>
        <button
          class="btn btn-primary"
          @click="publishExam"
          :disabled="isNewExam || examStore.currentExam?.status === 'published'"
        >
          Publish
        </button>
      </div>
    </div>

    <!-- Exam Info Form -->
    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <h2 class="card-title">Informasi Ujian</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="form-control">
            <label class="label"
              ><span class="label-text">Judul Ujian</span></label
            >
            <input
              v-model="examForm.title"
              type="text"
              class="input input-bordered"
              placeholder="Masukkan judul ujian"
            />
          </div>
          <div class="form-control">
            <label class="label"
              ><span class="label-text">Jenis Ujian</span></label
            >
            <select v-model="examForm.exam_type" class="select select-bordered">
              <option value="TKA">TKA</option>
              <option value="ANBK">ANBK</option>
              <option value="UAS">UAS</option>
              <option value="UTS">UTS</option>
              <option value="UH">UH</option>
              <option value="PAS">PAS</option>
              <option value="PTS">PTS</option>
              <option value="CUSTOM">CUSTOM</option>
            </select>
          </div>
          <div class="form-control">
            <label class="label"
              ><span class="label-text">Waktu (menit)</span></label
            >
            <input
              v-model.number="examForm.time_limit"
              type="number"
              class="input input-bordered"
              min="0"
            />
          </div>
          <div class="form-control">
            <label class="label"
              ><span class="label-text">Tingkat Kelas</span></label
            >
            <div class="flex flex-wrap gap-2">
              <label
                v-for="grade in grades"
                :key="grade"
                class="cursor-pointer label gap-1"
              >
                <input
                  type="checkbox"
                  :value="grade"
                  v-model="examForm.grades"
                  class="checkbox checkbox-sm"
                />
                <span class="label-text">K{{ grade }}</span>
              </label>
            </div>
          </div>
          <div class="form-control md:col-span-2">
            <label class="label"
              ><span class="label-text">Deskripsi</span></label
            >
            <textarea
              v-model="examForm.description"
              class="textarea textarea-bordered"
              placeholder="Deskripsi ujian (opsional)"
            ></textarea>
          </div>
        </div>
      </div>
    </div>

    <!-- Questions Section -->
    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <div class="flex justify-between items-center">
          <h2 class="card-title">Daftar soal</h2>
          <div class="dropdown dropdown-end">
            <button tabindex="0" class="btn btn-primary btn-sm">
              + Tambah soal
            </button>
            <ul
              tabindex="0"
              class="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-48"
            >
              <li>
                <a @click="addQuestion('multiple_choice')">Pilihan Ganda</a>
              </li>
              <li><a @click="addQuestion('essay')">Essay</a></li>
              <li><a @click="addQuestion('fill_blank')">Isian Singkat</a></li>
              <li><a @click="addQuestion('true_false')">Benar/Salah</a></li>
            </ul>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <span class="loading loading-spinner loading-lg text-primary"></span>
        </div>
        <div v-else-if="questions.length === 0" class="alert alert-info mt-4">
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
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <span>Belum ada soal. Klik "Tambah soal" untuk memulai.</span>
        </div>
        <div v-else class="space-y-4 mt-4">
          <div
            v-for="(question, index) in questions"
            :key="index"
            class="border rounded-lg p-4"
          >
            <div class="flex justify-between items-start">
              <div class="flex items-center gap-2">
                <span class="font-bold text-lg">{{ index + 1 }}.</span>
                <span class="badge badge-ghost">{{
                  getQuestionTypeLabel(question.question_type)
                }}</span>
                <span class="badge badge-outline"
                  >{{ question.points }} poin</span
                >
              </div>
              <button
                class="btn btn-sm btn-ghost text-error"
                @click="removeQuestion(index)"
              >
                Hapus
              </button>
            </div>
            <div class="mt-2">
              <textarea
                v-model="question.content"
                class="textarea textarea-bordered w-full"
                placeholder="Masukkan soal"
              ></textarea>
            </div>

            <!-- Options for multiple choice -->
            <div
              v-if="question.question_type === 'multiple_choice'"
              class="mt-2 space-y-2"
            >
              <div
                v-for="(option, optIndex) in question.options"
                :key="optIndex"
                class="flex items-center gap-2"
              >
                <input
                  type="radio"
                  :name="`correct-${index}`"
                  :checked="option.is_correct"
                  @change="setCorrectOption(index, optIndex)"
                  class="radio radio-success"
                />
                <input
                  v-model="option.content"
                  type="text"
                  class="input input-bordered input-sm flex-1"
                  :placeholder="`Opsi ${option.option_label}`"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useExamStore } from "@/stores/examStore";
import { QuestionService } from "@/services/api";

const route = useRoute();
const router = useRouter();
const examStore = useExamStore();

const examId = computed(() => route.params.id);
const isNewExam = computed(() => !examId.value);

const loading = ref(true);
const saving = ref(false);

const grades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

const examForm = ref({
  title: "",
  exam_type: "UTS",
  description: "",
  time_limit: 60,
  grades: [],
});

const questions = ref([]);

const getQuestionTypeLabel = (type) => {
  const labels = {
    multiple_choice: "Pilihan Ganda",
    essay: "Essay",
    fill_blank: "Isian Singkat",
    true_false: "Benar/Salah",
  };
  return labels[type] || type;
};

const addQuestion = (type) => {
  const newQuestion = {
    question_type: type,
    content: "",
    points: 1,
    order_num: questions.value.length + 1,
    options:
      type === "multiple_choice"
        ? [
            { option_label: "A", content: "", is_correct: false },
            { option_label: "B", content: "", is_correct: false },
            { option_label: "C", content: "", is_correct: false },
            { option_label: "D", content: "", is_correct: false },
          ]
        : [],
  };
  questions.value.push(newQuestion);
};

const removeQuestion = (index) => {
  questions.value.splice(index, 1);
};

const setCorrectOption = (questionIndex, optionIndex) => {
  questions.value[questionIndex].options.forEach((opt, i) => {
    opt.is_correct = i === optionIndex;
  });
};

const saveExam = async () => {
  if (!examForm.value.title) {
    alert("Judul ujian harus diisi");
    return;
  }

  saving.value = true;
  try {
    let exam;
    if (isNewExam.value) {
      exam = await examStore.createExam(examForm.value);
      router.replace(`/exam/${exam.id}`);
    } else {
      exam = await examStore.updateExam(examId.value, examForm.value);
    }

    // Save questions
    for (const question of questions.value) {
      if (question.id) {
        // Update existing question
        await QuestionService.update(question.id, {
          content: question.content,
          question_type: question.question_type,
          points: question.points,
          order_num: question.order_num,
          options: question.options,
        });
      } else {
        // Create new question
        await QuestionService.create({
          exam_id: exam.id,
          content: question.content,
          question_type: question.question_type,
          points: question.points,
          order_num: question.order_num,
          options: question.options,
        });
      }
    }

    alert("Ujian berhasil disimpan!");
  } catch (error) {
    console.error("Save error:", error);
    alert("Gagal menyimpan ujian: " + error.message);
  } finally {
    saving.value = false;
  }
};

const publishExam = async () => {
  if (confirm("Apakah Anda yakin ingin mempublish ujian ini?")) {
    try {
      await examStore.publishExam(examId.value);
      alert("Ujian berhasil dipublish!");
    } catch (error) {
      alert("Gagal mempublish: " + error.message);
    }
  }
};

onMounted(async () => {
  if (!isNewExam.value) {
    try {
      await examStore.fetchExamById(examId.value);
      examForm.value = {
        title: examStore.currentExam.title,
        exam_type: examStore.currentExam.exam_type,
        description: examStore.currentExam.description || "",
        time_limit: examStore.currentExam.time_limit,
        grades: examStore.currentExam.grades || [],
      };
      questions.value = examStore.questions;
    } catch (error) {
      console.error("Error loading exam:", error);
    }
  }
  loading.value = false;
});
</script>
