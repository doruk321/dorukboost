// ═══════════════════════════════════════════════════
// DORUK ELO BOOST — ORTAK SİTE ALTYAPISI (site.js)
// Ortak Footer • Mobil Menü • Sayaç Animasyonu • Şifre Göster/Gizle
// Canlı Form Doğrulama • Favicon • Scroll Reveal Yedeği
// ═══════════════════════════════════════════════════

(function () {
  // ── 1. FAVICON (Tüm sayfalarda tek kaynaktan) ──
  function injectFavicon() {
    if (document.querySelector('link[rel="icon"]')) return;
    const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><polygon points='4,8 22,8 32,40 42,8 60,8 38,58 26,58' fill='%23ff4655'/><polygon points='22,8 32,40 42,8 38,8 32,26 26,8' fill='%230f1923'/></svg>";
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    link.href = 'data:image/svg+xml,' + svg;
    document.head.appendChild(link);
  }

  // ── 2. ORTAK MEGA FOOTER (Tek dosyadan tüm sayfalara) ──
  const FOOTER_HTML = `
    <div class="mega-footer-inner">
      <div class="mega-footer-grid">
        <div class="footer-about">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
            <svg viewBox="0 0 64 64" width="32" height="32" aria-hidden="true">
              <polygon points="4,8 22,8 32,40 42,8 60,8 38,58 26,58" fill="#ff4655"/>
              <polygon points="22,8 32,40 42,8 38,8 32,26 26,8" fill="#0f1923"/>
            </svg>
            <span style="font-family:'Teko',sans-serif;font-size:26px;color:#fff;letter-spacing:1px;font-weight:700;">DORUK <span style="color:var(--r);">ELO BOOST</span></span>
          </div>
          <p>Türkiye'nin en seçkin Radyant ve Ölümsüzlük kadrosuyla %100 hesap güvenliği, donanımsal VPN koruması ve çevrimdışı mod garantisiyle profesyonel Valorant boost hizmeti.</p>
          <div style="font-size:12px;color:#4ade80;font-weight:700;display:flex;align-items:center;gap:6px;">
            <span class="chat-status-dot"></span> 7/24 Kesintisiz Operasyon &amp; Canlı Destek
          </div>
        </div>

        <nav class="footer-nav" aria-label="Alt menü">
          <h4 class="footer-col-title">HIZLI MENÜ</h4>
          <ul class="footer-nav-list">
            <li><a href="index.html">🏠 Ana Sayfa</a></li>
            <li><a href="siparis.html">🛒 Fiyatlar &amp; Sipariş</a></li>
            <li><a href="kadromuz.html">⚔️ Booster Kadromuz</a></li>
            <li><a href="siparislerim.html">📦 Siparişlerim</a></li>
            <li><a href="hesabim.html">👤 Hesabım</a></li>
            <li><a href="iletisim.html">📩 İletişim</a></li>
            <li><a href="#" data-open-tracker>🔍 Siparişim Nerede?</a></li>
            <li><a href="booster-panel.html">🛡️ Booster Giriş Paneli</a></li>
          </ul>
        </nav>

        <div>
          <h4 class="footer-col-title">HİZMETLERİMİZ</h4>
          <ul class="footer-nav-list">
            <li><a href="siparis.html">🏆 Dereceli Küme Boost</a></li>
            <li><a href="siparis.html">👥 Duo Boost (Birlikte Oyna)</a></li>
            <li><a href="siparis.html">🎯 Spesifik Ajan Seçimli Boost</a></li>
            <li><a href="siparis.html">📺 Canlı Yayın İzlemeli Boost</a></li>
            <li><a href="siparis.html">⚡ VIP Ekspres Başlangıç</a></li>
            <li><a href="kadromuz.html">🎓 Booster Seçerek Oyna</a></li>
          </ul>
        </div>

        <div>
          <h4 class="footer-col-title">GÜVENLİK &amp; ÖDEME</h4>
          <p style="font-size:12.5px;color:var(--m);line-height:1.5;margin-bottom:12px;">Ödemeleriniz 7/24 Havale, EFT ve FAST (IBAN) ile güvenli şekilde alınır.</p>
          <div class="payment-badges-wrap">
            <span class="pay-badge ssl">🔒 256-Bit SSL</span>
            <span class="pay-badge">🏦 Havale / EFT</span>
            <span class="pay-badge">⚡ 7/24 FAST</span>
            <span class="pay-badge">🛡️ VPN Koruması</span>
          </div>
        </div>
      </div>

      <div class="footer-disclaimer-box">
        <b>Yasal Bilgilendirme &amp; Feragatname:</b> Valorant ve Riot Games, Riot Games Inc.'in tescilli ticari markalarıdır. Doruk Elo Boost bağımsız bir espor oyuncu topluluğudur ve Riot Games Inc. ile doğrudan hiçbir kurumsal bağı veya ortaklığı bulunmamaktadır. Tüm oyun içi haklar ve varlıklar hak sahiplerine aittir.
      </div>

      <div class="footer-bottom-bar">
        <div>© 2026 <b>DORUK ELO BOOST</b> • Tüm Hakları Saklıdır.</div>
        <div style="display:flex;gap:16px;flex-wrap:wrap;">
          <a href="siparis.html" style="color:var(--m);text-decoration:none;">Fiyat Tablosu</a>
          <a href="kadromuz.html" style="color:var(--m);text-decoration:none;">Kadro Politikası</a>
          <a href="iletisim.html" style="color:var(--m);text-decoration:none;">Gizlilik &amp; Şartlar</a>
        </div>
      </div>
    </div>
  `;

  function renderFooter() {
    const footer = document.getElementById('siteFooter');
    if (!footer || footer.dataset.rendered) return;
    footer.innerHTML = FOOTER_HTML;
    footer.dataset.rendered = '1';
    footer.querySelectorAll('[data-open-tracker]').forEach(a => {
      a.addEventListener('click', e => {
        e.preventDefault();
        window.openOrderTracker && window.openOrderTracker();
      });
    });
  }

  // ── 3. MOBİL HAMBURGER MENÜ ──
  function setupHamburger() {
    const nav = document.querySelector('main > nav');
    if (!nav || document.getElementById('navToggleBtn')) return;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'navToggleBtn';
    btn.className = 'nav-toggle';
    btn.setAttribute('aria-label', 'Menüyü aç');
    btn.setAttribute('aria-expanded', 'false');
    const active = nav.querySelector('a.on');
    btn.innerHTML = `<span class="nav-toggle-icon"><span></span><span></span><span></span></span><span class="nav-toggle-text">${active ? active.textContent.trim() : 'MENÜ'}</span>`;
    nav.parentNode.insertBefore(btn, nav);

    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      btn.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    });

    nav.addEventListener('click', e => {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        btn.classList.remove('open');
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  // ── 4. SAYAÇ ANİMASYONU (0'dan hedefe sayarak yükselir) ──
  function setupCounters() {
    const nums = document.querySelectorAll('.stat-num[data-count]');
    if (!nums.length) return;

    const animate = el => {
      const target = parseInt(el.dataset.count, 10) || 0;
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const duration = 1600;
      const start = performance.now();
      const step = now => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = prefix + Math.round(target * eased).toLocaleString('tr-TR') + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { animate(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.4 });
    nums.forEach(n => io.observe(n));
  }

  // ── 5. ŞİFRE GÖSTER / GİZLE (👁️) ──
  function setupPasswordToggles() {
    document.querySelectorAll('input[type="password"]').forEach(input => {
      if (input.dataset.eye) return;
      input.dataset.eye = '1';
      const wrap = document.createElement('span');
      wrap.className = 'pwd-wrap';
      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(input);

      const eye = document.createElement('button');
      eye.type = 'button';
      eye.className = 'pwd-eye';
      eye.setAttribute('aria-label', 'Şifreyi göster');
      eye.textContent = '👁️';
      wrap.appendChild(eye);

      eye.addEventListener('click', () => {
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        eye.textContent = show ? '🙈' : '👁️';
        eye.setAttribute('aria-label', show ? 'Şifreyi gizle' : 'Şifreyi göster');
      });
    });
  }

  // ── 6. CANLI FORM DOĞRULAMA (yeşil ✓ / kırmızı uyarı) ──
  function setupLiveValidation() {
    const selector = 'form:not(.chat-input-bar):not(.order-chat-input-bar) input:not([type="checkbox"]):not([type="hidden"]), form:not(.chat-input-bar):not(.order-chat-input-bar) textarea';
    document.querySelectorAll(selector).forEach(field => {
      if (field.dataset.liveValidate) return;
      if (!field.required && !field.pattern && !field.minLength) return;
      field.dataset.liveValidate = '1';

      const hint = document.createElement('small');
      hint.className = 'field-hint';
      const host = field.closest('.pwd-wrap') || field;
      host.insertAdjacentElement('afterend', hint);

      const check = () => {
        if (!field.dataset.touched) return;
        const ok = field.checkValidity();
        field.classList.toggle('is-valid', ok && field.value.trim() !== '');
        field.classList.toggle('is-invalid', !ok);
        if (ok) {
          hint.textContent = '';
        } else if (field.validity.valueMissing) {
          hint.textContent = '⚠️ Bu alan zorunludur.';
        } else if (field.validity.typeMismatch && field.type === 'email') {
          hint.textContent = '⚠️ Geçerli bir e-posta adresi girin.';
        } else if (field.validity.tooShort) {
          hint.textContent = `⚠️ En az ${field.minLength} karakter olmalı.`;
        } else {
          hint.textContent = '⚠️ ' + (field.title || 'Geçersiz değer.');
        }
      };

      field.addEventListener('blur', () => { field.dataset.touched = '1'; check(); });
      field.addEventListener('input', check);
    });
  }

  // ── 7. SCROLL REVEAL YEDEĞİ (sayfa scripti çalışmasa bile içerik görünür) ──
  function revealFallback() {
    const els = document.querySelectorAll('.reveal:not(.visible)');
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.05 });
    els.forEach(el => io.observe(el));
    // Son güvenlik: 2.5 sn sonra hâlâ gizli kalan varsa göster
    setTimeout(() => {
      document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('visible');
      });
    }, 2500);
  }

  // ── 8. DORUK UI — CUSTOM VALORANT MODAL & TOAST SİSTEMİ ──
  function parseNotification(rawMsg, opts) {
    const o = typeof opts === 'string' ? { type: opts } : (opts || {});
    let text = String(rawMsg == null ? '' : rawMsg).trim();
    let icon = o.icon || '';
    let type = o.type || '';

    const emojiMatch = text.match(/^([\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]\uFE0F?)\s*/u);
    if (emojiMatch) {
      if (!icon) icon = emojiMatch[1];
      text = text.slice(emojiMatch[0].length);
    }

    if (!type) {
      if (/[✅🎉🚀🏆⭐]/.test(icon)) type = 'success';
      else if (/[❌🚫]/.test(icon)) type = 'error';
      else if (/[⚠️🔒]/.test(icon)) type = 'warning';
      else type = 'info';
    }

    if (!icon) {
      icon = type === 'success' ? '✅' : type === 'error' ? '❌' : type === 'warning' ? '⚠️' : '🛡️';
    }

    const defaultTitle =
      type === 'success' ? 'İŞLEM BAŞARILI' :
      type === 'error' ? 'BİR SORUN OLUŞTU' :
      type === 'warning' ? 'DİKKAT' :
      'DORUK ELO BOOST';

    return {
      text,
      icon,
      type,
      title: o.title || defaultTitle,
      okText: o.okText || 'TAMAM',
      cancelText: o.cancelText || 'İPTAL',
      danger: !!o.danger,
      placeholder: o.placeholder || '',
      defaultValue: o.defaultValue || '',
      inputType: o.inputType || 'text',
      duration: o.duration || 3800
    };
  }

  function openModal(mode, rawMsg, opts) {
    const cfg = parseNotification(rawMsg, opts);
    return new Promise(resolve => {
      const overlay = document.createElement('div');
      overlay.className = 'dui-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');

      const modal = document.createElement('div');
      modal.className = 'dui-modal dui-' + cfg.type;

      const brand = document.createElement('div');
      brand.className = 'dui-brand';
      const dot = document.createElement('span');
      dot.className = 'dui-brand-dot';
      brand.appendChild(dot);
      brand.appendChild(document.createTextNode('DORUK ELO BOOST'));

      const iconEl = document.createElement('div');
      iconEl.className = 'dui-icon';
      iconEl.textContent = cfg.icon;

      const titleEl = document.createElement('h3');
      titleEl.className = 'dui-title';
      titleEl.textContent = cfg.title;

      const msgEl = document.createElement('p');
      msgEl.className = 'dui-msg';
      msgEl.textContent = cfg.text;

      modal.appendChild(brand);
      modal.appendChild(iconEl);
      modal.appendChild(titleEl);
      modal.appendChild(msgEl);

      let inputEl = null;
      if (mode === 'prompt') {
        inputEl = document.createElement('input');
        inputEl.type = cfg.inputType;
        inputEl.className = 'dui-input';
        inputEl.placeholder = cfg.placeholder;
        inputEl.value = cfg.defaultValue;
        modal.appendChild(inputEl);
      }

      const actions = document.createElement('div');
      actions.className = 'dui-actions';

      let closed = false;
      const close = value => {
        if (closed) return;
        closed = true;
        document.removeEventListener('keydown', onKey);
        overlay.classList.remove('show');
        setTimeout(() => overlay.remove(), 200);
        resolve(value);
      };

      if (mode === 'confirm' || mode === 'prompt') {
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'dui-btn dui-btn-secondary';
        cancelBtn.textContent = cfg.cancelText;
        cancelBtn.addEventListener('click', () => close(mode === 'prompt' ? null : false));
        actions.appendChild(cancelBtn);
      }

      const okBtn = document.createElement('button');
      okBtn.type = 'button';
      okBtn.className = 'dui-btn dui-btn-primary' + (cfg.danger ? ' dui-btn-danger' : '');
      okBtn.textContent = cfg.okText;
      okBtn.addEventListener('click', () => {
        if (mode === 'prompt') close(inputEl.value);
        else if (mode === 'confirm') close(true);
        else close();
      });
      actions.appendChild(okBtn);
      modal.appendChild(actions);
      overlay.appendChild(modal);
      document.body.appendChild(overlay);

      const onKey = e => {
        if (e.key === 'Escape') {
          e.preventDefault();
          close(mode === 'prompt' ? null : mode === 'confirm' ? false : undefined);
        } else if (e.key === 'Enter' && (mode !== 'confirm' || document.activeElement === okBtn)) {
          e.preventDefault();
          okBtn.click();
        }
      };
      document.addEventListener('keydown', onKey);

      overlay.addEventListener('click', e => {
        if (e.target === overlay && mode === 'alert') close();
      });

      requestAnimationFrame(() => {
        overlay.classList.add('show');
        if (inputEl) {
          inputEl.focus();
          inputEl.select();
        } else {
          okBtn.focus();
        }
      });
    });
  }

  function showToast(rawMsg, opts) {
    const cfg = parseNotification(rawMsg, opts);
    let stack = document.getElementById('duiToastStack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'duiToastStack';
      stack.className = 'dui-toast-stack';
      document.body.appendChild(stack);
    }

    const toast = document.createElement('div');
    toast.className = 'dui-toast dui-' + cfg.type;
    toast.style.setProperty('--dui-dur', cfg.duration + 'ms');

    const ico = document.createElement('div');
    ico.className = 'dui-toast-ico';
    ico.textContent = cfg.icon;

    const body = document.createElement('div');
    body.className = 'dui-toast-body';

    if (opts && typeof opts === 'object' && opts.title) {
      const t = document.createElement('div');
      t.className = 'dui-toast-title';
      t.textContent = opts.title;
      body.appendChild(t);
    }

    const msg = document.createElement('div');
    msg.className = 'dui-toast-msg';
    msg.textContent = cfg.text;
    body.appendChild(msg);

    const bar = document.createElement('div');
    bar.className = 'dui-toast-bar';

    toast.appendChild(ico);
    toast.appendChild(body);
    toast.appendChild(bar);
    stack.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));

    let removed = false;
    const dismiss = () => {
      if (removed) return;
      removed = true;
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 240);
    };
    toast.addEventListener('click', dismiss);
    setTimeout(dismiss, cfg.duration);
  }

  window.DorukUI = {
    alert: (msg, opts) => openModal('alert', msg, opts),
    confirm: (msg, opts) => openModal('confirm', msg, opts),
    prompt: (msg, opts) => openModal('prompt', msg, opts),
    toast: (msg, opts) => showToast(msg, opts)
  };

  function init() {
    injectFavicon();
    renderFooter();
    setupHamburger();
    setupCounters();
    setupPasswordToggles();
    setupLiveValidation();
    revealFallback();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
