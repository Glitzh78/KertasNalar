// Settings Page
import { CategoryService } from '../services/tauri-api.js';

export const SettingsPage = {
  async render(container) {
    container.innerHTML = this.getLoadingTemplate();
    
    try {
      const categoriesResult = await CategoryService.getAll();
      const categories = categoriesResult?.categories || [];
      
      container.innerHTML = this.getTemplate(categories);
      this.setupEventListeners(container);
      
    } catch (error) {
      console.error('Settings error:', error);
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
  
  getTemplate(categories) {
    return `
      <div class="space-y-6">
        <h1 class="text-2xl font-bold">Pengaturan</h1>
        
        <!-- Categories Management -->
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <div class="flex justify-between items-center">
              <h2 class="card-title">Kategori soal</h2>
              <button class="btn btn-primary btn-sm" id="add-category">
                + Tambah Kategori
              </button>
            </div>
            
            ${categories.length > 0 ? `
              <div class="overflow-x-auto mt-4">
                <table class="table table-zebra">
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>Deskripsi</th>
                      <th>Parent</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${categories.map(cat => `
                      <tr>
                        <td class="font-medium">${cat.name}</td>
                        <td>${cat.description || '-'}</td>
                        <td>${cat.parent_name || '-'}</td>
                        <td>
                          <button class="btn btn-sm btn-ghost text-error delete-category" data-id="${cat.id}">
                            Hapus
                          </button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : `
              <div class="alert alert-info mt-4">
                <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Belum ada kategori. Tambahkan kategori untuk mengorganisir soal.</span>
              </div>
            `}
          </div>
        </div>
        
        <!-- App Info -->
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <h2 class="card-title">Tentang Aplikasi</h2>
            <div class="space-y-2">
              <p><strong>Nama:</strong> Aplikasi Pembuat soal Latihan</p>
              <p><strong>Versi:</strong> 1.0.0</p>
              <p><strong>Tech Stack:</strong> Tauri + Vanilla JS + TailwindCSS + SQLite</p>
              <p class="text-sm text-base-content/70">
                Aplikasi desktop untuk membantu guru dan pendidik membuat soal latihan dan ujian.
              </p>
            </div>
          </div>
        </div>
      </div>
    `;
  },
  
  setupEventListeners(container) {
    // Add category
    container.querySelector('#add-category')?.addEventListener('click', () => {
      this.showAddCategoryModal(container);
    });
    
    // Delete category
    container.querySelectorAll('.delete-category').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const id = parseInt(btn.dataset.id);
        if (confirm('Hapus kategori ini?')) {
          try {
            // await CategoryService.delete(id); // Implement if needed
            this.render(container);
          } catch (error) {
            alert('Gagal menghapus kategori: ' + error.message);
          }
        }
      });
    });
  },
  
  showAddCategoryModal(container) {
    const modal = document.createElement('dialog');
    modal.className = 'modal modal-open';
    modal.innerHTML = `
      <div class="modal-box">
        <h3 class="font-bold text-lg">Tambah Kategori</h3>
        <div class="py-4 space-y-4">
          <div class="form-control">
            <label class="label"><span class="label-text">Nama Kategori</span></label>
            <input type="text" class="input input-bordered" id="category-name" placeholder="Masukkan nama kategori" />
          </div>
          <div class="form-control">
            <label class="label"><span class="label-text">Deskripsi</span></label>
            <textarea class="textarea textarea-bordered" id="category-description" placeholder="Deskripsi (opsional)"></textarea>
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
      const categoryData = {
        name: modal.querySelector('#category-name')?.value,
        description: modal.querySelector('#category-description')?.value,
      };
      
      if (!categoryData.name) {
        alert('Nama kategori harus diisi');
        return;
      }
      
      try {
        await CategoryService.create(categoryData);
        modal.close();
        this.render(container);
      } catch (error) {
        alert('Gagal menambahkan kategori: ' + error.message);
      }
    });
  },
};
