// ═══════════════════════════════════════════════════
// DORUK ELO BOOST — SUPABASE (Sıkılaştırılmış RLS + Güvenli RPC)
// Canlı Veritabanı Katmanı (Frankfurt eu-central-1)
// ═══════════════════════════════════════════════════

(function () {
  const SUPABASE_URL = 'https://oynlfttaqcivfvpxygug.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im95bmxmdHRhcWNpdmZ2cHh5Z3VnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUzNjM3MzAsImV4cCI6MjExMDkzOTczMH0.IqQ6kOfAQLkY_QtkPyO7rtCI5Z_L8gFjLLsMAYyaaPU';
  const STAFF_PIN_KEY = 'doruk_staff_pin';

  const sb = (window.supabase && window.supabase.createClient)
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

  function getStaffPin() {
    return sessionStorage.getItem(STAFF_PIN_KEY) || '';
  }

  function setStaffPin(pin) {
    if (pin) sessionStorage.setItem(STAFF_PIN_KEY, pin);
    else sessionStorage.removeItem(STAFF_PIN_KEY);
  }

  function formatTime(iso) {
    try {
      const d = iso ? new Date(iso) : new Date();
      return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0');
    } catch (e) { return ''; }
  }

  function formatDate(iso) {
    try {
      return iso ? new Date(iso).toLocaleString('tr-TR') : new Date().toLocaleString('tr-TR');
    } catch (e) { return ''; }
  }

  function parsePriceNum(priceStr) {
    const clean = parseInt(String(priceStr || '0').replace(/[^\d]/g, ''), 10);
    return isNaN(clean) ? 0 : clean / 100;
  }

  function toOrder(r) {
    if (!r) return null;
    return {
      id: r.id,
      user: r.customer_name || 'Müşteri',
      riotId: r.riot_id || '',
      riotUser: r.riot_user || '',
      riotPass: r.riot_pass || '',
      curRank: r.cur_rank,
      tgtRank: r.tgt_rank,
      curVal: r.cur_val,
      tgtVal: r.tgt_val,
      isDuo: !!r.is_duo,
      isYayin: !!r.is_yayin,
      isAgent: !!r.is_agent,
      agents: Array.isArray(r.agents) ? r.agents : [],
      isOffline: r.is_offline !== false,
      isExpress: !!r.is_express,
      preferredBooster: r.preferred_booster || null,
      paymentMethod: r.payment_method || 'HAVALE',
      contact: r.contact || 'Belirtilmedi',
      notes: r.notes || '',
      price: r.price || '',
      priceNum: Number(r.price_num || 0),
      time: r.est_time || '1 - 2 Gün',
      date: formatDate(r.created_at),
      status: r.status || 'bekliyor',
      progress: Number(r.progress || 0),
      booster: r.booster_name || null,
      reviewed: !!r.reviewed,
      rating: r.rating || null
    };
  }

  function toDbOrder(o, customerId) {
    return {
      id: o.id,
      customer_id: customerId || null,
      customer_name: o.user,
      riot_id: o.riotId,
      riot_user: o.riotUser,
      riot_pass: o.riotPass,
      cur_rank: o.curRank,
      tgt_rank: o.tgtRank,
      cur_val: o.curVal || null,
      tgt_val: o.tgtVal || null,
      is_duo: !!o.isDuo,
      is_yayin: !!o.isYayin,
      is_agent: !!o.isAgent,
      agents: Array.isArray(o.agents) ? o.agents : [],
      is_offline: o.isOffline !== false,
      is_express: !!o.isExpress,
      preferred_booster: o.preferredBooster || null,
      payment_method: o.paymentMethod || 'HAVALE',
      contact: o.contact || null,
      notes: o.notes || null,
      price: o.price,
      price_num: parsePriceNum(o.price),
      est_time: o.time || '1 - 2 Gün',
      status: o.status || 'bekliyor',
      progress: Number(o.progress || 0),
      booster_name: o.booster || null,
      reviewed: !!o.reviewed,
      rating: o.rating || null
    };
  }

  // ═══ AUTH ═══
  async function signUp({ username, email, password }) {
    if (!sb) return { ok: false, error: 'Veritabanı bağlantısı kurulamadı.' };

    const { data: takenEmail } = await sb.rpc('get_email_for_login', { p_username: username });
    if (takenEmail) {
      return { ok: false, error: 'Bu kullanıcı adı zaten alınmış. Lütfen başka bir ad seçin.' };
    }

    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: { data: { username } }
    });
    if (error) return { ok: false, error: translateAuthError(error.message) };

    const uid = data.user && data.user.id;
    if (uid) {
      await sb.from('profiles').upsert({ id: uid, username, email, role: 'customer' });
    }
    return { ok: true, username, userId: uid };
  }

  async function signIn({ identifier, password }) {
    if (!sb) return { ok: false, error: 'Veritabanı bağlantısı kurulamadı.' };

    let email = identifier.trim();
    let username = email;

    if (!email.includes('@')) {
      const { data: resolvedEmail } = await sb.rpc('get_email_for_login', { p_username: email });
      if (!resolvedEmail) {
        return { ok: false, error: 'Bu kullanıcı adıyla kayıtlı hesap bulunamadı.' };
      }
      email = resolvedEmail;
    }

    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error) return { ok: false, error: translateAuthError(error.message) };

    if (data.user) {
      const { data: prof } = await sb
        .from('profiles')
        .select('username')
        .eq('id', data.user.id)
        .maybeSingle();
      username = (prof && prof.username) || (data.user.user_metadata && data.user.user_metadata.username) || email.split('@')[0];
    }

    return { ok: true, username, userId: data.user && data.user.id };
  }

  async function signOut() {
    if (!sb) return;
    try { await sb.auth.signOut(); } catch (e) {}
  }

  async function resetPassword(email) {
    if (!sb) return { ok: false, error: 'Bağlantı yok.' };
    const { error } = await sb.auth.resetPasswordForEmail(email);
    if (error) return { ok: false, error: translateAuthError(error.message) };
    return { ok: true };
  }

  async function getCurrentProfile() {
    if (!sb) return null;
    try {
      const { data: uData } = await sb.auth.getUser();
      const user = uData && uData.user;
      if (!user) return null;
      const { data: prof } = await sb
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();
      return {
        id: user.id,
        email: user.email,
        username: (prof && prof.username) || (user.user_metadata && user.user_metadata.username) || user.email.split('@')[0],
        role: (prof && prof.role) || 'customer',
        createdAt: formatDate((prof && prof.created_at) || user.created_at)
      };
    } catch (e) { return null; }
  }

  async function changePassword(newPassword) {
    if (!sb) return { ok: false, error: 'Veritabanı bağlantısı yok.' };
    const { error } = await sb.auth.updateUser({ password: newPassword });
    if (error) return { ok: false, error: translateAuthError(error.message) };
    return { ok: true };
  }

  function translateAuthError(msg) {
    const m = String(msg || '').toLowerCase();
    if (m.includes('invalid login credentials')) return 'Kullanıcı adı/e-posta veya şifre hatalı.';
    if (m.includes('already registered')) return 'Bu e-posta adresi zaten kayıtlı.';
    if (m.includes('password should be at least')) return 'Şifre en az 6 karakter olmalıdır.';
    if (m.includes('invalid email')) return 'Geçerli bir e-posta adresi girin.';
    return msg || 'Bir hata oluştu.';
  }

  // ═══ SİPARİŞLER (RLS KORUMALI) ═══
  // Yetkili Booster / Admin için tüm siparişler (PIN gerektirir)
  async function getOrders() {
    if (!sb) return [];
    const pin = getStaffPin();
    if (!pin) return [];
    const { data, error } = await sb.rpc('staff_get_orders', { p_pin: pin });
    if (error) { console.error('staff_get_orders:', error); return []; }
    return (data || []).map(toOrder);
  }

  // Müşterinin sadece KENDİ siparişleri (RLS: customer_id = auth.uid())
  async function getCustomerOrders(username) {
    if (!sb || !username) return [];
    const { data, error } = await sb
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) { console.error('getCustomerOrders:', error); return []; }
    return (data || []).map(toOrder);
  }

  // Herkese açık güvenli sipariş takip (şifre/iletişim DÖNMEZ)
  async function getOrderById(orderId) {
    if (!sb || !orderId) return null;
    const cleanId = String(orderId).startsWith('#') ? String(orderId) : '#' + orderId;
    const { data, error } = await sb.rpc('track_order_public', { p_order_id: cleanId });
    if (error || !data || !data.length) return null;
    return toOrder(data[0]);
  }

  // Canlı bildirim bandı için maskeli son siparişler (şifre/özel veri DÖNMEZ)
  async function getRecentPublicActivity() {
    if (!sb) return [];
    const { data, error } = await sb.rpc('get_recent_activity_public');
    if (error) return [];
    return (data || []).map(toOrder);
  }

  async function createOrder(orderObj) {
    if (!sb) return { ok: false, error: 'Veritabanı bağlantısı yok.' };
    let uid = null;
    try {
      const { data: u } = await sb.auth.getUser();
      uid = u && u.user ? u.user.id : null;
    } catch (e) {}

    if (!uid) {
      return { ok: false, error: 'Oturum süreniz dolmuş olabilir. Lütfen tekrar giriş yapın.' };
    }

    const row = toDbOrder(orderObj, uid);
    const { data, error } = await sb.from('orders').insert(row).select().single();
    if (error) {
      console.error('createOrder:', error);
      return { ok: false, error: error.message };
    }
    return { ok: true, order: toOrder(data) };
  }

  async function updateOrder(orderId, patch) {
    if (!sb) return { ok: false };
    const pin = getStaffPin();
    if (pin) {
      const { error } = await sb.rpc('staff_update_order', {
        p_pin: pin,
        p_order_id: orderId,
        p_status: 'status' in patch ? patch.status : null,
        p_progress: 'progress' in patch ? patch.progress : null,
        p_booster: 'booster' in patch ? patch.booster : '__KEEP__'
      });
      if (error) { console.error('staff_update_order:', error); return { ok: false, error: error.message }; }
      return { ok: true };
    }
    // Müşteri kendi siparişinde sadece reviewed/rating günceller
    const dbPatch = {};
    if ('reviewed' in patch) dbPatch.reviewed = patch.reviewed;
    if ('rating' in patch) dbPatch.rating = patch.rating;
    const { error } = await sb.from('orders').update(dbPatch).eq('id', orderId);
    if (error) { console.error('updateOrder:', error); return { ok: false, error: error.message }; }
    return { ok: true };
  }

  async function deleteOrder(orderId) {
    if (!sb) return { ok: false };
    const { error } = await sb.rpc('staff_delete_order', { p_pin: getStaffPin(), p_order_id: orderId });
    if (error) { console.error('staff_delete_order:', error); return { ok: false, error: error.message }; }
    return { ok: true };
  }

  function subscribeOrders(onChange) {
    if (!sb) return null;
    const ch = sb
      .channel('doruk-orders-live-' + Math.random().toString(36).slice(2, 7))
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        onChange && onChange();
      })
      .subscribe();
    return ch;
  }

  // ═══ CANLI SOHBET MESAJLARI ═══
  async function getMessages(orderId) {
    if (!sb || !orderId) return [];
    const { data, error } = await sb
      .from('order_messages')
      .select('*')
      .eq('order_id', orderId)
      .order('created_at', { ascending: true });
    if (error) { console.error('getMessages:', error); return []; }
    return (data || []).map(m => ({
      id: m.id,
      sender: m.sender_role,
      senderName: m.sender_name,
      text: m.message,
      time: formatTime(m.created_at)
    }));
  }

  async function sendMessage({ orderId, sender, senderName, text }) {
    if (!sb || !orderId || !text) return { ok: false };
    const { data, error } = await sb
      .from('order_messages')
      .insert({
        order_id: orderId,
        sender_role: sender,
        sender_name: senderName,
        message: text
      })
      .select()
      .single();
    if (error) { console.error('sendMessage:', error); return { ok: false, error: error.message }; }
    return {
      ok: true,
      message: {
        id: data.id,
        sender: data.sender_role,
        senderName: data.sender_name,
        text: data.message,
        time: formatTime(data.created_at)
      }
    };
  }

  function subscribeMessages(orderId, onNewMsg) {
    if (!sb || !orderId) return null;
    const ch = sb
      .channel('doruk-chat-' + orderId.replace('#', '') + '-' + Math.random().toString(36).slice(2, 6))
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'order_messages', filter: `order_id=eq.${orderId}` },
        (payload) => {
          const m = payload.new;
          if (!m) return;
          onNewMsg && onNewMsg({
            id: m.id,
            sender: m.sender_role,
            senderName: m.sender_name,
            text: m.message,
            time: formatTime(m.created_at)
          });
        }
      )
      .subscribe();
    return ch;
  }

  function unsubscribe(channel) {
    if (sb && channel) {
      try { sb.removeChannel(channel); } catch (e) {}
    }
  }

  // ═══ YORUMLAR (REVIEWS) ═══
  async function getReviews() {
    if (!sb) return [];
    const { data, error } = await sb
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30);
    if (error) { console.error('getReviews:', error); return []; }
    return (data || []).map(r => ({
      id: r.id,
      orderId: r.order_id,
      user: r.customer_name,
      booster: r.booster_name,
      route: r.route,
      rating: r.rating,
      text: r.comment,
      date: formatDate(r.created_at)
    }));
  }

  async function addReview({ orderId, user, booster, route, rating, text }) {
    if (!sb) return { ok: false };
    const { error } = await sb.from('reviews').insert({
      order_id: orderId,
      customer_name: user,
      booster_name: booster,
      route: route,
      rating: rating,
      comment: text
    });
    if (error) { console.error('addReview:', error); return { ok: false, error: error.message }; }
    await updateOrder(orderId, { reviewed: true, rating });
    return { ok: true };
  }

  async function deleteReview(reviewId) {
    if (!sb) return { ok: false };
    const { error } = await sb.rpc('staff_delete_review', { p_pin: getStaffPin(), p_id: reviewId });
    if (error) { console.error('staff_delete_review:', error); return { ok: false, error: error.message }; }
    return { ok: true };
  }

  // ═══ ÇEKİM TALEPLERİ (SADECE PIN İLE) ═══
  async function getAllWithdrawals() {
    if (!sb) return [];
    const { data, error } = await sb.rpc('staff_get_withdrawals', { p_pin: getStaffPin() });
    if (error) { console.error('staff_get_withdrawals:', error); return []; }
    return data || [];
  }

  async function getWithdrawals(boosterName) {
    const all = await getAllWithdrawals();
    if (!boosterName) return all;
    return all.filter(w => w.booster_name && w.booster_name.toUpperCase() === boosterName.toUpperCase());
  }

  async function createWithdrawal({ boosterName, method, amount, accountInfo }) {
    if (!sb) return { ok: false };
    const { error } = await sb.rpc('staff_create_withdrawal', {
      p_pin: getStaffPin(),
      p_booster: boosterName,
      p_method: method,
      p_amount: amount,
      p_account: accountInfo
    });
    if (error) { console.error('staff_create_withdrawal:', error); return { ok: false, error: error.message }; }
    return { ok: true };
  }

  async function updateWithdrawalStatus(id, status) {
    if (!sb) return { ok: false };
    const { error } = await sb.rpc('staff_mark_withdrawal_paid', {
      p_pin: getStaffPin(),
      p_id: id,
      p_status: status
    });
    if (error) { console.error('staff_mark_withdrawal_paid:', error); return { ok: false, error: error.message }; }
    return { ok: true };
  }

  // ═══ İLETİŞİM FORMU ═══
  async function sendContactMessage({ name, contact, topic, message }) {
    if (!sb) return { ok: false, error: 'Veritabanı bağlantısı yok.' };
    const { error } = await sb.from('contact_messages').insert({ name, contact, topic, message });
    if (error) { console.error('sendContactMessage:', error); return { ok: false, error: error.message }; }
    return { ok: true };
  }

  async function getAllContactMessages() {
    if (!sb) return [];
    const { data, error } = await sb.rpc('staff_get_contacts', { p_pin: getStaffPin() });
    if (error) { console.error('staff_get_contacts:', error); return []; }
    return data || [];
  }

  async function deleteContactMessage(msgId) {
    if (!sb) return { ok: false };
    const { error } = await sb.rpc('staff_delete_contact', { p_pin: getStaffPin(), p_id: msgId });
    if (error) { console.error('staff_delete_contact:', error); return { ok: false, error: error.message }; }
    return { ok: true };
  }

  // ═══ ÜYELİKLER (SADECE ADMIN PIN İLE) ═══
  async function getAllProfiles() {
    if (!sb) return [];
    const { data, error } = await sb.rpc('staff_get_profiles', { p_pin: getStaffPin() });
    if (error) { console.error('staff_get_profiles:', error); return []; }
    return data || [];
  }

  // ═══ SUNUCU TARAFLI PIN DOĞRULAMA ═══
  async function verifyBoosterPin(pin) {
    if (!sb) return false;
    const { data, error } = await sb.rpc('verify_booster_pin', { input_pin: pin });
    if (error) { console.error('verifyBoosterPin:', error); return false; }
    if (data === true) {
      setStaffPin(pin);
      return true;
    }
    return false;
  }

  window.DorukDB = {
    client: sb,
    isReady: () => !!sb,
    getStaffPin,
    setStaffPin,
    signUp,
    signIn,
    signOut,
    resetPassword,
    getCurrentProfile,
    changePassword,
    getOrders,
    getCustomerOrders,
    getOrderById,
    getRecentPublicActivity,
    createOrder,
    updateOrder,
    deleteOrder,
    subscribeOrders,
    getMessages,
    sendMessage,
    subscribeMessages,
    unsubscribe,
    getReviews,
    addReview,
    deleteReview,
    getWithdrawals,
    getAllWithdrawals,
    createWithdrawal,
    updateWithdrawalStatus,
    sendContactMessage,
    getAllContactMessages,
    deleteContactMessage,
    getAllProfiles,
    verifyBoosterPin
  };
})();
