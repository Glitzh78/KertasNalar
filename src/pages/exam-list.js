// Exam List Page
import { ExamService } from '../services/tauri-api.js';

export const ExamListPage = {
  currentPage: 1,
  filters: {
    search: '',
    exam_type: '',
    status: '',
  },
  
  async render(container) {
    container.innerHTML = this.getLoadingTemplate();
    
    try {
      const result = await ExamService.getAll({
        page: this.currentPage,
        limit: 10,
        ...this.filters,
      });
      
      const exams = result?.exams || [];
      const total = result?.total || 0;
      const totalPages = Math.ceil(total / 10);
      
      container.innerHTML = this.getTemplate(exams, total, totalPages);
      this.setupEventListeners(container);
      
    } catch (error) {
      console.error('Exam list error:', error);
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
  
  getTemplate(exams, total, totalPages) {
    const examTypes = ['TKA', 'ANBK', 'UAS', 'UTS', 'UH', 'PAS', 'PTS', 'CUSTOM'];
    
    return `
      <div class="space-y-4">
        <div class="flex flex-wrap justify-between items-center gap-4">
          <h1 class="text-2xl font-bold">Daftar Ujian</h1>
          <a href="#/exam/new" class="btn btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Buat Ujian
          </a>
        </div>
        
        <!-- Filters -->
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <div class="flex flex-wrap gap-4">
              <div class="form-control flex-1 min-w-[200px]">
                <input type="text" 
                       placeholder="Cari ujian..." 
                       class="input input-bordered" 
                       id="search-input"
                       value="${this.filters.search}" />
              </div>
              <select class="select select-bordered" id="exam-type-filter">
                <option value="">Semua Jenis</option>
                ${examTypes.map(type => `
                  <option value="${type}" ${this.filters.exam_type === type ? 'selected' : ''}>${type}</option>
                `).join('')}
              </select>
              <select class="select select-bordered" id="status-filter">
                <option value="">Semua Status</option>
                <option value="draft" ${this.filters.status === 'draft' ? 'selected' : ''}>Draft</option>
                <option value="published" ${this.filters.status === 'published' ? 'selected' : ''}>Published</option>
              </select>
              <button class="btn btn-primary" id="apply-filters">Filter</button>
              <button class="btn btn-ghost" id="clear-filters">Clear</button>
            </div>
          </div>
        </div>
        
        <!-- Exam Table -->
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            ${exams.length > 0 ? `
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
                    ${exams.map(exam => `
                      <tr>
                        <td class="font-medium">${exam.title}</td>
                        <td><span class="badge badge-ghost">${exam.exam_type}</span></td>
                        <td>${exam.time_limit || 0} menit</td>
                        <td>
                          <span class="badge ${exam.status === 'published' ? 'badge-success' : 'badge-warning'}">
                            ${exam.status}
                          </span>
                        </td>
                        <td>${new Date(exam.created_at).toLocaleDateString('id-ID')}</td>
                        <td>
                          <div class="dropdown dropdown-end">
                            <button tabindex="0" class="btn btn-sm btn-ghost">Aksi</button>
                            <ul tabindex="0" class="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-32">
                              <li><a href="#/exam/${exam.id}">Edit</a></li>
                              <li><a href="#/preview/${exam.id}">Preview</a></li>
                              <li><a class="text-error delete-exam" data-id="${exam.id}">Hapus</a></li>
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
                  ${Array.from({ length: totalPages }, (_, i) => i + 1).map(page => `
                    <button class="join-item btn ${page === this.currentPage ? 'btn-active' : ''}" 
                            data-page="${page}">
                      ${page}
                    </button>
                  `).join('')}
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
                <span>Tidak ada ujian ditemukan.</span>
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
        exam_type: container.querySelector('#exam-type-filter')?.value || '',
        status: container.querySelector('#status-filter')?.value || '',
      };
      this.currentPage = 1;
      this.render(container);
    });
    
    container.querySelector('#clear-filters')?.addEventListener('click', () => {
      this.filters = { search: '', exam_type: '', status: '' };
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
    
    // Delete exam
    container.querySelectorAll('.delete-exam').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = e.target.dataset.id;
        if (confirm('Apakah Anda yakin ingin menghapus ujian ini?')) {
          try {
            await ExamService.delete(parseInt(id));
            this.render(container);
          } catch (error) {
            alert('Gagal menghapus ujian: ' + error.message);
          }
        }
      });
    });
  },
};
