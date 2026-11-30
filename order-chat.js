// ═══════════════════════════════════════════════════
// DORUK ELO BOOST — MÜŞTERİ & BOOSTER CANLI SOHBET SİSTEMİ
// Supabase Realtime ile Cihazlar Arası Anlık Mesajlaşma
// ═══════════════════════════════════════════════════

(function() {
  let currentOrderId = null;
  let currentRole = 'customer'; // 'customer' | 'booster'
  let currentOrderObj = null;
  let realtimeChannel = null;
  let renderedIds = new Set();

  function playNotificationSound() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.2);
    } catch (e) {}
  }

  function ensureChatModalDOM() {
    if (document.getElementById('orderChatBackdrop')) return;

    const modalHTML = `
      <div class="order-chat-backdrop" id="orderChatBackdrop">
        <div class="order-chat-box">
          <div class="order-chat-header">
            <div class="order-chat-header-info">
              <div class="order-chat-avatar" id="orderChatAvatar">⚔️</div>
              <div>
                <h4 class="order-chat-title" id="orderChatHeaderTitle">SİPARİŞ SOHBETİ</h4>
                <div class="order-chat-user-badge">
                  <span class="chat-status-dot"></span>
                  <span id="orderChatPartnerName">Canlı Bağlantı</span>
                </div>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;">
              <span id="orderChatRankRoute" style="font-size:12px;color:#cbd5e1;background:rgba(255,255,255,0.08);padding:4px 8px;border-radius:6px;font-weight:600;"></span>
              <button type="button" class="order-chat-close-btn" id="closeOrderChatBtn" title="Kapat">✕</button>
            </div>
          </div>

          <div class="order-chat-quick-bar" id="orderChatQuickBar"></div>
          <div class="order-chat-messages" id="orderChatMessages"></div>

          <form class="order-chat-input-bar" id="orderChatForm">
            <input type="text" id="orderChatInput" placeholder="Mesajınızı buraya yazın..." autocomplete="off" required maxlength="300">
            <button type="submit" id="orderChatSendBtn">Gönder ➤</button>
          </form>
        </div>
      </div>
    `;

    const wrap = document.createElement('div');
    wrap.innerHTML = modalHTML;
    document.body.appendChild(wrap);

    const backdrop = document.getElementById('orderChatBackdrop');
    document.getElementById('closeOrderChatBtn').addEventListener('click', closeOrderChat);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeOrderChat();
    });
    document.getElementById('orderChatForm').addEventListener('submit', handleSendMessage);
  }

  function getCurrentTimeStr() {
    const d = new Date();
    return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
  }

  async function openOrderChat(orderId, requestedRole) {
    ensureChatModalDOM();

    currentOrderId = String(orderId || '#1048');
    if (!currentOrderId.startsWith('#')) currentOrderId = '#' + currentOrderId;

    const boosterAuth = localStorage.getItem('doruk_booster_auth');
    currentRole = requestedRole || (boosterAuth ? 'booster' : 'customer');

    const backdrop = document.getElementById('orderChatBackdrop');
    const headerTitle = document.getElementById('orderChatHeaderTitle');
    const partnerName = document.getElementById('orderChatPartnerName');
    const rankRoute = document.getElementById('orderChatRankRoute');
    const avatar = document.getElementById('orderChatAvatar');
    const container = document.getElementById('orderChatMessages');

    headerTitle.textContent = `SİPARİŞ SOHBETİ ${currentOrderId}`;
    container.innerHTML = '<div style="text-align:center;padding:24px;color:var(--m);font-size:13px;">⏳ Mesajlar yükleniyor...</div>';
    backdrop.classList.add('open');

    // Sipariş bilgisini veritabanından çek
    let order = null;
    if (window.DorukDB && window.DorukDB.isReady()) {
      order = await window.DorukDB.getOrderById(currentOrderId);
    }
    if (!order) {
      try {
        const local = JSON.parse(localStorage.getItem('doruk_orders') || '[]');
        order = local.find(o => o.id && o.id.toLowerCase() === currentOrderId.toLowerCase()) || null;
      } catch (e) {}
    }
    currentOrderObj = order;

    if (order) {
      rankRoute.textContent = `${order.curRank} ➔ ${order.tgtRank}`;
      if (currentRole === 'booster') {
        avatar.textContent = '👤';
        partnerName.innerHTML = `Müşteri: <b>${escapeHTML(order.user)}</b> • Canlı`;
      } else {
        avatar.textContent = '⚔️';
        const bName = order.booster || 'Booster Bekleniyor';
        partnerName.innerHTML = `Booster: <b>${escapeHTML(bName)}</b> • Canlı`;
      }
    } else {
      rankRoute.textContent = 'Canlı Hat';
      partnerName.textContent = currentRole === 'booster' ? 'Müşteri Sohbeti' : 'Yetkili Booster';
    }

    renderQuickReplies();
    await loadAndRenderMessages();

    // Eski kanal varsa kapat ve yeni Realtime kanala abone ol
    if (realtimeChannel && window.DorukDB) {
      window.DorukDB.unsubscribe(realtimeChannel);
      realtimeChannel = null;
    }
    if (window.DorukDB && window.DorukDB.isReady()) {
      realtimeChannel = window.DorukDB.subscribeMessages(currentOrderId, (newMsg) => {
        if (renderedIds.has(newMsg.id)) return;
        appendSingleMessage(newMsg);
        if (newMsg.sender !== currentRole) playNotificationSound();
      });
    }

    document.getElementById('orderChatInput').focus();
  }

  function closeOrderChat() {
    const backdrop = document.getElementById('orderChatBackdrop');
    if (backdrop) backdrop.classList.remove('open');
    if (realtimeChannel && window.DorukDB) {
      window.DorukDB.unsubscribe(realtimeChannel);
      realtimeChannel = null;
    }
  }

  function renderQuickReplies() {
    const bar = document.getElementById('orderChatQuickBar');
    if (!bar) return;
    const replies = currentRole === 'booster'
      ? [
          '🎮 Maça giriyorum!',
          '🔑 2FA Riot kodunu yazar mısın?',
          '🏆 +1 Galibiyet aldık (+26 KP)',
          '👥 Duo lobisine davet gönderdim.',
          '✅ Sipariş tamamlandı, teslim edildi!'
        ]
      : [
          '👍 Kodu telefondan onayladım.',
          '🎮 Daveti aldım, lobideyim.',
          '🕒 Yaklaşık kaç maça biter?',
          '🔥 Eline sağlık harika oynuyorsun!',
          '🔒 Çıkış yaptım, girebilirsin.'
        ];

    bar.innerHTML = replies.map(text =>
      `<button type="button" class="order-chat-quick-btn" onclick="window.sendQuickReply('${text.replace(/'/g, "\\'")}')">${text}</button>`
    ).join('');
  }

  window.sendQuickReply = function(text) {
    const input = document.getElementById('orderChatInput');
    if (input) {
      input.value = text;
      handleSendMessage(new Event('submit'));
    }
  };

  function msgToHTML(m) {
    let cssClass = 'order-msg';
    if (m.sender === 'system') cssClass += ' system';
    else if (m.sender === currentRole) cssClass += ' me';
    else cssClass += ' other';

    const showAuthor = m.sender !== 'system';
    return `
      <div class="${cssClass}">
        ${showAuthor ? `<span class="order-msg-author">${escapeHTML(m.senderName)}</span>` : ''}
        ${escapeHTML(m.text)}
        <span class="order-msg-time">${escapeHTML(m.time || '')}</span>
      </div>
    `;
  }

  async function loadAndRenderMessages() {
    const container = document.getElementById('orderChatMessages');
    if (!container || !currentOrderId) return;

    let msgs = [];
    if (window.DorukDB && window.DorukDB.isReady()) {
      msgs = await window.DorukDB.getMessages(currentOrderId);
    }

    renderedIds = new Set(msgs.map(m => m.id));

    if (msgs.length === 0) {
      container.innerHTML = `
        <div class="order-msg system">
          🛡️ Sipariş ${escapeHTML(currentOrderId)} canlı sohbet hattı hazır. İlk mesajı gönderebilirsiniz!
        </div>
      `;
      return;
    }

    container.innerHTML = msgs.map(msgToHTML).join('');
    container.scrollTop = container.scrollHeight;
  }

  function appendSingleMessage(m) {
    const container = document.getElementById('orderChatMessages');
    if (!container) return;
    if (renderedIds.size === 0) container.innerHTML = '';
    renderedIds.add(m.id);
    const tmp = document.createElement('div');
    tmp.innerHTML = msgToHTML(m).trim();
    container.appendChild(tmp.firstElementChild);
    container.scrollTop = container.scrollHeight;
  }

  async function handleSendMessage(e) {
    if (e && e.preventDefault) e.preventDefault();
    const input = document.getElementById('orderChatInput');
    const text = input.value.trim();
    if (!text || !currentOrderId) return;

    const boosterAuth = localStorage.getItem('doruk_booster_auth');
    const clientUser = (window.DorukAuth && window.DorukAuth.getUser()) || (currentOrderObj ? currentOrderObj.user : 'Müşteri');
    const senderName = currentRole === 'booster'
      ? `${boosterAuth || (currentOrderObj && currentOrderObj.booster) || 'DORUKU'} (Booster)`
      : clientUser;

    input.value = '';

    if (window.DorukDB && window.DorukDB.isReady()) {
      const res = await window.DorukDB.sendMessage({
        orderId: currentOrderId,
        sender: currentRole,
        senderName,
        text
      });
      if (res.ok && res.message && !renderedIds.has(res.message.id)) {
        appendSingleMessage(res.message);
        playNotificationSound();
      }
    } else {
      appendSingleMessage({ id: Date.now(), sender: currentRole, senderName, text, time: getCurrentTimeStr() });
    }
  }

  function escapeHTML(str) {
    if (!str) return '';
    return String(str).replace(/[&<>'"]/g, tag => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[tag] || tag));
  }

  window.openOrderChat = openOrderChat;
  window.closeOrderChat = closeOrderChat;

  document.addEventListener('DOMContentLoaded', ensureChatModalDOM);
  if (document.readyState === 'interactive' || document.readyState === 'complete') {
    ensureChatModalDOM();
  }
})();
