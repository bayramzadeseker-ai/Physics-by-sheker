<template>
  <div>
    <!-- Hero Section -->
    <section class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title" style="color: #fff;">Fizika Aləmini Bizimlə <span class="brand-text">Kəşf Edin</span></h1>
        <p class="hero-subtitle">
          "Physics by Şeker" platforması sizə fizika fənnini dərslər, mövzuların ətraflı izahı, nümunə məsələlər, interaktiv testlər və rəsmi sınaq imtahanı simulyasiyası ilə ən asan və maraqlı yollarla öyrədir.
        </p>
        <div class="hero-buttons">
          <NuxtLink to="/topics" class="btn btn-primary" style="padding: 0.9rem 1.8rem; font-size: 1.05rem; text-decoration: none;">
            Dərslərə Başla <i class="fas fa-arrow-right" style="margin-left: 0.5rem;"></i>
          </NuxtLink>
          <NuxtLink to="/exam" class="btn btn-accent" style="padding: 0.9rem 1.8rem; font-size: 1.05rem; text-decoration: none;">
            İmtahan Ver <i class="fas fa-graduation-cap" style="margin-left: 0.5rem;"></i>
          </NuxtLink>
        </div>
      </div>
      
      <!-- CSS Atom Animation -->
      <div class="hero-visual">
        <div class="atom-container">
          <div class="atom-nucleus"></div>
          <div class="atom-orbit orbit-1">
            <div style="width: 8px; height: 8px; background: var(--accent-blue); border-radius: 50%; position: absolute; top: 0; left: 50%; transform: translateX(-50%); box-shadow: 0 0 10px var(--accent-blue);"></div>
          </div>
          <div class="atom-orbit orbit-2">
            <div style="width: 8px; height: 8px; background: var(--accent-purple); border-radius: 50%; position: absolute; bottom: 0; right: 50%; transform: translateX(50%); box-shadow: 0 0 10px var(--accent-purple);"></div>
          </div>
          <div class="atom-orbit orbit-3">
            <div style="width: 8px; height: 8px; background: #fff; border-radius: 50%; position: absolute; top: 50%; left: 0; transform: translateY(-50%); box-shadow: 0 0 10px #fff;"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section style="margin: 5rem 0;">
      <h2 style="text-align: center; font-size: 2rem; margin-bottom: 3rem; color: #fff;">Biz Nələr Təqdim Edirik?</h2>
      
      <div class="topics-grid">
        <!-- Feature 1 -->
        <div class="glass-panel" style="padding: 2.5rem; text-align: center; border: 1px solid var(--border-color);">
          <i class="fas fa-book-reader" style="font-size: 2.5rem; color: var(--accent-blue); margin-bottom: 1.5rem;"></i>
          <h3 style="font-size: 1.3rem; margin-bottom: 0.75rem; color: #fff;">Zəngin Nəzəriyyə</h3>
          <p style="color: var(--color-text-muted); font-size: 0.95rem;">
            Mövzuların sadə dildə izahları, riyazi düsturlar və məsələ həlli üçün xüsusi sadə nümunələr.
          </p>
        </div>
        
        <!-- Feature 2 -->
        <div class="glass-panel" style="padding: 2.5rem; text-align: center; border: 1px solid var(--border-color);">
          <i class="fas fa-clipboard-check" style="font-size: 2.5rem; color: var(--color-success); margin-bottom: 1.5rem;"></i>
          <h3 style="font-size: 1.3rem; margin-bottom: 0.75rem; color: #fff;">Mövzu Testləri</h3>
          <p style="color: var(--color-text-muted); font-size: 0.95rem;">
            Hər mövzunun sonunda biliklərinizi möhkəmləndirmək üçün çoxseçimli testlər və ətraflı həll yolları.
          </p>
        </div>
        
        <!-- Feature 3 -->
        <div class="glass-panel" style="padding: 2.5rem; text-align: center; border: 1px solid var(--border-color);">
          <i class="fas fa-stopwatch" style="font-size: 2.5rem; color: var(--color-warning); margin-bottom: 1.5rem;"></i>
          <h3 style="font-size: 1.3rem; margin-bottom: 0.75rem; color: #fff;">Sınaq İmtahanı</h3>
          <p style="color: var(--color-text-muted); font-size: 0.95rem;">
            Vaxt limiti altında bütün mövzuları əhatə edən qarışıq suallardan ibarət rəsmi sınaq imtahanı simulyasiyası.
          </p>
        </div>
      </div>
    </section>

    <!-- Call to Action Section -->
    <section class="glass-panel" style="padding: 3.5rem; text-align: center; margin: 4rem 0; border: 1px solid var(--border-color); background: radial-gradient(circle at center, rgba(139,92,246,0.1) 0%, rgba(11,15,25,0.7) 100%);">
      <h2 style="font-size: 2rem; margin-bottom: 1rem; color: #fff;">Hazırsınız?</h2>
      <p style="color: var(--color-text-muted); max-width: 600px; margin: 0 auto 2rem; font-size: 1.05rem;">
        Sistemdə özünüzə hesab yaradaraq testlərinizi həll edə bilər, nəticələrinizi tarixçə bölməsində yadda saxlayaraq inkişafınızı izləyə bilərsiniz.
      </p>
      <NuxtLink to="/register" class="btn btn-accent" style="padding: 0.9rem 2.5rem; font-size: 1.05rem; text-decoration: none;">
        İndi Qeydiyyatdan Keç <i class="fas fa-user-plus" style="margin-left: 0.5rem;"></i>
      </NuxtLink>
    </section>
  </div>
</template>
