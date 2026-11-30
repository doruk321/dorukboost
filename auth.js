// ═══════════════════════════════════════════════════
// DORUK ELO BOOST — MÜŞTERİ & BOOSTER OTURUM YÖNETİMİ (AUTH)
// • Tek oturum kuralı: Aynı anda hem müşteri hem booster olunamaz
// • Beni Hatırla (localStorage) / Oturumluk giriş (sessionStorage)
// • "Siparişlerim" menüsü • "Siparişim Nerede?" takip modalı
// ═══════════════════════════════════════════════════

(function() {
  const AUTH_KEY = 'doruk_boost_user';
  const BOOSTER_KEY = 'doruk_booster_auth';

  // ── Müşteri Oturumu ──
  function getUser() {
    return localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY);
  }

  function setUser(username, remember = true) {
    // Tek oturum kuralı: müşteri girişi booster oturumunu kapatır
    localStorage.removeItem(BOOSTER_KEY);
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_KEY);
    (remember ? localStorage : sessionStorage).setItem(AUTH_KEY, username);
    updateNavUI();
  }

  function clearUser() {
    localStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(AUTH_KEY);
  }

  async function logout() {
    if (window.DorukDB && window.DorukDB.signOut) {
      await window.DorukDB.signOut();
    }
    clearUser();
    updateNavUI();
    window.location.reload();
  }

  // ── Booster Oturumu ──
  function getBooster() {
    return localStorage.getItem(BOOSTER_KEY);
  }

  function setBooster(name) {
    // Tek oturum kuralı: booster girişi müşteri oturumunu kapatır
    clearUser();
    localStorage.setItem(BOOSTER_KEY, name);
  }

  function logoutBooster() {
    localStorage.removeItem(BOOSTER_KEY);
  }

  window.DorukAuth = {
    getUser,
    setUser,
    logout,
    getBooster,
    setBooster,
    logoutBooster
  };

  // Eski sürümden kalan "ikisi birden açık" durumunu temizle
  function resolveSessionConflict() {
    if (getUser() && getBooster()) {
      if (window.location.pathname.includes('booster-panel.html')) {
        clearUser();   // Booster panelindeyse booster kalsın
      } else {
        logoutBooster(); // Diğer sayfalarda müşteri kalsın
      }
    }
  }
  resolveSessionConflict();

  document.addEventListener('DOMContentLoaded', () => {
    updateNavUI();
    checkOrderPageProtection();
    handleAuthForms();
    initOrderTrackerModal();
  });

  // ── Navigasyon: role göre dinamik menü ──
  function updateNavUI() {
    const user = getUser();
    const boosterAuth = getBooster();
    const nav = document.querySelector('main > nav') || document.querySelector('nav');
    if (!nav) return;
    const path = window.location.pathname;

    // 📦 Siparişlerim (sadece müşteri oturumu açıkken)
    let ordersLink = nav.querySelector('a[href="siparislerim.html"]');
    if (!ordersLink) {
      ordersLink = document.createElement('a');
      ordersLink.href = 'siparislerim.html';
      const authRef = nav.querySelector('a[href="iletisim.html"]');
      nav.insertBefore(ordersLink, authRef || null);
    }
    ordersLink.innerHTML = '📦 Siparişlerim' + getActiveOrderDot(user);
    ordersLink.style.display = user ? '' : 'none';
    if (path.includes('siparislerim.html')) ordersLink.className = 'on';

    // 👤 Hesabım (sadece müşteri oturumu açıkken)
    let accountLink = nav.querySelector('a[href="hesabim.html"]');
    if (!accountLink) {
      accountLink = document.createElement('a');
      accountLink.href = 'hesabim.html';
      const authRef = nav.querySelector('a[href="iletisim.html"]');
      nav.insertBefore(accountLink, authRef || null);
    }
    accountLink.innerHTML = '👤 Hesabım';
    accountLink.title = `${user || ''} — Profil & Şifre Ayarları`;
    accountLink.style.display = user ? '' : 'none';
    if (path.includes('hesabim.html')) accountLink.className = 'on';

    // 🔍 Siparişim Nerede? (Kısa & Temiz)
    let trackLink = nav.querySelector('a.track-nav-btn');
    if (!trackLink) {
      trackLink = document.createElement('a');
      trackLink.className = 'track-nav-btn';
      trackLink.href = '#';
      trackLink.innerHTML = '🔍 Takip';
      trackLink.title = 'Siparişim Nerede? — Sipariş numarası ile anlık sorgula';
      trackLink.onclick = (e) => {
        e.preventDefault();
        window.openOrderTracker && window.openOrderTracker();
      };
      nav.appendChild(trackLink);
    }
    trackLink.style.display = boosterAuth ? 'none' : '';

    // 🛡️ Booster linki (müşteri oturumu açıkken gizli)
    let bLink = nav.querySelector('a[href*="booster-panel.html"]');
    if (!bLink) {
      bLink = document.createElement('a');
      bLink.href = 'booster-panel.html';
      nav.appendChild(bLink);
    }
    if (path.includes('booster-panel.html')) bLink.className = 'on';
    bLink.innerHTML = boosterAuth ? `🛡️ ${escapeHTML(boosterAuth)}` : '🛡️ Booster';
    bLink.style.display = (user && !path.includes('booster-panel.html')) ? 'none' : '';

    // 📩 İletişim / Giriş linki (giriş yaptıysa sadece "İletişim" yazar, giriş/kayıt görünmez!)
    const authLink = nav.querySelector('a[href="iletisim.html"]');
    if (authLink) {
      if (user) {
        authLink.innerHTML = '📩 İletişim';
        authLink.title = 'Bize Ulaşın & Destek';
        authLink.onclick = null;
      } else if (boosterAuth) {
        authLink.innerHTML = '👤 Giriş';
        authLink.title = 'Müşteri olarak giriş yaparsanız booster oturumunuz kapanır';
        authLink.onclick = null;
      } else {
        authLink.innerHTML = '👤 Giriş / İletişim';
        authLink.title = '';
        authLink.onclick = null;
      }
    }
  }

  // Devam eden siparişi varsa menüde küçük kırmızı nokta
  function getActiveOrderDot(user) {
    if (!user) return '';
    try {
      const orders = JSON.parse(localStorage.getItem('doruk_orders') || '[]');
      const hasActive = orders.some(o => o.user === user && o.status === 'aktif');
      return hasActive ? '<span class="unread-dot-badge" title="Devam eden siparişiniz var"></span>' : '';
    } catch (e) { return ''; }
  }

  // ── Sipariş sayfası koruması ──
  function checkOrderPageProtection() {
    if (!window.location.pathname.includes('siparis.html')) return;

    const user = getUser();
    const boosterAuth = getBooster();
    const formBox = document.querySelector('section.panel-box form');
    if (!formBox) return;

    const oldGate = document.getElementById('authGateOverlay');
    if (oldGate) oldGate.remove();

    if (!user) {
      const gate = document.createElement('div');
      gate.id = 'authGateOverlay';
      gate.className = 'auth-gate-banner';
      gate.innerHTML = boosterAuth ? `
        <div class="auth-gate-content">
          <span class="auth-gate-icon">🛡️</span>
          <h3>BOOSTER OTURUMUYLA SİPARİŞ VERİLEMEZ</h3>
          <p>Şu anda <b>${escapeHTML(boosterAuth)}</b> adlı booster hesabıyla oturum açıksınız. Sipariş vermek için önce booster oturumunu kapatıp müşteri hesabıyla giriş yapmalısınız.</p>
          <div class="auth-gate-actions">
            <a href="booster-panel.html" class="btn s">🛡️ Booster Paneline Dön</a>
            <a href="iletisim.html" class="btn">👤 Müşteri Olarak Giriş Yap</a>
          </div>
        </div>
      ` : `
        <div class="auth-gate-content">
          <span class="auth-gate-icon">🔒</span>
          <h3>SİPARİŞ VERMEK İÇİN GİRİŞ YAPMALISINIZ</h3>
          <p>Valorant hesap güvenliğinizi sağlamak ve sipariş ilerlemenizi "Siparişlerim" sayfasından canlı takip edebilmeniz için önce üye girişi yapmanız veya kayıt olmanız gerekmektedir.</p>
          <div class="auth-gate-actions">
            <a href="iletisim.html" class="btn">🔐 Giriş Yap veya Yeni Kayıt Ol</a>
          </div>
        </div>
      `;
      formBox.parentElement.insertBefore(gate, formBox);

      formBox.style.opacity = '0.3';
      formBox.style.pointerEvents = 'none';
      formBox.style.filter = 'blur(1.5px)';
      const submitBtn = formBox.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = boosterAuth ? '🛡️ Booster Hesabıyla Sipariş Verilemez' : '🔒 Lütfen Önce Giriş Yapın';
      }
    } else {
      formBox.style.opacity = '1';
      formBox.style.pointerEvents = 'auto';
      formBox.style.filter = 'none';

      const welcome = document.createElement('div');
      welcome.id = 'authGateOverlay';
      welcome.className = 'auth-welcome-banner';
      welcome.innerHTML = `
        <div>
          <span>✅ <b>Oturum Açık:</b> Hoş geldin <b>${escapeHTML(user)}</b>! Siparişin oluşunca <a href="siparislerim.html" style="color:#fff;font-weight:700;">📦 Siparişlerim</a> sayfasına düşecek.</span>
        </div>
        <button type="button" class="btn sm s" onclick="DorukAuth.logout()">Çıkış Yap</button>
      `;
      formBox.parentElement.insertBefore(welcome, formBox);
    }
  }

  // ── İletişim sayfası: Giriş / Kayıt / Şifremi Unuttum ──
  async function confirmBoosterSwitch() {
    const b = getBooster();
    if (!b) return true;
    return await DorukUI.confirm(
      `⚠️ Şu anda "${b}" booster hesabıyla oturum açıksınız.\nMüşteri olarak giriş yaparsanız booster oturumunuz kapatılacak. Devam edilsin mi?`,
      { title: 'OTURUM DEĞİŞİKLİĞİ', okText: 'DEVAM ET', cancelText: 'İPTAL' }
    );
  }

  function handleAuthForms() {
    const loginForm = document.querySelector('input[name="luser"]')?.closest('form');
    const registerForm = document.querySelector('input[name="ruser"]')?.closest('form');

    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const identifier = loginForm.querySelector('#l-user').value.trim();
        const password = loginForm.querySelector('#l-pass').value;
        const rememberEl = loginForm.querySelector('#l-remember');
        const remember = rememberEl ? rememberEl.checked : true;
        if (!identifier || !(await confirmBoosterSwitch())) return;

        const btn = loginForm.querySelector('button[type="submit"]');
        const oldText = btn ? btn.textContent : '';
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Giriş yapılıyor...'; }

        if (window.DorukDB && window.DorukDB.isReady()) {
          const res = await window.DorukDB.signIn({ identifier, password });
          if (!res.ok) {
            await DorukUI.alert('❌ ' + (res.error || 'Giriş yapılamadı.'), { title: 'GİRİŞ BAŞARISIZ' });
            if (btn) { btn.disabled = false; btn.textContent = oldText; }
            return;
          }
          setUser(res.username, remember);
          await DorukUI.alert(`✅ Giriş başarılı! Hoş geldin ${res.username}.`, { title: 'HOŞ GELDİN', okText: 'DEVAM ET' });
          window.location.href = 'siparislerim.html';
        } else {
          setUser(identifier, remember);
          window.location.href = 'siparislerim.html';
        }
      });
    }

    if (registerForm) {
      registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = registerForm.querySelector('#r-user').value.trim();
        const email = registerForm.querySelector('#r-email').value.trim();
        const p1 = registerForm.querySelector('#r-pass');
        const p2 = registerForm.querySelector('#r-pass2');
        const terms = registerForm.querySelector('#r-terms');
        if (p2 && p1 && p1.value !== p2.value) {
          await DorukUI.alert('⚠️ Şifreler birbiriyle eşleşmiyor!', { title: 'ŞİFRE UYUŞMUYOR' });
          p2.focus();
          return;
        }
        if (terms && !terms.checked) {
          await DorukUI.alert('⚠️ Devam etmek için kullanım şartlarını kabul etmelisiniz.', { title: 'ONAY GEREKLİ' });
          return;
        }
        if (!username || !(await confirmBoosterSwitch())) return;

        const btn = registerForm.querySelector('button[type="submit"]');
        const oldText = btn ? btn.textContent : '';
        if (btn) { btn.disabled = true; btn.textContent = '⏳ Kayıt oluşturuluyor...'; }

        if (window.DorukDB && window.DorukDB.isReady()) {
          const res = await window.DorukDB.signUp({ username, email, password: p1.value });
          if (!res.ok) {
            await DorukUI.alert('❌ ' + (res.error || 'Kayıt oluşturulamadı.'), { title: 'KAYIT HATASI' });
            if (btn) { btn.disabled = false; btn.textContent = oldText; }
            return;
          }
          setUser(res.username, true);
          await DorukUI.alert(`🚀 Kaydınız başarıyla oluşturuldu! Hoş geldin ${res.username}.`, { title: 'KAYIT TAMAMLANDI', okText: 'SİPARİŞ VER' });
          window.location.href = 'siparis.html';
        } else {
          setUser(username, true);
          window.location.href = 'siparis.html';
        }
      });
    }

    const forgot = document.getElementById('forgotPassLink');
    if (forgot) {
      forgot.addEventListener('click', async (e) => {
        e.preventDefault();
        const mail = await DorukUI.prompt('Şifre sıfırlama bağlantısının gönderileceği e-posta adresinizi girin:', {
          title: 'ŞİFRE SIFIRLAMA',
          icon: '📧',
          type: 'info',
          inputType: 'email',
          placeholder: 'ornek@mail.com',
          okText: 'GÖNDER',
          cancelText: 'İPTAL'
        });
        if (mail === null) return;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.trim())) {
          await DorukUI.alert('⚠️ Geçerli bir e-posta adresi girmediniz.', { title: 'GEÇERSİZ E-POSTA' });
          return;
        }
        if (window.DorukDB && window.DorukDB.isReady()) {
          const res = await window.DorukDB.resetPassword(mail.trim());
          if (!res.ok) {
            await DorukUI.alert('❌ ' + (res.error || 'Sıfırlama e-postası gönderilemedi.'), { title: 'GÖNDERİLEMEDİ' });
            return;
          }
        }
        await DorukUI.alert(`📧 Şifre sıfırlama bağlantısı ${mail.trim()} adresine gönderildi. Gelen kutunuzu (ve spam klasörünü) kontrol edin.`, {
          title: 'E-POSTA GÖNDERİLDİ',
          type: 'success'
        });
      });
    }
  }

  // ═══ "SİPARİŞİM NEREDE?" ANLIK TAKİP SİSTEMİ ═══
  function initOrderTrackerModal() {
    if (document.getElementById('orderTrackBackdrop')) return;

    const modalHTML = `
      <div class="modal-backdrop" id="orderTrackBackdrop">
        <div class="track-modal-box">
          <button type="button" class="modal-close-btn" id="closeTrackModal" title="Kapat">✕</button>
          <div style="text-align:center;margin-bottom:16px;">
            <span style="font-size:36px;display:block;margin-bottom:6px;">🔍</span>
            <h3 style="font-family:'Teko',sans-serif;font-size:30px;color:#fff;margin:0;">SİPARİŞİM NEREDE?</h3>
            <p class="mut" style="font-size:13px;margin:4px 0 0;">Sipariş numaranızı girerek maç ilerlemesini ve atanan booster durumunu anlık sorgulayın.</p>
          </div>
          <form id="trackSearchForm">
            <div class="track-input-wrap">
              <input type="text" id="trackInput" placeholder="Örn: #1048 veya 1048" required style="font-weight:700;letter-spacing:1px;">
              <button type="submit" class="btn sm" style="white-space:nowrap;">Sorgula ➔</button>
            </div>
          </form>
          <div class="track-result-area" id="trackResultArea"></div>
        </div>
      </div>
    `;

    const wrap = document.createElement('div');
    wrap.innerHTML = modalHTML;
    document.body.appendChild(wrap);

    const backdrop = document.getElementById('orderTrackBackdrop');
    document.getElementById('closeTrackModal').addEventListener('click', () => backdrop.classList.remove('open'));
    backdrop.addEventListener('click', (e) => { if (e.target === backdrop) backdrop.classList.remove('open'); });
    document.getElementById('trackSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      searchOrder(document.getElementById('trackInput').value.trim());
    });

    window.openOrderTracker = function(orderId) {
      backdrop.classList.add('open');
      const input = document.getElementById('trackInput');
      if (orderId) { input.value = orderId; searchOrder(orderId); }
      else input.focus();
    };

    async function searchOrder(query) {
      const cleanId = query.startsWith('#') ? query : '#' + query;
      const resultArea = document.getElementById('trackResultArea');
      resultArea.innerHTML = '<div style="text-align:center;padding:16px;color:var(--m);">⏳ Sipariş sorgulanıyor...</div>';

      let match = null;
      if (window.DorukDB && window.DorukDB.isReady()) {
        match = await window.DorukDB.getOrderById(cleanId);
      }
      if (!match) {
        let orders = [];
        try { orders = JSON.parse(localStorage.getItem('doruk_orders') || '[]'); } catch (err) {}
        match = orders.find(o => o.id && o.id.toLowerCase() === cleanId.toLowerCase());
      }
      if (!match) {
        resultArea.innerHTML = `
          <div style="background:rgba(239,68,68,0.12);border:1px solid #ef4444;border-radius:10px;padding:16px;text-align:center;">
            <span style="font-size:24px;display:block;margin-bottom:6px;">⚠️</span>
            <b style="color:#f87171;font-size:14px;">"${escapeHTML(query)}" numaralı sipariş bulunamadı!</b>
            <p style="font-size:12.5px;color:var(--m);margin:6px 0 12px;">Numarayı kontrol edip tekrar deneyin veya sitemizdeki Canlı Destek'e danışın.</p>
            <button type="button" class="btn sm s" onclick="window.openLiveChat && window.openLiveChat()">💬 Canlı Destek'e Sor</button>
          </div>`;
        return;
      }

      let statusBadge = '<span style="color:#fbbf24;font-weight:700;">⏳ Booster Bekleniyor</span>';
      if (match.status === 'aktif') statusBadge = '<span style="color:#4ade80;font-weight:700;">🟢 Devam Ediyor</span>';
      else if (match.status === 'tamamlandi') statusBadge = '<span style="color:#60a5fa;font-weight:700;">🏆 Tamamlandı</span>';

      const prog = match.status === 'tamamlandi' ? 100 : (match.progress || 0);
      const canChat = !!match.booster;

      resultArea.innerHTML = `
        <div class="feature-card" style="padding:18px;border-color:var(--r);box-shadow:0 0 20px rgba(255,70,85,0.25);">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid rgba(255,255,255,0.08);padding-bottom:10px;margin-bottom:12px;">
            <span class="order-pool-badge" style="font-size:13px;">${escapeHTML(match.id)}</span>
            <div style="font-size:12px;">${statusBadge}</div>
          </div>
          <div style="font-size:18px;font-family:'Teko',sans-serif;color:#fff;margin-bottom:8px;">
            ${escapeHTML(match.curRank)} <span style="color:var(--r);">➔</span> ${escapeHTML(match.tgtRank)}
          </div>
          <div style="font-size:12.5px;color:var(--m);margin-bottom:14px;line-height:1.6;">
            ⚔️ <b>Atanan Booster:</b> <span style="color:#fff;">${match.booster ? escapeHTML(match.booster) : 'Atama Yapılıyor...'}</span><br>
            ⏱️ <b>Tahmini Süre:</b> <span style="color:#fff;">${escapeHTML(match.time || '1 - 2 Gün')}</span>
          </div>
          <div style="margin-bottom:12px;padding:8px 12px;background:rgba(74,222,128,0.08);border:1px solid rgba(74,222,128,0.25);border-radius:8px;display:flex;justify-content:space-between;font-size:12.5px;">
            <span class="mut">🏆 Alınan Galibiyet</span>
            <span style="color:#4ade80;font-weight:700;">${match.progress || 0} Win</span>
          </div>
          <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:14px;">
            ${canChat ? `<button type="button" class="btn sm" style="background:#2563eb;flex:1;" onclick="openOrderChat('${escapeHTML(match.id)}', 'customer')">💬 Booster ile Canlı Sohbet</button>` : ''}
            ${getUser() ? '<a href="siparislerim.html" class="btn sm s">📦 Tüm Siparişlerim</a>' : ''}
          </div>
        </div>`;
    }
  }

  function escapeHTML(str) {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, tag => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[tag] || tag));
  }
})();
