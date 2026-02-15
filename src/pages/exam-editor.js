// Exam Editor Page
import { ExamService, QuestionService } from '../services/tauri-api.js';
import AIService from '../services/ai-service.js';

export const ExamEditorPage = {
  examId: null,
  exam: null,
  questions: [],
  
  async render(container, examId = null) {
    this.examId = examId ? parseInt(examId) : null;
    
    container.innerHTML = this.getLoadingTemplate();
    
    try {
      if (this.examId) {
        // Load existing exam
        this.exam = await ExamService.getById(this.examId);
        this.questions = this.exam?.questions || [];
      } else {
        // New exam
        this.exam = {
          title: '',
          exam_type: 'UTS',
          description: '',
          time_limit: 60,
          status: 'draft',
          grades: [],
        };
        this.questions = [];
      }
      
      container.innerHTML = this.getTemplate();
      this.setupEventListeners(container);
      
    } catch (error) {
      console.error('Exam editor error:', error);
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
  
  getTemplate() {
    const examTypes = ['TKA', 'ANBK', 'UAS', 'UTS', 'UH', 'PAS', 'PTS', 'CUSTOM'];
    const grades = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    const questionTypes = [
      { value: 'multiple_choice', label: 'Pilihan Ganda' },
      { value: 'essay', label: 'Essay' },
      { value: 'fill_blank', label: 'Isian Singkat' },
      { value: 'true_false', label: 'Benar/Salah' },
    ];
    
    return `
      <div class="space-y-4">
        <div class="flex flex-wrap justify-between items-center gap-4">
          <h1 class="text-2xl font-bold">${this.examId ? 'Edit Ujian' : 'Buat Ujian Baru'}</h1>
          <div class="flex gap-2">
            <button class="btn btn-warning" id="ai-generate-exam">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              Buat dengan AI
            </button>
            <button class="btn btn-success" id="save-exam">
              ${this.examId ? 'Simpan' : 'Buat'}
            </button>
            <button class="btn btn-primary" id="publish-exam" ${this.examId ? '' : 'disabled'}>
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
                <label class="label"><span class="label-text">Judul Ujian</span></label>
                <input type="text" class="input input-bordered" id="exam-title" 
                       value="${this.exam?.title || ''}" placeholder="Masukkan judul ujian" />
              </div>
              <div class="form-control">
                <label class="label"><span class="label-text">Jenis Ujian</span></label>
                <select class="select select-bordered" id="exam-type">
                  ${examTypes.map(type => `
                    <option value="${type}" ${this.exam?.exam_type === type ? 'selected' : ''}>${type}</option>
                  `).join('')}
                </select>
              </div>
              <div class="form-control">
                <label class="label"><span class="label-text">Waktu (menit)</span></label>
                <input type="number" class="input input-bordered" id="exam-time" 
                       value="${this.exam?.time_limit || 60}" min="0" />
              </div>
              <div class="form-control">
                <label class="label"><span class="label-text">Tingkat Kelas</span></label>
                <div class="flex flex-wrap gap-2">
                  ${grades.map(grade => `
                    <label class="cursor-pointer label gap-1">
                      <input type="checkbox" class="checkbox checkbox-sm grade-checkbox" 
                             value="${grade}" 
                             ${this.exam?.grades?.includes(grade) ? 'checked' : ''} />
                      <span class="label-text">K${grade}</span>
                    </label>
                  `).join('')}
                </div>
              </div>
              <div class="form-control md:col-span-2">
                <label class="label"><span class="label-text">Deskripsi</span></label>
                <textarea class="textarea textarea-bordered" id="exam-description" 
                          placeholder="Deskripsi ujian (opsional)">${this.exam?.description || ''}</textarea>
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
                <ul tabindex="0" class="dropdown-content z-[1] menu p-2 shadow bg-base-100 rounded-box w-48">
                  ${questionTypes.map(type => `
                    <li><a class="add-question" data-type="${type.value}">${type.label}</a></li>
                  `).join('')}
                </ul>
              </div>
            </div>
            
            ${this.questions.length > 0 ? `
              <div class="space-y-4 mt-4" id="questions-list">
                ${this.questions.map((q, index) => this.renderQuestionItem(q, index)).join('')}
              </div>
            ` : `
              <div class="alert alert-info mt-4">
                <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>Belum ada soal. Klik "Tambah soal" untuk memulai.</span>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  },
  
  renderQuestionItem(question, index) {
    const questionTypes = {
      multiple_choice: 'Pilihan Ganda',
      essay: 'Essay',
      fill_blank: 'Isian Singkat',
      true_false: 'Benar/Salah',
    };
    
    return `
      <div class="border rounded-lg p-4 question-item" data-id="${question.id}" data-index="${index}">
        <div class="flex justify-between items-start">
          <div class="flex items-center gap-2">
            <span class="font-bold text-lg">${index + 1}.</span>
            <span class="badge badge-ghost">${questionTypes[question.question_type] || question.question_type}</span>
            <span class="badge badge-outline">${question.points} poin</span>
          </div>
          <div class="flex gap-1">
            <button class="btn btn-sm btn-ghost edit-question" data-index="${index}">Edit</button>
            <button class="btn btn-sm btn-ghost text-error delete-question" data-index="${index}">Hapus</button>
          </div>
        </div>
        <div class="mt-2">
          <p>${question.content}</p>
        </div>
        ${question.options?.length > 0 ? `
          <div class="mt-2 space-y-1">
            ${question.options.map((opt, i) => `
              <div class="flex items-center gap-2 ${opt.is_correct ? 'text-success' : ''}">
                <span class="font-medium">${opt.option_label}.</span>
                <span>${opt.content}</span>
                ${opt.is_correct ? '✓' : ''}
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  },
  
  setupEventListeners(container) {
    // Save exam
    container.querySelector('#save-exam')?.addEventListener('click', async () => {
      await this.saveExam(container);
    });
    
    // Generate with AI
    container.querySelector('#ai-generate-exam')?.addEventListener('click', async () => {
      await this.showAIGenerateModal(container);
    });
    
    // Publish exam
    container.querySelector('#publish-exam')?.addEventListener('click', async () => {
      if (confirm('Apakah Anda yakin ingin mempublish ujian ini? Ujian yang sudah dipublish tidak dapat diedit.')) {
        await this.publishExam(container);
      }
    });
    
    // Add question
    container.querySelectorAll('.add-question').forEach(btn => {
      btn.addEventListener('click', () => {
        this.addQuestion(btn.dataset.type, container);
      });
    });
    
    // Delete question
    container.querySelectorAll('.delete-question').forEach(btn => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.dataset.index);
        this.deleteQuestion(index, container);
      });
    });
  },
  
  async saveExam(container) {
    const title = container.querySelector('#exam-title')?.value;
    const exam_type = container.querySelector('#exam-type')?.value;
    const time_limit = parseInt(container.querySelector('#exam-time')?.value || 60);
    const description = container.querySelector('#exam-description')?.value;
    const grades = Array.from(container.querySelectorAll('.grade-checkbox:checked')).map(cb => parseInt(cb.value));
    
    if (!title) {
      alert('Judul ujian harus diisi');
      return;
    }
    
    try {
      const examData = {
        title,
        exam_type,
        time_limit,
        description,
        grades,
      };
      
      if (this.examId) {
        await ExamService.update(this.examId, examData);
      } else {
        const result = await ExamService.create(examData);
        this.examId = result.id;
        window.location.hash = `#/exam/${this.examId}`;
      }
      
      alert('Ujian berhasil disimpan!');
      
    } catch (error) {
      console.error('Save exam error:', error);
      alert('Gagal menyimpan ujian: ' + error.message);
    }
  },
  
  async publishExam(container) {
    try {
      await ExamService.update(this.examId, { status: 'published' });
      this.exam.status = 'published';
      container.querySelector('#publish-exam')?.setAttribute('disabled', 'true');
      alert('Ujian berhasil dipublish!');
    } catch (error) {
      console.error('Publish error:', error);
      alert('Gagal mempublish ujian: ' + error.message);
    }
  },
  
  addQuestion(type, container) {
    const newQuestion = {
      question_type: type,
      content: '',
      points: 1,
      order_num: this.questions.length + 1,
      options: type === 'multiple_choice' || type === 'true_false' 
        ? [
            { option_label: 'A', content: '', is_correct: false },
            { option_label: 'B', content: '', is_correct: false },
            { option_label: 'C', content: '', is_correct: false },
            { option_label: 'D', content: '', is_correct: false },
          ] 
        : [],
    };
    
    this.questions.push(newQuestion);
    this.refreshQuestions(container);
  },
  
  deleteQuestion(index, container) {
    if (confirm('Hapus soal ini?')) {
      this.questions.splice(index, 1);
      this.refreshQuestions(container);
    }
  },
  
  refreshQuestions(container) {
    const questionsSection = container.querySelector('.card-body > .space-y-4, .card-body > div.space-y-4');
    if (questionsSection) {
      questionsSection.innerHTML = this.questions.length > 0 
        ? this.questions.map((q, i) => this.renderQuestionItem(q, i)).join('')
        : `<div class="alert alert-info mt-4">
            <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>Belum ada soal. Klik "Tambah soal" untuk memulai.</span>
          </div>`;
      
      this.setupEventListeners(container);
    }
  },

  async showAIGenerateModal(container) {
    const examTypes = ['TKA', 'ANBK', 'UAS', 'UTS', 'UH', 'PAS', 'PTS', 'CUSTOM'];
    const questionTypes = [
      { value: 'multiple_choice', label: 'Pilihan Ganda' },
      { value: 'essay', label: 'Essay' },
      { value: 'fill_blank', label: 'Isian Singkat' },
      { value: 'true_false', label: 'Benar/Salah' },
    ];
    const difficulties = [
      { value: 'easy', label: 'Mudah' },
      { value: 'medium', label: 'Sedang' },
      { value: 'hard', label: 'Sulit' },
    ];

    const modal = document.createElement('dialog');
    modal.className = 'modal modal-open';
    modal.innerHTML = `
      <div class="modal-box max-w-2xl">
        <h3 class="font-bold text-lg flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-warning" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          Buat Ujian dengan AI
        </h3>
        <p class="text-sm text-gray-500 mt-1">Isi detail untuk menghasilkan ujian secara otomatis</p>
        
        <div class="py-4 space-y-4">
          <div class="form-control">
            <label class="label"><span class="label-text font-medium">Topik/Materi Ujian</span></label>
            <input type="text" class="input input-bordered" id="ai-topic" 
                   placeholder="Contoh: Matematika - Aljabar, Fisika - Kinematika" />
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div class="form-control">
              <label class="label"><span class="label-text font-medium">Jenis Ujian</span></label>
              <select class="select select-bordered" id="ai-exam-type">
                ${examTypes.map(type => `<option value="${type}">${type}</option>`).join('')}
              </select>
            </div>
            
            <div class="form-control">
              <label class="label"><span class="label-text font-medium">Tingkat Kesulitan</span></label>
              <select class="select select-bordered" id="ai-difficulty">
                ${difficulties.map(diff => `<option value="${diff.value}">${diff.label}</option>`).join('')}
              </select>
            </div>
          </div>
          
          <div class="grid grid-cols-2 gap-4">
            <div class="form-control">
              <label class="label"><span class="label-text font-medium">Jumlah Soal</span></label>
              <input type="number" class="input input-bordered" id="ai-question-count" 
                     value="10" min="1" max="50" />
            </div>
            
            <div class="form-control">
              <label class="label"><span class="label-text font-medium">Jenis Soal</span></label>
              <select class="select select-bordered" id="ai-question-type">
                ${questionTypes.map(type => `<option value="${type.value}">${type.label}</option>`).join('')}
              </select>
            </div>
          </div>
          
          <div class="alert alert-info mt-4">
            <svg xmlns="http://www.w3.org/2000/svg" class="stroke-current shrink-0 h-5 w-5" fill="none" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span class="text-sm">Generator soal berbasis template siap digunakan.</span>
          </div>
        </div>
        
        <div class="modal-action">
          <button class="btn" id="cancel-ai">Batal</button>
          <button class="btn btn-warning" id="confirm-ai-generate">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Generate
          </button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button>close</button>
      </form>
    `;
    
    document.body.appendChild(modal);
    
    modal.querySelector('#cancel-ai')?.addEventListener('click', () => modal.close());
    modal.querySelector('#confirm-ai-generate')?.addEventListener('click', async () => {
      const topic = modal.querySelector('#ai-topic')?.value;
      const examType = modal.querySelector('#ai-exam-type')?.value;
      const difficulty = modal.querySelector('#ai-difficulty')?.value;
      const questionCount = parseInt(modal.querySelector('#ai-question-count')?.value || 10);
      const questionType = modal.querySelector('#ai-question-type')?.value;
      
      if (!topic) {
        alert('Topik harus diisi');
        return;
      }
      
      // Show loading
      modal.close();
      await this.generateWithAI(container, { topic, examType, difficulty, questionCount, questionType });
    });
  },

  async generateWithAI(container, params) {
    const loadingModal = document.createElement('dialog');
    loadingModal.className = 'modal modal-open';
    loadingModal.innerHTML = `
      <div class="modal-box text-center py-8">
        <span class="loading loading-spinner loading-lg text-warning"></span>
        <h3 class="font-bold text-lg mt-4">Membuat Ujian dengan AI...</h3>
        <p class="text-sm text-gray-500 mt-2">Ini mungkin memakan waktu beberapa saat</p>
      </div>
      <form method="dialog" class="modal-backdrop">
        <button></button>
      </form>
    `;
    document.body.appendChild(loadingModal);
    
    try {
      const result = await AIService.generateExam(params);
      
      loadingModal.close();
      
      if (result && result.questions && result.questions.length > 0) {
        // Fill in exam info
        this.exam = {
          title: result.title || params.topic,
          exam_type: params.examType,
          description: result.description || `Ujian ${params.topic} - ${params.difficulty}`,
          time_limit: params.questionCount * 2,
          status: 'draft',
          grades: [],
        };
        
        // Convert AI questions to app format
        this.questions = result.questions.map((q, index) => ({
          question_type: q.question_type || params.questionType,
          content: q.content,
          points: q.points || 1,
          order_num: index + 1,
          explanation: q.explanation || '',
          options: q.options || [],
        }));
        
        // Refresh the view
        container.innerHTML = this.getTemplate();
        this.setupEventListeners(container);
        
        alert(`Berhasil membuat ujian dengan ${this.questions.length} soal!`);
      } else {
        alert('Tidak ada soal yang dihasilkan. Coba topik yang berbeda.');
      }
      
    } catch (error) {
      loadingModal.close();
      console.error('AI generation error:', error);
      alert('Gagal membuat ujian dengan AI: ' + error.message);
    }
  },
};
