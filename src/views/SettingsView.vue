<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-bold">Pengaturan</h1>

    <!-- Categories Management -->
    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <div class="flex justify-between items-center">
          <h2 class="card-title">Kategori soal</h2>
          <button
            class="btn btn-primary btn-sm"
            @click="showAddCategoryModal = true"
          >
            + Tambah Kategori
          </button>
        </div>

        <div v-if="loading" class="flex justify-center py-8">
          <span class="loading loading-spinner loading-lg text-primary"></span>
        </div>
        <div v-else-if="categories.length === 0" class="alert alert-info mt-4">
          <span>Belum ada kategori.</span>
        </div>
        <div v-else class="overflow-x-auto mt-4">
          <table class="table table-zebra">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Deskripsi</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="cat in categories" :key="cat.id">
                <td class="font-medium">{{ cat.name }}</td>
                <td>{{ cat.description || "-" }}</td>
                <td>
                  <button
                    class="btn btn-sm btn-ghost text-error"
                    @click="deleteCategory(cat.id)"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- App Info -->
    <div class="card bg-base-100 shadow">
      <div class="card-body">
        <h2 class="card-title">Tentang Aplikasi</h2>
        <div class="space-y-2">
          <p><strong>Nama:</strong> KertasNalar</p>
          <p><strong>Versi:</strong> 1.0.0</p>
          <p>
            <strong>Tech Stack:</strong> Tauri + Vue 3 + TailwindCSS + SQLite
          </p>
          <p class="text-sm text-base-content/70">
            Aplikasi desktop open-source untuk membantu guru dan pendidik
            membuat soal latihan dan ujian.
          </p>
          <p class="text-sm text-success">✓ Gratis untuk semua orang</p>
        </div>
      </div>
    </div>

    <!-- Add Category Modal -->
    <dialog :class="['modal', { 'modal-open': showAddCategoryModal }]">
      <div class="modal-box">
        <h3 class="font-bold text-lg">Tambah Kategori</h3>
        <div class="py-4 space-y-4">
          <div class="form-control">
            <label class="label"
              ><span class="label-text">Nama Kategori</span></label
            >
            <input
              v-model="newCategory.name"
              type="text"
              class="input input-bordered"
              placeholder="Masukkan nama kategori"
            />
          </div>
          <div class="form-control">
            <label class="label"
              ><span class="label-text">Deskripsi</span></label
            >
            <textarea
              v-model="newCategory.description"
              class="textarea textarea-bordered"
              placeholder="Deskripsi (opsional)"
            ></textarea>
          </div>
        </div>
        <div class="modal-action">
          <button class="btn" @click="showAddCategoryModal = false">
            Batal
          </button>
          <button class="btn btn-primary" @click="addCategory">Simpan</button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button @click="showAddCategoryModal = false">close</button>
      </form>
    </dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { CategoryService } from "@/services/api";

const loading = ref(true);
const categories = ref([]);
const showAddCategoryModal = ref(false);

const newCategory = ref({
  name: "",
  description: "",
});

const fetchCategories = async () => {
  loading.value = true;
  try {
    categories.value = await CategoryService.getAll();
  } catch (error) {
    console.error("Error fetching categories:", error);
  } finally {
    loading.value = false;
  }
};

const addCategory = async () => {
  if (!newCategory.value.name) {
    alert("Nama kategori harus diisi");
    return;
  }
  try {
    await CategoryService.create(newCategory.value);
    showAddCategoryModal.value = false;
    newCategory.value = { name: "", description: "" };
    fetchCategories();
  } catch (error) {
    alert("Gagal menambahkan kategori: " + error.message);
  }
};

const deleteCategory = async (id) => {
  if (confirm("Hapus kategori ini?")) {
    alert("Fitur hapus kategori akan segera hadir!");
  }
};

onMounted(() => {
  fetchCategories();
});
</script>

//hai 
//aku Muhammad Ghazi Daris Hamizan
//kalau kalian baca ini aku bakal kasih apresiasi
//kalian mau ngulik ini👍👍