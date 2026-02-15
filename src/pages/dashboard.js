// Dashboard Page
import { ExamService, QuestionService, CategoryService } from '../services/tauri-api.js';

export const DashboardPage = {
  async render(container) {
    // Show loading state
    container.innerHTML = this.getLoadingTemplate();
    
    try {
      // Fetch data
      const [examsResult, categoriesResult] = await Promise.all([
        ExamService.getAll({ limit: 5 }),
        CategoryService.getAll(),
      ]);
      
      const exams = examsResult?.exams || [];
      const categories = categoriesResult?.categories || [];
      
      // Calculate stats
      const stats = {
        totalExams: examsResult?.total || 0,
        totalQuestions: 0,
        totalCategories: categories.length,
        draftExams: exams.filter(e => e.status === 'draft').length,
        publishedExams: exams.filter(e => e.status === 'published').length,
      };
      
      // Render dashboard
      container.innerHTML = this.getTemplate(stats, exams);
      
      // Setup event listeners
      this.setupEventListeners();
      
    } catch (error) {
      console.error('Dashboard error:', error);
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
  
  getTemplate(stats, recentExams) {
    return `
      <div class="space-y-6">
        <h1 class="text-2xl font-bold">Dashboard</h1>
        
        <!-- Stats Cards -->
        <div class="stats stats-vertical lg:stats-horizontal shadow w-full">
          <div class="stat">
            <div class="stat-figure text-primary">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="inline-block w-8 h-8 stroke-current">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
            </div>
            <div class="stat-title">Total Ujian</div>
            <div class="stat-value text-primary">${stats.totalExams}</div>
          </div>
          
          <div class="stat">
            <div class="stat-figure text-secondary">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="inline-block w-8 h-8 stroke-current">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <div class="stat-title">Draft</div>
            <div class="stat-value text-secondary">${stats.draftExams}</div>
          </div>
          
          <div class="stat">
            <div class="stat-figure text-accent">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" class="inline-block w-8 h-8 stroke-current">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <div class="stat-title">Published</div>
            <div class="stat-value text-accent">${stats.publishedExams}</div>
          </div>
          
          <div class="stat">
            <div class="stat-title">Kategori</div>
            <div class="stat-value">${stats.totalCategories}</div>
          </div>
        </div>
        
        <!-- Quick Actions -->
        <div class="flex flex-wrap gap-2">
          <a href="#/exam/new" class="btn btn-primary">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Buat Ujian Baru
          </a>
          <a href="#/exams" class="btn btn-outline">Lihat Semua Ujian</a>
          <a href="#/bank" class="btn btn-outline">Bank soal</a>
        </div>
        
        <!-- Recent Exams -->
        <div class="card bg-base-100 shadow">
          <div class="card-body">
            <h2 class="card-title">Ujian Terbaru</h2>
            ${recentExams.length > 0 ? `
              <div class="overflow-x-auto">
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
                    ${recentExams.map(exam => `
                      <tr>
                        <td>${exam.title}</td>
                        <td><span class="badge badge-ghost">${exam.exam_type}</span></td>
                        <td><span class="badge ${exam.status === 'published' ? 'badge-success' : 'badge-warning'}">${exam.status}</span></td>
                        <td>${new Date(exam.created_at).toLocaleDateString('id-ID')}</td>
                        <td>
                          <a href="#/exam/${exam.id}" class="btn btn-sm btn-ghost">Edit</a>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            ` : `
              <div class="alert alert-info">
                <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Belum ada ujian. Buat ujian pertama Anda!</span>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  },
  
  setupEventListeners() {
    // Add any event listeners here
  },
};
