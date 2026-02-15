// Question Bank Page
import { QuestionBankService, CategoryService, ExamService } from '../services/tauri-api.js';

export const QuestionBankPage = {
  currentPage: 1,
  filters: {
    search: '',
    question_type: '',
    category_id: '',
  },
  
  async render(container) {
    container.innerHTML = this.getLoadingTemplate();
    
    try {
      const [questionsResult, categoriesResult] = await Promise.all([
        QuestionBankService.getQuestions({
          page: this.currentPage,
          limit: 10,
          ...this.filters,
        }),
        CategoryService.getAll(),
      ]);
      
      const questions = questionsResult?.questions || [];
      const total = questionsResult?.total || 0;
      const categories = categoriesResult?.categories || [];
      const totalPages = Math.ceil(total / 10);
      
      container.innerHTML = this.getTemplate(questions, categories, total, totalPages);
      this.setupEventListeners(container);
      
    } catch (error) {
      console.error('Question bank error:', error);
      container.innerHTML = this.getErrorTemplate(error.message);
    }
  },
  
  getLoadingTemplate() {
    return `
      <div class="flex justify-center items-center min-h-[400px]">
        <span class="loading loading-spinner loading-lg text-primary"></span>
      </div>
    `;
  },
  
  getErrorTemplate(message) {
    return `
      <div class="alert alert-error max-w-lg mx-auto mt-8">
        <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Gagal memuat data: ${message}</span>
      </div>
    `;
  },
  
  getTemplate(questions, categories, total, totalPages) {
    const questionTypes = [
      { value: 'multiple_choice', label: 'Pilihan Ganda' },
      { value: 'essay', label: 'Essay' },
      { value: 'fill_blank', label: 'Isian Singkat' },
      { value: 'true_false', label: 'Benar/Salah' },
    ];
    
    return `
      <div class="space-y-4">
        <div class="flex flex-wrap justify-between items-center gap-4">
          <h1 class="text-2xl font-bold">Bank soal</h1>
          <button class="btn btn-primary" id="add-to-bank">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Tambah soal
          </button>
        </div>
        
        <!-- Filters -->
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <div class="flex flex-wrap gap-4">
              <div class="form-control flex-1 min-w-[200px]">
                <input type="text" 
                       placeholder="Cari soal..." 
                       class="input input-bordered" 
                       id="search-input"
                       value="${this.filters.search}" />
              </div>
              <select class="select select-bordered" id="question-type-filter">
                <option value="">Semua Jenis</option>
                ${questionTypes.map(type => `
                  <option value="${type.value}" ${this.filters.question_type === type.value ? 'selected' : ''}>${type.label}</option>
                `).join('')}
              </select>
              <select class="select select-bordered" id="category-filter">
                <option value="">Semua Kategori</option>
                ${categories.map(cat => `
                  <option value="${cat.id}" ${this.filters.category_id == cat.id ? 'selected' : ''}>${cat.name}</option>
                `).join('')}
              </select>
              <button class="btn btn-primary" id="apply-filters">Filter</button>
              <button class="btn btn-ghost" id="clear-filters">Clear</button>
            </div>
          </div>
        </div>
        
        <!-- Questions Table -->
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            ${questions.length > 0 ? `
              <div class="overflow-x-auto">
                <table class="table table-zebra">
                  <thead>
                    <tr>
                      <th>Soal</th>
                      <th>Jenis</th>
                      <th>Kategori</th>
                      <th>Poin</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${questions.map(q => `
                      <tr>
                        <td class="max-w-md truncate">${q.content}</td>
                        <td><span class="badge badge-ghost">${questionTypes.find(t => t.value === q.question_type)?.label || q.question_type}</span></td>
                        <td>${q.category_name || '-'}</td>
                        <td>${q.points}</td>
                        <td>
                          <div class="dropdown dropdown-end">
                            <button tabindex="0" class="btn btn-sm btn-ghost">Aksi</button>
                            <ul tabindex="0" class="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-32">
                              <li><a class="copy-to-exam" data-id="${q.id}">Salin ke Ujian</a></li>
                              <li><a class="edit-in-bank" data-id="${q.id}">Edit</a></li>
                              <li><a class="text-error delete-from-bank" data-id="${q.id}">Hapus</a></li>
                            </ul>
                          </div>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
              
              <!-- Pagination -->
              <div class="flex justify-center mt-4">
                <div class="join">
                  <button class="join-item btn ${this.currentPage === 1 ? 'btn-disabled' : ''}" 
                          data-page="${this.currentPage - 1}">
                    «
                  </button>
                  ${Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                    const page = i + 1;
                    return `
                      <button class="join-item btn ${page === this.currentPage ? 'btn-active' : ''}" 
                              data-page="${page}">
                        ${page}
                      </button>
                    `;
                  }).join('')}
                  <button class="join-item btn ${this.currentPage === totalPages ? 'btn-disabled' : ''}" 
                          data-page="${this.currentPage + 1}">
                    »
                  </button>
                </div>
              </div>
            ` : `
              <div class="alert alert-info">
                <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Tidak ada soal di bank soal.</span>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  },
  
  setupEventListeners(container) {
    // Search and filter
    container.querySelector('#apply-filters')?.addEventListener('click', () => {
      this.filters = {
        search: container.querySelector('#search-input')?.value || '',
        question_type: container.querySelector('#question-type-filter')?.value || '',
        category_id: container.querySelector('#category-filter')?.value || '',
      };
      this.currentPage = 1;
      this.render(container);
    });
    
    container.querySelector('#clear-filters')?.addEventListener('click', () => {
      this.filters = { search: '', question_type: '', category_id: '' };
      this.currentPage = 1;
      this.render(container);
    });
    
    // Pagination
    container.querySelectorAll('[data-page]').forEach(btn => {
      btn.addEventListener('click', () => {
        const page = parseInt(btn.dataset.page);
        if (page > 0) {
          this.currentPage = page;
          this.render(container);
        }
      });
    });
    
    // Add to bank
    container.querySelector('#add-to-bank')?.addEventListener('click', () => {
      this.showAddQuestionModal(container);
    });
    
    // Copy to exam
    container.querySelectorAll('.copy-to-exam').forEach(btn => {
      btn.addEventListener('click', () => {
        const questionId = parseInt(btn.dataset.id);
        this.showCopyToExamModal(questionId, container);
      });
    });
    
    // Delete from bank
    container.querySelectorAll('.delete-from-bank').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = parseInt(btn.dataset.id);
        if (confirm('Hapus soal ini dari bank soal?')) {
          try {
            await QuestionBankService.delete(id);
            this.render(container);
          } catch (error) {
            alert('Gagal menghapus soal: ' + error.message);
          }
        }
      });
    });
  },
  
  showAddQuestionModal(container) {
    const modal = document.createElement('dialog');
    modal.className = 'modal modal-open';
    modal.innerHTML = `
      <div class="modal-box">
        <h3 class="font-bold text-lg">Tambah soal ke Bank</h3>
        <div class="py-4 space-y-4">
          <div class="form-control">
            <label class="label"><span class="label-text">Jenis soal</span></label>
            <select class="select select-bordered" id="new-question-type">
              <option value="multiple_choice">Pilihan Ganda</option>
              <option value="essay">Essay</option>
              <option value="fill_blank">Isian Singkat</option>
              <option value="true_false">Benar/Salah</option>
            </select>
          </div>
          <div class="form-control">
            <label class="label"><span class="label-text">Isi soal</span></label>
            <textarea class="textarea textarea-bordered" id="new-question-content" placeholder="Masukkan soal"></textarea>
          </div>
          <div class="form-control">
            <label class="label"><span class="label-text">Poin</span></label>
            <input type="number" class="input input-bordered" id="new-question-points" value="1" min="1" />
          </div>
        </div>
        <div class="modal-action">
          <button class="btn" id="cancel-add">Batal</button>
          <button class="btn btn-primary" id="confirm-add">Simpan</button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button>close</button>
      </form>
    `;
    
    document.body.appendChild(modal);
    
    modal.querySelector('#cancel-add')?.addEventListener('click', () => modal.close());
    modal.querySelector('#confirm-add')?.addEventListener('click', async () => {
      const questionData = {
        question_type: modal.querySelector('#new-question-type')?.value,
        content: modal.querySelector('#new-question-content')?.value,
        points: parseInt(modal.querySelector('#new-question-points')?.value || 1),
      };
      
      if (!questionData.content) {
        alert('Isi soal harus diisi');
        return;
      }
      
      try {
        await QuestionBankService.addToBank(questionData);
        modal.close();
        this.render(container);
      } catch (error) {
        alert('Gagal menambahkan soal: ' + error.message);
      }
    });
  },
  
  async showCopyToExamModal(questionId, container) {
    try {
      const examsResult = await ExamService.getAll({ limit: 100 });
      const exams = examsResult?.exams || [];
      
      const modal = document.createElement('dialog');
      modal.className = 'modal modal-open';
      modal.innerHTML = `
        <div class="modal-box">
          <h3 class="font-bold text-lg">Salin ke Ujian</h3>
          <div class="py-4">
            ${exams.length > 0 ? `
              <div class="form-control">
                <label class="label"><span class="label-text">Pilih Ujian</span></label>
                <select class="select select-bordered" id="target-exam">
                  ${exams.map(exam => `
                    <option value="${exam.id}">${exam.title}</option>
                  `).join('')}
                </select>
              </div>
            ` : `
              <div class="alert alert-warning">
                <span>Belum ada ujian. Buat ujian terlebih dahulu.</span>
              </div>
            `}
          </div>
          <div class="modal-action">
            <button class="btn" id="cancel-copy">Batal</button>
            <button class="btn btn-primary" id="confirm-copy" ${exams.length === 0 ? 'disabled' : ''}>Salin</button>
          </div>
        </div>
        <form method="dialog" class="modal-backdrop">
          <button>close</button>
        </form>
      `;
      
      document.body.appendChild(modal);
      
      modal.querySelector('#cancel-copy')?.addEventListener('click', () => modal.close());
      modal.querySelector('#confirm-copy')?.addEventListener('click', async () => {
        const targetExamId = parseInt(modal.querySelector('#target-exam')?.value);
        
        try {
          await QuestionBankService.copyToExam([questionId], targetExamId);
          modal.close();
          alert('Soal berhasil disalin ke ujian!');
        } catch (error) {
          alert('Gagal menyalin soal: ' + error.message);
        }
      });
      
    } catch (error) {
      alert('Gagal memuat daftar ujian: ' + error.message);
    }
  },
};
