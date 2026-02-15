<template>
  <div id="app" class="min-h-screen">
    <!-- Navbar -->
    <nav class="navbar bg-base-100 shadow-md px-4">
      <div class="flex-1">
        <router-link to="/" class="btn btn-ghost text-xl">
          📝 KertasNalar
        </router-link>
      </div>
      <div class="flex-none">
        <ul class="menu menu-horizontal px-1">
          <li><router-link to="/dashboard">Dashboard</router-link></li>
          <li><router-link to="/exams">Ujian</router-link></li>
          <li><router-link to="/bank">Bank soal</router-link></li>
        </ul>
      </div>
    </nav>

    <div class="flex">
      <!-- Sidebar -->
      <aside class="w-64 bg-base-100 min-h-screen p-4 hidden md:block">
        <ul class="menu bg-base-200 rounded-box w-56">
          <li><router-link to="/dashboard">🏠 Dashboard</router-link></li>
          <li><router-link to="/exams">📋 Daftar Ujian</router-link></li>
          <li><router-link to="/bank">📚 Bank soal</router-link></li>
          <li><router-link to="/settings">⚙️ Pengaturan</router-link></li>
        </ul>
      </aside>

      <!-- Main Content -->
      <main class="flex-1 p-6">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
// App component - Main layout
</script>

<style>
/* Smooth transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
