// ═══════════════════════════════════════════════════
// DORUK ELO BOOST — SİTE İÇİ CANLI DESTEK SİSTEMİ
// & CANLI SİPARİŞ / AKTİVİTE BİLDİRİMLERİ (LIVE FOMO)
// ═══════════════════════════════════════════════════

(function() {
  // Chat Widget HTML
  const chatHTML = `
    <!-- Canlı Destek Butonu -->
    <button class="chat-toggle-btn" id="chatToggleBtn" aria-label="Canlı Destek">
      <span class="chat-status-dot"></span>
      <span style="font-size:16px;">💬</span>
      <span class="chat-btn-text">Canlı Destek</span>
    </button>

    <!-- Canlı Destek Sohbet Penceresi -->
    <div class="chat-modal" id="chatModal" role="dialog" aria-hidden="true">
      <div class="chat-header">
        <div class="chat-header-info">
          <div class="chat-agent-avatar">D</div>
          <div>
            <h4 class="chat-header-title">DORUK DESTEK EKİBİ</h4>
            <div class="chat-header-sub">
              <span class="chat-status-dot"></span>
              <span>Çevrimiçi • Anlık Yanıt</span>
            </div>
          </div>
        </div>
        <button class="chat-close-btn" id="chatCloseBtn" title="Kapat">✕</button>
      </div>

      <div class="chat-messages" id="chatMessages">
        <div class="chat-msg bot">
          Selam! 🎮 <b>Doruk Elo Boost</b> canlı desteğe hoş geldin. Discord'a gerek kalmadan tüm sorularını doğrudan buradan sorabilirsin. Nasıl yardımcı olabilirim?
          <span class="chat-msg-time">${getCurrentTime()}</span>
        </div>
      </div>

      <div class="chat-typing" id="chatTyping">
        <span>Temsilci yazıyor...</span>
      </div>

      <form class="chat-input-bar" id="chatForm">
        <input type="text" id="chatInput" placeholder="Mesajınızı buraya yazın..." maxlength="250" autocomplete="off" required>
        <button type="submit" id="chatSendBtn" title="Gönder">➤</button>
      </form>
    </div>

    <!-- Canlı Satış / Aktivite Toast Bildirimi (FOMO) -->
    <div class="live-fomo-toast" id="liveFomoToast">
      <span class="fomo-icon" id="fomoIcon">🎮</span>
      <div class="fomo-text">
        <b id="fomoTitle">Yeni Sipariş Alındı!</b>
        <div id="fomoDesc">Eren T. (Gümüş 2 ➔ Platin 1)</div>
        <span class="fomo-time" id="fomoTime">3 dakika önce</span>
      </div>
      <button type="button" class="fomo-close" id="fomoCloseBtn" title="Kapat">✕</button>
    </div>
  `;

  // Sayfa yüklendiğinde chat ve bildirimleri ekle
  document.addEventListener('DOMContentLoaded', initChatAndToast);
  if (document.readyState === 'interactive' || document.readyState === 'complete') {
    initChatAndToast();
  }

  function initChatAndToast() {
    if (document.getElementById('chatToggleBtn')) return; // Zaten eklendiyse tekrar ekleme

    const wrap = document.createElement('div');
    wrap.innerHTML = chatHTML;
    document.body.appendChild(wrap);

    const toggleBtn = document.getElementById('chatToggleBtn');
    const modal = document.getElementById('chatModal');
    const closeBtn = document.getElementById('chatCloseBtn');
    const form = document.getElementById('chatForm');
    const input = document.getElementById('chatInput');
    const messages = document.getElementById('chatMessages');
    const typing = document.getElementById('chatTyping');

    function openChat() {
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      input.focus();
    }

    function closeChat() {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    }

    toggleBtn.addEventListener('click', () => {
      if (modal.classList.contains('open')) {
        closeChat();
      } else {
        openChat();
      }
    });

    closeBtn.addEventListener('click', closeChat);

    // Global erişim (İletişim sayfasındaki butonlar için)
    window.openLiveChat = openChat;

    // Form Gönderme
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;

      // Kullanıcı mesajı ekle
      appendMessage(text, 'user');
      input.value = '';

      // Bot yanıt simülasyonu
      typing.classList.add('show');
      messages.scrollTop = messages.scrollHeight;

      setTimeout(() => {
        typing.classList.remove('show');
        const reply = generateBotReply(text);
        appendMessage(reply, 'bot');
      }, 900);
    });

    function appendMessage(text, sender) {
      const msgDiv = document.createElement('div');
      msgDiv.className = `chat-msg ${sender}`;
      msgDiv.innerHTML = `
        ${escapeHTML(text)}
        <span class="chat-msg-time">${getCurrentTime()}</span>
      `;
      messages.appendChild(msgDiv);
      messages.scrollTop = messages.scrollHeight;
    }

    // ═══ CANLI AKTİVİTE / FOMO BİLDİRİM MOTORU ═══
    initLiveFomo();
  }

  async function initLiveFomo() {
    const toast = document.getElementById('liveFomoToast');
    const iconEl = document.getElementById('fomoIcon');
    const titleEl = document.getElementById('fomoTitle');
    const descEl = document.getElementById('fomoDesc');
    const timeEl = document.getElementById('fomoTime');
    const closeBtn = document.getElementById('fomoCloseBtn');

    if (!toast || !window.DorukDB || !window.DorukDB.isReady()) return;

    // Siparişlerim / Hesabım / Panel sayfalarında başka müşterilerin aktivitesini gösterme (kafa karışıklığını önler)
    const page = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
    if (['siparislerim.html', 'hesabim.html', 'booster-panel.html', 'admin.html', 'tesekkur.html'].includes(page)) return;

    closeBtn.addEventListener('click', () => {
      toast.classList.remove('show');
    });

    // Sadece veritabanındaki GERÇEK siparişleri güvenli RPC ile göster (özel veri/şifre çekilmez)
    const realOrders = window.DorukDB.getRecentPublicActivity
      ? await window.DorukDB.getRecentPublicActivity()
      : [];
    if (!realOrders || realOrders.length === 0) return;

    const maskName = (n) => {
      const s = String(n || 'Oyuncu');
      return s.length <= 3 ? s[0] + '***' : s.slice(0, 3) + '***';
    };

    const events = realOrders.slice(0, 8).map(o => {
      if (o.status === 'tamamlandi') {
        return { icon: '🏆', title: 'Son Tamamlanan Boost', desc: `${maskName(o.user)} • ${o.curRank} ➔ ${o.tgtRank} teslim edildi`, time: o.date || 'Yakın zamanda' };
      }
      if (o.status === 'aktif') {
        return { icon: '⚔️', title: 'Canlı Boost Hareketi', desc: `${maskName(o.user)} • ${o.curRank} ➔ ${o.tgtRank}`, time: `${o.booster || 'Radyant Booster'} • ${o.progress || 0} Win` };
      }
      return { icon: '🎮', title: 'Canlı Sipariş Akışı', desc: `${maskName(o.user)} yeni ${o.curRank} ➔ ${o.tgtRank} talebi oluşturdu`, time: o.date || 'Az önce' };
    });

    let eventIdx = 0;

    function showNextEvent() {
      const ev = events[eventIdx];
      iconEl.textContent = ev.icon;
      titleEl.textContent = ev.title;
      descEl.textContent = ev.desc;
      timeEl.textContent = ev.time;

      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 5000);
      eventIdx = (eventIdx + 1) % events.length;
    }

    setTimeout(() => {
      showNextEvent();
      if (events.length > 1) setInterval(showNextEvent, 18000);
    }, 5000);
  }

  function getCurrentTime() {
    const now = new Date();
    return now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
  }

  function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag));
  }

  // Akıllı Yanıt Motoru
  function generateBotReply(userMsg) {
    const msg = userMsg.toLowerCase();

    if (msg.includes('fiyat') || msg.includes('ne kadar') || msg.includes('kaç tl') || msg.includes('ücret')) {
      return "Fiyatlar rütbe aralığına göre belirlenir. 'Fiyatlar & Sipariş' sayfamızdan tam rütbeni seçerek anlık toplam tutarı hesaplayabilirsin!";
    }
    if (msg.includes('güven') || msg.includes('ban') || msg.includes('ceza') || msg.includes('risk')) {
      return "İçiniz tamamen rahat olsun. Tüm maçlar yerel IP koruması ve çevrimdışı modda, tamamen bilek gücüyle oynanır. Sıfır 3. parti yazılım garantimiz var!";
    }
    if (msg.includes('duo') || msg.includes('birlikte') || msg.includes('beraber')) {
      return "Evet! Duo Boost seçeneğimiz ile hesap şifrenizi vermeden doğrudan booster oyuncumuzla aynı grupta girip rank kasabilirsiniz (+%20 farkla).";
    }
    if (msg.includes('ne zaman') || msg.includes('süre') || msg.includes('kaç gün') || msg.includes('hızlı')) {
      return "Sipariş verildikten sonra ortalama 15-30 dakika içinde müsait olan Radyant booster'ımıza atanır ve maçlara başlanır. Çoğu sipariş 1-2 günde biter.";
    }
    if (msg.includes('takip') || msg.includes('nerede') || msg.includes('siparişim')) {
      return "Navigasyondaki '🔍 Siparişim Nerede?' butonuna basarak sipariş kodunuzu girebilir ve maç durumunu anlık takip edebilirsiniz!";
    }
    if (msg.includes('selam') || msg.includes('merhaba') || msg.includes('sa') || msg.includes('hey')) {
      return "Aleykümselam! Hoş geldin kanka, şu an aktif bir operatörümüz hattadır. Hangi kümeden hangi kümeye boost düşünüyorsun?";
    }
    if (msg.includes('sipariş') || msg.includes('nasıl') || msg.includes('alabilirim')) {
      return "Sipariş sayfamızdan mevcut ve hedef rütbeni seçip formu doldurman yeterli! Talebin düştüğü an bu sohbetten veya sistemden anlık bildirim alırsın.";
    }

    return "Ben otomatik destek asistanıyım. Aktif siparişin varsa 'Siparişlerim' sayfasından booster'ınla birebir canlı konuşabilir, diğer tüm konular için 'Üyelik & İletişim' formundan veya dorukulas@hotmail.com.tr adresinden bize yazabilirsin!";
  }
})();
