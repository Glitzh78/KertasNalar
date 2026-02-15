// Database Module - SQLite initialization and migrations using sql.js
import initSqlJs from 'sql.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { tmpdir } from 'os';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Check if running on Vercel
const isVercel = process.env.VERCEL === '1';

// Database path - use /tmp on Vercel, local data folder otherwise
const dataDir = isVercel ? tmpdir() : join(__dirname, '..', 'data');
const dbPath = join(dataDir, 'kertasnalar.db');

// Ensure data directory exists (only for local development)
if (!isVercel && !existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

console.log('Database path:', dbPath);
console.log('Running on Vercel:', isVercel);

let db = null;

// Initialize sql.js and load/create database
async function initDatabase() {
  const SQL = await initSqlJs();
  
  // Try to load existing database
  if (existsSync(dbPath)) {
    const buffer = readFileSync(dbPath);
    db = new SQL.Database(buffer);
    console.log('Loaded existing database');
  } else {
    db = new SQL.Database();
    console.log('Created new database');
  }
  
  // Run migrations
  runMigrations();
  
  // Seed template data if database is new
  const examCount = queryOne("SELECT COUNT(*) as count FROM exams");
  if (examCount.count === 0) {
    seedTemplateData();
  }
  
  return db;
}

// Save database to file
function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    writeFileSync(dbPath, buffer);
  }
}

// Run migrations
function runMigrations() {
  console.log('Running database migrations...');

  // Create exams table
  db.run(`
    CREATE TABLE IF NOT EXISTS exams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      exam_type TEXT NOT NULL DEFAULT 'UTS',
      description TEXT,
      time_limit INTEGER DEFAULT 0,
      status TEXT DEFAULT 'draft',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create exam_classes table
  db.run(`
    CREATE TABLE IF NOT EXISTS exam_classes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_id INTEGER NOT NULL,
      grade INTEGER NOT NULL CHECK(grade >= 1 AND grade <= 12),
      FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE
    )
  `);

  // Create categories table
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      parent_id INTEGER,
      FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
    )
  `);

  // Create questions table
  db.run(`
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      exam_id INTEGER,
      category_id INTEGER,
      content TEXT NOT NULL,
      question_type TEXT NOT NULL DEFAULT 'multiple_choice',
      points INTEGER DEFAULT 1,
      order_num INTEGER DEFAULT 0,
      explanation TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    )
  `);

  // Create question_options table
  db.run(`
    CREATE TABLE IF NOT EXISTS question_options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL,
      option_label TEXT NOT NULL,
      content TEXT NOT NULL,
      is_correct INTEGER DEFAULT 0,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    )
  `);

  // Create question_answers table
  db.run(`
    CREATE TABLE IF NOT EXISTS question_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL,
      answer_text TEXT,
      correct_answer TEXT NOT NULL,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    )
  `);

  // Create indexes
  db.run(`CREATE INDEX IF NOT EXISTS idx_questions_exam_id ON questions(exam_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_questions_category_id ON questions(category_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_question_options_question_id ON question_options(question_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_exam_classes_exam_id ON exam_classes(exam_id)`);

  saveDatabase();
  console.log('Migrations completed');
}

// Seed template data
function seedTemplateData() {
  console.log('Seeding template data...');

  // Insert categories
  const categories = [
    { name: 'Matematika', description: 'Soal-soal matematika' },
    { name: 'Bahasa Indonesia', description: 'Soal-soal bahasa Indonesia' },
    { name: 'Bahasa Inggris', description: 'Soal-soal bahasa Inggris' },
    { name: 'IPA', description: 'Ilmu Pengetahuan Alam' },
    { name: 'IPS', description: 'Ilmu Pengetahuan Sosial' },
    { name: 'PKn', description: 'Pendidikan Kewarganegaraan' },
  ];

  for (const cat of categories) {
    db.run(`INSERT INTO categories (name, description) VALUES (?, ?)`, [cat.name, cat.description]);
  }

  // Template exams
  const templateExams = [
    {
      title: 'Latihan Soal TKA Matematika',
      exam_type: 'TKA',
      description: 'Tes Kemampuan Akademik - Matematika dasar untuk persiapan masuk perguruan tinggi',
      time_limit: 60,
      status: 'published',
      grades: [10, 11, 12],
      category_id: 1,
      questions: [
        {
          content: 'Hasil dari 15 + 8 × 4 - 20 ÷ 5 adalah...',
          options: [
            { label: 'A', content: '43', is_correct: false },
            { label: 'B', content: '47', is_correct: true },
            { label: 'C', content: '51', is_correct: false },
            { label: 'D', content: '55', is_correct: false },
            { label: 'E', content: '59', is_correct: false },
          ],
          explanation: 'Menggunakan urutan operasi: 8 × 4 = 32, 20 ÷ 5 = 4, maka 15 + 32 - 4 = 47'
        },
        {
          content: 'Jika f(x) = 2x² - 3x + 1, maka f(2) = ...',
          options: [
            { label: 'A', content: '1', is_correct: false },
            { label: 'B', content: '3', is_correct: true },
            { label: 'C', content: '5', is_correct: false },
            { label: 'D', content: '7', is_correct: false },
            { label: 'E', content: '9', is_correct: false },
          ],
          explanation: 'f(2) = 2(2)² - 3(2) + 1 = 2(4) - 6 + 1 = 8 - 6 + 1 = 3'
        },
        {
          content: 'Nilai x yang memenuhi persamaan 2x - 5 = 3x + 1 adalah...',
          options: [
            { label: 'A', content: '-6', is_correct: true },
            { label: 'B', content: '-4', is_correct: false },
            { label: 'C', content: '-2', is_correct: false },
            { label: 'D', content: '4', is_correct: false },
            { label: 'E', content: '6', is_correct: false },
          ],
          explanation: '2x - 5 = 3x + 1 → -5 - 1 = 3x - 2x → -6 = x'
        },
      ]
    },
    {
      title: 'Ujian Akhir Semester Bahasa Indonesia',
      exam_type: 'UAS',
      description: 'Ujian Akhir Semester Genap - Bahasa Indonesia kelas X',
      time_limit: 90,
      status: 'published',
      grades: [10],
      category_id: 2,
      questions: [
        {
          content: 'Kalimat yang merupakan kalimat efektif adalah...',
          options: [
            { label: 'A', content: 'Para hadirin sekalian yang terhormat', is_correct: false },
            { label: 'B', content: 'Hadirin yang terhormat', is_correct: true },
            { label: 'C', content: 'Para hadirin yang terhormat sekalian', is_correct: false },
            { label: 'D', content: 'Sekalian hadirin yang terhormat', is_correct: false },
            { label: 'E', content: 'Yang terhormat para hadirin sekalian', is_correct: false },
          ],
          explanation: 'Kalimat efektif tidak menggunakan kata-kata yang berlebihan (pleonasme). "Para" dan "sekalian" memiliki makna yang sama.'
        },
        {
          content: 'Unsur intrinsik cerpen yang berupa pesan yang ingin disampaikan penulis disebut...',
          options: [
            { label: 'A', content: 'Tema', is_correct: false },
            { label: 'B', content: 'Amanat', is_correct: true },
            { label: 'C', content: 'Alur', is_correct: false },
            { label: 'D', content: 'Sudut pandang', is_correct: false },
            { label: 'E', content: 'Latar', is_correct: false },
          ],
          explanation: 'Amanat adalah pesan moral atau nasihat yang ingin disampaikan penulis kepada pembaca melalui karyanya.'
        },
      ]
    },
    {
      title: 'Ujian Tengah Semester Bahasa Inggris',
      exam_type: 'UTS',
      description: 'Mid-term English test for Grade XI students',
      time_limit: 60,
      status: 'published',
      grades: [11],
      category_id: 3,
      questions: [
        {
          content: 'She ___ to the market yesterday.',
          options: [
            { label: 'A', content: 'go', is_correct: false },
            { label: 'B', content: 'goes', is_correct: false },
            { label: 'C', content: 'went', is_correct: true },
            { label: 'D', content: 'going', is_correct: false },
            { label: 'E', content: 'gone', is_correct: false },
          ],
          explanation: 'The sentence uses past tense (yesterday), so the correct form is "went" which is the past form of "go".'
        },
        {
          content: 'If I had more time, I ___ the book.',
          options: [
            { label: 'A', content: 'will read', is_correct: false },
            { label: 'B', content: 'would read', is_correct: true },
            { label: 'C', content: 'read', is_correct: false },
            { label: 'D', content: 'would have read', is_correct: false },
            { label: 'E', content: 'had read', is_correct: false },
          ],
          explanation: 'This is a second conditional sentence (unreal present). The structure is: If + past simple, would + base verb.'
        },
      ]
    },
    {
      title: 'Latihan Soal IPA - Fisika Dasar',
      exam_type: 'Latihan',
      description: 'Latihan soal Fisika dasar untuk kelas IX',
      time_limit: 45,
      status: 'published',
      grades: [9],
      category_id: 4,
      questions: [
        {
          content: 'Sebuah mobil bergerak dengan kecepatan 72 km/jam. Jika mobil tersebut bergerak selama 2,5 jam, jarak yang ditempuh adalah...',
          options: [
            { label: 'A', content: '150 km', is_correct: false },
            { label: 'B', content: '160 km', is_correct: false },
            { label: 'C', content: '170 km', is_correct: false },
            { label: 'D', content: '180 km', is_correct: true },
            { label: 'E', content: '190 km', is_correct: false },
          ],
          explanation: 'Jarak = Kecepatan × Waktu = 72 km/jam × 2,5 jam = 180 km'
        },
        {
          content: 'Energi kinetik sebuah benda bermassa 2 kg yang bergerak dengan kecepatan 4 m/s adalah...',
          options: [
            { label: 'A', content: '8 J', is_correct: false },
            { label: 'B', content: '12 J', is_correct: false },
            { label: 'C', content: '16 J', is_correct: true },
            { label: 'D', content: '20 J', is_correct: false },
            { label: 'E', content: '24 J', is_correct: false },
          ],
          explanation: 'Ek = ½mv² = ½ × 2 × 4² = ½ × 2 × 16 = 16 Joule'
        },
      ]
    },
    {
      title: 'Ujian Sejarah Indonesia',
      exam_type: 'UAS',
      description: 'Ujian Akhir Semester - Sejarah Indonesia untuk kelas XI',
      time_limit: 90,
      status: 'published',
      grades: [11],
      category_id: 5,
      questions: [
        {
          content: 'Peristiwa Rengasdengklok terjadi pada tanggal...',
          options: [
            { label: 'A', content: '15 Agustus 1945', is_correct: false },
            { label: 'B', content: '16 Agustus 1945', is_correct: true },
            { label: 'C', content: '17 Agustus 1945', is_correct: false },
            { label: 'D', content: '18 Agustus 1945', is_correct: false },
            { label: 'E', content: '19 Agustus 1945', is_correct: false },
          ],
          explanation: 'Peristiwa Rengasdengklok terjadi pada 16 Agustus 1945, ketika para pemuda menculik Soekarno dan Hatta untuk mendesak mereka memproklamasikan kemerdekaan.'
        },
        {
          content: 'Organisasi Budi Utomo didirikan pada tanggal...',
          options: [
            { label: 'A', content: '20 Mei 1908', is_correct: true },
            { label: 'B', content: '20 Mei 1909', is_correct: false },
            { label: 'C', content: '20 Mei 1910', is_correct: false },
            { label: 'D', content: '20 Mei 1911', is_correct: false },
            { label: 'E', content: '20 Mei 1912', is_correct: false },
          ],
          explanation: 'Budi Utomo didirikan pada 20 Mei 1908 oleh Dr. Sutomo dan para mahasiswa STOVIA. Tanggal ini kemudian diperingati sebagai Hari Kebangkitan Nasional.'
        },
      ]
    },
    {
      title: 'Ujian Pendidikan Kewarganegaraan',
      exam_type: 'UTS',
      description: 'Ujian Tengah Semester PKn kelas X',
      time_limit: 60,
      status: 'published',
      grades: [10],
      category_id: 6,
      questions: [
        {
          content: 'UUD 1945 disahkan pada tanggal...',
          options: [
            { label: 'A', content: '17 Agustus 1945', is_correct: false },
            { label: 'B', content: '18 Agustus 1945', is_correct: true },
            { label: 'C', content: '19 Agustus 1945', is_correct: false },
            { label: 'D', content: '20 Agustus 1945', is_correct: false },
            { label: 'E', content: '21 Agustus 1945', is_correct: false },
          ],
          explanation: 'UUD 1945 disahkan oleh PPKI pada tanggal 18 Agustus 1945, sehari setelah proklamasi kemerdekaan.'
        },
        {
          content: 'Sila pertama Pancasila berbunyi...',
          options: [
            { label: 'A', content: 'Kemanusiaan yang adil dan beradab', is_correct: false },
            { label: 'B', content: 'Ketuhanan Yang Maha Esa', is_correct: true },
            { label: 'C', content: 'Persatuan Indonesia', is_correct: false },
            { label: 'D', content: 'Kerakyatan yang dipimpin oleh hikmat kebijaksanaan', is_correct: false },
            { label: 'E', content: 'Keadilan sosial bagi seluruh rakyat Indonesia', is_correct: false },
          ],
          explanation: 'Sila pertama Pancasila adalah "Ketuhanan Yang Maha Esa" yang menegaskan keyakinan bangsa Indonesia terhadap Tuhan Yang Maha Esa.'
        },
      ]
    },
  ];

  // Insert template exams with questions
  for (const exam of templateExams) {
    // Insert exam
    db.run(`
      INSERT INTO exams (title, exam_type, description, time_limit, status) 
      VALUES (?, ?, ?, ?, ?)
    `, [exam.title, exam.exam_type, exam.description, exam.time_limit, exam.status]);
    
    const examId = db.exec("SELECT last_insert_rowid() as id")[0].values[0][0];

    // Insert grades
    for (const grade of exam.grades) {
      db.run(`INSERT INTO exam_classes (exam_id, grade) VALUES (?, ?)`, [examId, grade]);
    }

    // Insert questions
    for (let i = 0; i < exam.questions.length; i++) {
      const q = exam.questions[i];
      db.run(`
        INSERT INTO questions (exam_id, category_id, content, question_type, points, order_num, explanation) 
        VALUES (?, ?, ?, 'multiple_choice', 1, ?, ?)
      `, [examId, exam.category_id, q.content, i + 1, q.explanation]);
      
      const questionId = db.exec("SELECT last_insert_rowid() as id")[0].values[0][0];

      // Insert options
      for (const opt of q.options) {
        db.run(`
          INSERT INTO question_options (question_id, option_label, content, is_correct) 
          VALUES (?, ?, ?, ?)
        `, [questionId, opt.label, opt.content, opt.is_correct ? 1 : 0]);
      }
    }
  }

  saveDatabase();
  console.log('Template data seeded successfully');
}

// Helper function to run a query and get all results
function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }
  const results = [];
  while (stmt.step()) {
    const row = stmt.getAsObject();
    results.push(row);
  }
  stmt.free();
  return results;
}

// Helper function to run a query and get first result
function queryOne(sql, params = []) {
  const results = queryAll(sql, params);
  return results.length > 0 ? results[0] : null;
}

// Helper function to run an insert/update/delete
function run(sql, params = []) {
  db.run(sql, params);
  saveDatabase();
  // Get the last inserted row ID
  const result = db.exec("SELECT last_insert_rowid()");
  const lastInsertRowId = result.length > 0 ? result[0].values[0][0] : null;
  return { lastInsertRowId };
}

// Export database operations
export { initDatabase, queryAll, queryOne, run, saveDatabase };
