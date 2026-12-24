// ═══════════ DELIVERY HUB LOGIC (LIVE BACKEND) ═══════════
const _DH_TIME_SURCHARGES = { asap: 5, '1hr': 3, '2hr': 2, sameday: 1, nextday: 0 };
const _DH_SL = {
  pending: 'Pending Dispatch',
  assigned: 'Driver Assigned',
  picked_up: 'Picked Up',
  in_transit: 'In Transit',
  delivered: 'Delivered',
  cancelled: 'Cancelled'
};
let _dhQuoteTimer = null;
let _dhAdminFilter = 'all';
let _dhAdminData = null;

function _dhEsc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function _dhZip(s) {
  const m = String(s || '').match(/\b(\d{5})\b/);
  return m ? m[1] : null;
}

function _dhGetRecentCodes() {
  try {
    const raw = JSON.parse(localStorage.getItem('bzr_dh_recent_codes') || '[]');
    return Array.isArray(raw) ? raw.filter(Boolean).slice(0, 8) : [];
  } catch (_) {
    return [];
  }
}

function _dhSaveRecentCode(code) {
  if (!code) return;
  const clean = String(code).trim().toUpperCase();
  const next = [clean, ..._dhGetRecentCodes().filter(c => c !== clean)].slice(0, 8);
  try { localStorage.setItem('bzr_dh_recent_codes', JSON.stringify(next)); } catch (_) {}
}

function _dhPrefillSignedInUser() {
  try {
    const u = JSON.parse(localStorage.getItem('bzrCurrentUser') || 'null');
    if (!u) return;
    const fullName = [u.firstName, u.lastName].filter(Boolean).join(' ').trim() || u.name || '';
    const nmEl = document.getElementById('dhBookName');
    const emEl = document.getElementById('dhBookEmail');
    const trEmEl = document.getElementById('dhCustEmail');
    if (nmEl && !nmEl.value && fullName) nmEl.value = fullName;
    if (emEl && !emEl.value && u.email) emEl.value = u.email;
    if (trEmEl && !trEmEl.value && u.email) trEmEl.value = u.email;
  } catch (_) {}
}

function openDeliveryHub(initialTab) {
  document.getElementById('deliveryHubOverlay').style.display = 'block';
  document.body.style.overflow = 'hidden';
  _dhPrefillSignedInUser();
  _dhCalcFee();
  const tabName = initialTab || 'book';
  const tabBtn = document.querySelector('#deliveryHubOverlay .tab-' + tabName);
  _dhTab(tabName, tabBtn);
}

function closeDeliveryHub() {
  document.getElementById('deliveryHubOverlay').style.display = 'none';
  document.body.style.overflow = '';
}

function _dhTab(id, el) {
  document.querySelectorAll('#deliveryHubOverlay .dh-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('#deliveryHubOverlay .dh-tab').forEach(t => t.classList.remove('active'));
  const panel = document.getElementById('dh-' + id);
  if (panel) panel.classList.add('active');
  if (el) el.classList.add('active');
  if (id === 'bookings') _dhLoadRecentBookings();
  else if (id === 'driver') _dhRefreshDriverState();
  else if (id === 'admin') _dhRefreshAdminState();
}

function _dhCalcFee() {
  const pickup = document.getElementById('dhBookPickup')?.value || '';
  const delivery = document.getElementById('dhBookAddr')?.value || '';
  const time = document.getElementById('dhBookTime')?.value || 'asap';
  const fEl = document.getElementById('dhBookFee');
  const dEl = document.getElementById('dhBookDist');
  const wEl = document.getElementById('dhBookWarn');

  const baseEst = Math.max(5.99, 3.99 + 2.50 + (_DH_TIME_SURCHARGES[time] ?? 5));
  if (fEl) fEl.textContent = '$' + baseEst.toFixed(2);
  if (wEl) { wEl.style.display = 'none'; wEl.textContent = ''; }

  const pA = _dhZip(pickup);
  const pB = _dhZip(delivery);
  if (!pA || !pB) {
    if (dEl) dEl.textContent = (pA || pB) ? '📍 Enter both 5-digit ZIP codes for exact route miles' : '📍 Enter pickup & delivery 5-digit ZIP codes';
    return;
  }

  if (dEl) dEl.textContent = 'Calculating distance for ' + pA + ' → ' + pB + '…';
  clearTimeout(_dhQuoteTimer);
  _dhQuoteTimer = setTimeout(async () => {
    try {
      const qs = new URLSearchParams({ action: 'courier_quote', pickup, delivery, time });
      const r = await fetch('/api/delivery-estimate?' + qs.toString(), { credentials: 'same-origin' });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) {
        if (fEl) fEl.textContent = '$' + Number(d.deliveryFee || baseEst).toFixed(2);
        if (dEl) dEl.textContent = '📍 ' + (d.routeSummary || `${pA} → ${pB}`);
        if (wEl && d.warning) {
          wEl.textContent = '⚠️ ' + d.warning;
          wEl.style.display = 'block';
        }
      }
    } catch (_) {}
  }, 260);
}

async function _dhPlaceOrder() {
  const btn = document.getElementById('dhBookSubmitBtn');
  const payload = {
    action: 'courier_book',
    storeName: (document.getElementById('dhBookStore')?.value || '').trim(),
    pickupAddress: (document.getElementById('dhBookPickup')?.value || '').trim(),
    items: (document.getElementById('dhBookItems')?.value || '').trim(),
    customerName: (document.getElementById('dhBookName')?.value || '').trim(),
    customerEmail: (document.getElementById('dhBookEmail')?.value || '').trim(),
    deliveryAddress: (document.getElementById('dhBookAddr')?.value || '').trim(),
    customerPhone: (document.getElementById('dhBookPhone')?.value || '').trim(),
    preferredTime: document.getElementById('dhBookTime')?.value || 'asap',
    specialInstructions: (document.getElementById('dhBookNotes')?.value || '').trim()
  };

  if (!payload.storeName || !payload.pickupAddress || !payload.items || !payload.customerName || !payload.deliveryAddress || !payload.customerPhone) {
    return _dhToast('Please fill in Store, Pickup Address, Items, Name, Delivery Address, and Phone.', '#b9382c');
  }

  if (btn) { btn.disabled = true; btn.textContent = 'Submitting Booking…'; }
  try {
    const r = await fetch('/api/delivery-estimate', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok || !d.booking) {
      return _dhToast(d.error || 'Could not create booking.', '#b9382c');
    }
    const b = d.booking;
    _dhSaveRecentCode(b.bookingCode);
    const confirmCard = document.getElementById('dhBookConfirmCard');
    if (confirmCard) {
      confirmCard.style.display = 'block';
      confirmCard.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
          <strong style="color:#3f6b54;font-size:15px">✅ Booking Confirmed: ${_dhEsc(b.bookingCode)}</strong>
          <span class="dh-badge" style="background:rgba(63,107,84,.15);color:#3f6b54">$${Number(b.deliveryFee).toFixed(2)}</span>
        </div>
        <p style="font-size:12px;color:#57534e;margin:0 0 10px">
          <strong>${_dhEsc(b.storeName)}</strong> → ${_dhEsc(b.deliveryAddress)}
          ${b.routeSummary ? `<br><span style="color:#b85c38">${_dhEsc(b.routeSummary)}</span>` : ''}
          ${d.customerNotified ? `<br>Receipt emailed to <strong>${_dhEsc(b.customerEmail)}</strong>.` : ''}
        </p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="dh-btn dh-btn-primary" onclick="_dhStartStripePay('${_dhEsc(b.bookingCode)}')">Pay $${Number(b.deliveryFee).toFixed(2)} with Stripe</button>
          <button class="dh-btn dh-btn-outline" onclick="_dhTrackSpecific('${_dhEsc(b.bookingCode)}')">Track This Delivery</button>
        </div>
      `;
      confirmCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    _dhToast('✅ Booking ' + b.bookingCode + ' saved!', '#3f6b54');
  } catch (_) {
    _dhToast('Network error submitting booking.', '#b9382c');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Book Delivery'; }
  }
}

function _dhTrackSpecific(code) {
  const input = document.getElementById('dhCustOrder');
  if (input) input.value = code;
  _dhTab('bookings', document.querySelector('#deliveryHubOverlay .tab-bookings'));
  _dhTrack();
}

async function _dhLoadRecentBookings() {
  const container = document.getElementById('dhTrackResults');
  const oid = (document.getElementById('dhCustOrder')?.value || '').trim();
  const em = (document.getElementById('dhCustEmail')?.value || '').trim();
  const ph = (document.getElementById('dhCustPhone')?.value || '').trim();
  const nm = (document.getElementById('dhCustName')?.value || '').trim();
  if (oid || em || ph || nm) {
    return _dhTrack();
  }
  const codes = _dhGetRecentCodes();
  if (codes.length === 0) {
    if (container) container.innerHTML = '<div style="text-align:center;padding:30px;color:#6b655e;font-size:13px">Enter a confirmation number, email, phone, or name above to view live bookings.</div>';
    return;
  }
  if (container) container.innerHTML = '<div style="text-align:center;padding:24px;color:#6b655e;font-size:13px">Loading your recent bookings…</div>';
  try {
    const results = await Promise.all(codes.slice(0, 5).map(async c => {
      const r = await fetch('/api/delivery-estimate?action=courier_track&bookingCode=' + encodeURIComponent(c), { credentials: 'same-origin' });
      const d = await r.json().catch(() => ({}));
      return (r.ok && d.ok && Array.isArray(d.bookings)) ? d.bookings : [];
    }));
    const flat = [];
    const seen = new Set();
    for (const arr of results) {
      for (const b of arr) {
        if (!seen.has(b.bookingCode)) {
          seen.add(b.bookingCode);
          flat.push(b);
        }
      }
    }
    _dhRenderBookingCards(flat);
  } catch (_) {
    if (container) container.innerHTML = '<div style="text-align:center;padding:24px;color:#b9382c">Unable to load bookings right now.</div>';
  }
}

async function _dhTrack() {
  const bookingCode = (document.getElementById('dhCustOrder')?.value || '').trim();
  const email = (document.getElementById('dhCustEmail')?.value || '').trim();
  const phone = (document.getElementById('dhCustPhone')?.value || '').trim();
  const name = (document.getElementById('dhCustName')?.value || '').trim();
  const container = document.getElementById('dhTrackResults');

  if (!bookingCode && !email && phone.replace(/\D/g, '').length < 7 && name.length < 3) {
    return _dhToast('Enter a confirmation code, email, phone (7+ digits), or full name.', '#b9382c');
  }

  const btn = document.getElementById('dhTrackBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Searching…'; }
  try {
    const qs = new URLSearchParams({ action: 'courier_track', bookingCode, email, phone, name });
    const r = await fetch('/api/delivery-estimate?' + qs.toString(), { credentials: 'same-origin' });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) {
      if (container) container.innerHTML = `<div style="text-align:center;padding:24px;color:#b9382c">${_dhEsc(d.error || 'Search failed.')}</div>`;
      return;
    }
    _dhRenderBookingCards(d.bookings || []);
  } catch (_) {
    if (container) container.innerHTML = '<div style="text-align:center;padding:24px;color:#b9382c">Network error tracking delivery.</div>';
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Track My Delivery'; }
  }
}

function _dhRenderBookingCards(list) {
  const el = document.getElementById('dhTrackResults');
  if (!el) return;
  if (!Array.isArray(list) || list.length === 0) {
    el.innerHTML = '<div style="text-align:center;padding:36px;color:#6b655e">No matching courier bookings found.</div>';
    return;
  }

  const stepsOrder = ['pending', 'assigned', 'picked_up', 'in_transit', 'delivered'];
  el.innerHTML = list.map(o => {
    const st = o.status || 'pending';
    const stepIdx = stepsOrder.indexOf(st);
    const createdStr = o.createdAt ? new Date(o.createdAt).toLocaleString() : '';
    const payBadge = o.paymentStatus === 'paid_stripe'
      ? '<span class="dh-badge" style="background:rgba(63,107,84,.14);color:#3f6b54">Paid via Stripe</span>'
      : o.payoutAuthorized
        ? '<span class="dh-badge" style="background:rgba(63,107,84,.14);color:#3f6b54">Payout Authorized</span>'
        : '<span class="dh-badge" style="background:rgba(184,92,56,.12);color:#b85c38">Payment Due</span>';

    const statusColors = {
      pending: 'background:rgba(184,92,56,.12);color:#b85c38',
      assigned: 'background:rgba(28,25,23,.10);color:#1c1917',
      picked_up: 'background:rgba(184,92,56,.16);color:#b85c38',
      in_transit: 'background:rgba(63,107,84,.14);color:#3f6b54',
      delivered: 'background:rgba(63,107,84,.18);color:#2d503d',
      cancelled: 'background:rgba(185,56,44,.12);color:#b9382c'
    };

    const progressHtml = st === 'cancelled'
      ? '<div style="font-size:11px;color:#b9382c;font-weight:700;margin:8px 0">Cancelled</div>'
      : `<div class="dh-step-bar">${stepsOrder.map((s, idx) => `<div class="dh-step ${idx < stepIdx ? 'done' : idx === stepIdx ? 'active' : ''}" title="${_dhEsc(_DH_SL[s])}"></div>`).join('')}</div>`;

    return `
      <div class="dh-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <span style="font-size:12px;font-weight:700;color:#1c1917">${_dhEsc(o.bookingCode)} <span style="font-weight:400;color:#6b655e">· ${_dhEsc(createdStr)}</span></span>
          <div style="display:flex;gap:6px;align-items:center">
            ${payBadge}
            <span class="dh-badge" style="${statusColors[st] || statusColors.pending}">${_dhEsc(_DH_SL[st] || st)}</span>
          </div>
        </div>
        ${progressHtml}
        <div style="font-weight:700;font-size:14px;margin:8px 0 4px">${_dhEsc(o.storeName)} — ${_dhEsc(o.items)}</div>
        <div style="font-size:12px;color:#6b655e">Fee: <strong style="color:#3f6b54">$${Number(o.deliveryFee || 0).toFixed(2)}</strong> ${o.routeSummary ? '· ' + _dhEsc(o.routeSummary) : ''}</div>
        <div style="display:flex;align-items:center;gap:8px;margin:10px 0;font-size:12px;color:#57534e;flex-wrap:wrap">
          <span><strong style="color:#3f6b54">●</strong> ${_dhEsc(o.pickupAddress)}</span>
          <span style="flex:1;min-width:24px;border-bottom:1px dashed rgba(28,25,23,.18)"></span>
          <span><strong style="color:#b85c38">●</strong> ${_dhEsc(o.deliveryAddress)}</span>
        </div>

        ${o.driverName ? `
          <div style="display:flex;align-items:center;gap:10px;padding:10px;background:#faf8f5;border:1px solid rgba(28,25,23,.08);border-radius:10px;margin-top:8px">
            <div style="width:36px;height:36px;border-radius:50%;background:#1c1917;color:#fff;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700">${_dhEsc(o.driverAvatar || 'DR')}</div>
            <div>
              <div style="font-weight:700;font-size:12px">${_dhEsc(o.driverName)}</div>
              <div style="font-size:11px;color:#6b655e">${_dhEsc(o.driverVehicle || 'Courier')} ${o.driverPhone ? '· 📞 ' + _dhEsc(o.driverPhone) : ''}</div>
            </div>
          </div>` : ''}

        ${o.issueNote ? `
          <div style="margin-top:10px;padding:10px;border-radius:10px;background:#fdf3f2;border:1px solid #f0c9c4;font-size:12px;color:#b9382c">
            <strong>Reported Issue:</strong> ${_dhEsc(o.issueNote)}
          </div>` : ''}

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button class="dh-btn dh-btn-primary" style="font-size:12px;background:#9c4328" onclick="closeDeliveryHub();bzrOpenLiveDeliveryTracker('${_dhEsc(o.bookingCode)}')">📍 Live Map · 💬 Chat · 📞 Call</button>
          ${o.paymentStatus === 'unpaid' && st !== 'cancelled' ? `<button class="dh-btn dh-btn-primary" style="font-size:12px" onclick="_dhStartStripePay('${_dhEsc(o.bookingCode)}')">Pay $${Number(o.deliveryFee || 0).toFixed(2)} (Stripe)</button>` : ''}
          ${st === 'delivered' && !o.payoutAuthorized ? `<button class="dh-btn dh-btn-success" style="font-size:12px" onclick="_dhAuthorizePayout('${_dhEsc(o.bookingCode)}')">✅ Confirm Delivery &amp; Authorize Payout</button>` : ''}
          ${st !== 'cancelled' ? `<button class="dh-btn dh-btn-outline" style="font-size:12px" onclick="_dhToggleIssueBox('${_dhEsc(o.bookingCode)}')">⚠️ Report Issue</button>` : ''}
          <button class="dh-btn dh-btn-outline" style="font-size:12px" onclick="_dhRefreshSingleTrack('${_dhEsc(o.bookingCode)}')">↻ Refresh</button>
        </div>

        <div id="dhIssueBox-${_dhEsc(o.bookingCode)}" style="display:none;margin-top:12px;padding:12px;background:#faf8f5;border-radius:10px;border:1px solid rgba(28,25,23,.10)">
          <label class="dh-label" style="margin-top:0">Describe the Issue</label>
          <textarea class="dh-input" id="dhIssueText-${_dhEsc(o.bookingCode)}" rows="2" placeholder="Missing item, wrong address, delay, etc."></textarea>
          <div style="display:flex;gap:8px;margin-top:8px">
            <button class="dh-btn dh-btn-danger" style="font-size:12px" onclick="_dhSubmitIssue('${_dhEsc(o.bookingCode)}')">Submit Issue</button>
            <button class="dh-btn dh-btn-outline" style="font-size:12px" onclick="_dhToggleIssueBox('${_dhEsc(o.bookingCode)}')">Cancel</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

async function _dhRefreshSingleTrack(code) {
  const input = document.getElementById('dhCustOrder');
  if (input && !input.value) input.value = code;
  await _dhTrack();
}

async function _dhStartStripePay(bookingCode) {
  try {
    const r = await fetch('/api/delivery-estimate', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'courier_stripe_checkout', bookingCode })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok || !d.url) {
      return _dhToast(d.error || 'Could not launch Stripe Checkout.', '#b9382c');
    }
    window.location.href = d.url;
  } catch (_) {
    _dhToast('Network error starting Stripe checkout.', '#b9382c');
  }
}

async function _dhAuthorizePayout(bookingCode) {
  try {
    const r = await fetch('/api/delivery-estimate', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'courier_authorize_payout', bookingCode })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) return _dhToast(d.error || 'Could not authorize payout.', '#b9382c');
    _dhToast('💰 Delivery confirmed & payout authorized for ' + bookingCode, '#3f6b54');
    _dhLoadRecentBookings();
  } catch (_) {
    _dhToast('Network error authorizing payout.', '#b9382c');
  }
}

function _dhToggleIssueBox(code) {
  const box = document.getElementById('dhIssueBox-' + code);
  if (box) box.style.display = box.style.display === 'none' ? 'block' : 'none';
}

async function _dhSubmitIssue(bookingCode) {
  const reason = (document.getElementById('dhIssueText-' + bookingCode)?.value || '').trim();
  if (reason.length < 4) return _dhToast('Describe the issue (at least 4 characters).', '#b9382c');
  try {
    const r = await fetch('/api/delivery-estimate', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'courier_report_issue', bookingCode, reason })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) return _dhToast(d.error || 'Could not submit issue.', '#b9382c');
    _dhToast('⚠️ Issue reported to Bazaar Dispatch for ' + bookingCode, '#b85c38');
    _dhLoadRecentBookings();
  } catch (_) {
    _dhToast('Network error reporting issue.', '#b9382c');
  }
}

function _dhSwitchDriverMode(mode) {
  const isReg = mode === 'register';
  document.getElementById('dhDrvLogin').style.display = isReg ? 'none' : 'block';
  document.getElementById('dhDrvReg').style.display = isReg ? 'block' : 'none';
  document.getElementById('dhDrvLoginTabBtn').className = 'dh-btn ' + (isReg ? 'dh-btn-outline' : 'dh-btn-primary');
  document.getElementById('dhDrvRegTabBtn').className = 'dh-btn ' + (isReg ? 'dh-btn-primary' : 'dh-btn-outline');
}

async function _dhRefreshDriverState() {
  const authCard = document.getElementById('dhDrvAuthCard');
  const statusCard = document.getElementById('dhDrvStatusCard');
  const dash = document.getElementById('dhDriverDash');
  try {
    const r = await fetch('/api/delivery-estimate?action=driver_me', { credentials: 'same-origin' });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok || !d.authenticated || !d.driver) {
      if (authCard) authCard.style.display = 'block';
      if (statusCard) statusCard.style.display = 'none';
      if (dash) dash.style.display = 'none';
      return;
    }
    const drv = d.driver;
    if (authCard) authCard.style.display = 'none';
    if (drv.status !== 'approved') {
      if (dash) dash.style.display = 'none';
      if (statusCard) {
        statusCard.style.display = 'block';
        const isSusp = drv.status === 'suspended';
        statusCard.innerHTML = `
          <span class="dh-badge" style="background:${isSusp ? 'rgba(185,56,44,.14);color:#b9382c' : 'rgba(184,92,56,.14);color:#b85c38'}">${isSusp ? 'Suspended' : 'Pending Admin Approval'}</span>
          <h3 style="font-family:var(--serif);font-size:20px;margin:10px 0 6px">${_dhEsc(drv.fullName)}</h3>
          <p style="font-size:12px;color:#6b655e;margin-bottom:14px">${_dhEsc(drv.email)} · ZIP ${_dhEsc(drv.serviceZip)} · ${_dhEsc(drv.vehicleType)}<br>
          ${isSusp ? 'Your driver account is currently paused. Contact dispatch at kasiedu@expediteconsults.com.' : 'Your application is queued for review. Once an Admin approves your account in Delivery Hub → Admin, live jobs will appear here.'}</p>
          <div style="display:flex;gap:8px;justify-content:center">
            <button class="dh-btn dh-btn-primary" onclick="_dhRefreshDriverState()">↻ Check Status</button>
            <button class="dh-btn dh-btn-outline" onclick="_dhDriverLogout()">Sign Out</button>
          </div>
        `;
      }
      return;
    }

    if (statusCard) statusCard.style.display = 'none';
    if (dash) {
      dash.style.display = 'block';
      dash.innerHTML = '<div class="dh-card" style="text-align:center;color:#6b655e">Loading available courier jobs…</div>';
    }
    const jr = await fetch('/api/delivery-estimate?action=driver_jobs', { credentials: 'same-origin' });
    const jd = await jr.json().catch(() => ({}));
    if (jr.ok && jd.ok) _dhRenderDriverDash(jd.driver, jd.available || [], jd.assigned || []);
  } catch (_) {
    _dhToast('Unable to load Driver Portal.', '#b9382c');
  }
}

function _dhRenderDriverDash(drv, available, assigned) {
  const dash = document.getElementById('dhDriverDash');
  if (!dash) return;
  const availHtml = available.length
    ? available.map(b => `
        <div class="dh-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
            <strong>${_dhEsc(b.bookingCode)} · ${_dhEsc(b.storeName)}</strong>
            <span class="dh-badge" style="background:rgba(63,107,84,.14);color:#3f6b54">$${Number(b.deliveryFee || 0).toFixed(2)} Payout</span>
          </div>
          <div style="font-size:12px;color:#57534e;margin:6px 0">${_dhEsc(b.items)}</div>
          <div style="font-size:11.5px;color:#6b655e;margin-bottom:10px">
            <strong>Pickup:</strong> ${_dhEsc(b.pickupAddress)}<br>
            <strong>Dropoff:</strong> ${_dhEsc(b.deliveryAddress)} ${b.distanceMiles ? `(${Number(b.distanceMiles).toFixed(1)} mi)` : ''}<br>
            <strong>Window:</strong> ${_dhEsc(b.preferredTime)}
          </div>
          <button class="dh-btn dh-btn-success" style="font-size:12px" onclick="_dhDriverAccept('${_dhEsc(b.bookingCode)}')">Accept Delivery</button>
        </div>
      `).join('')
    : '<div class="dh-card" style="text-align:center;color:#6b655e;font-size:12.5px">No unassigned courier requests right now.</div>';

  const myHtml = assigned.length
    ? assigned.map(b => {
        const st = b.status || 'assigned';
        const gpsOn = window._dhGpsWatch && window._dhGpsWatch.code === b.bookingCode;
        const custTel = String(b.customerPhone || '').replace(/[^0-9+]/g, '');
        const kitchenTel = String(b.pickupPhone || '').replace(/[^0-9+]/g, '');
        let btns = '';
        if (st === 'assigned') {
          btns = `<button class="dh-btn dh-btn-primary" style="font-size:12px" onclick="_dhDriverStatus('${_dhEsc(b.bookingCode)}','picked_up')">Mark Picked Up</button>
                  <button class="dh-btn dh-btn-outline" style="font-size:12px" onclick="_dhDriverVoiceNav('${_dhEsc(b.bookingCode)}','pickup')">🔊 Nav Pickup</button>
                  <button class="dh-btn dh-btn-outline" style="font-size:12px" onclick="_dhDriverStatus('${_dhEsc(b.bookingCode)}','pending')">Release Job</button>`;
        } else if (st === 'picked_up') {
          btns = `<button class="dh-btn dh-btn-primary" style="font-size:12px" onclick="_dhDriverStatus('${_dhEsc(b.bookingCode)}','in_transit')">Start Delivery (In Transit)</button>
                  <button class="dh-btn dh-btn-outline" style="font-size:12px" onclick="_dhDriverVoiceNav('${_dhEsc(b.bookingCode)}','dropoff')">🔊 Nav Dropoff</button>
                  <button class="dh-btn dh-btn-success" style="font-size:12px" onclick="_dhDriverStatus('${_dhEsc(b.bookingCode)}','delivered')">Mark Delivered</button>`;
        } else if (st === 'in_transit') {
          btns = `<button class="dh-btn dh-btn-success" style="font-size:12px" onclick="_dhDriverStatus('${_dhEsc(b.bookingCode)}','delivered')">Mark Delivered</button>
                  <button class="dh-btn dh-btn-outline" style="font-size:12px" onclick="_dhDriverVoiceNav('${_dhEsc(b.bookingCode)}','dropoff')">🔊 Nav Dropoff</button>`;
        }
        return `
          <div class="dh-card">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
              <strong>${_dhEsc(b.bookingCode)} · ${_dhEsc(b.storeName)}</strong>
              <span class="dh-badge" style="background:rgba(28,25,23,.08);color:#1c1917">${_dhEsc(_DH_SL[st] || st)}</span>
            </div>
            <div style="font-size:12px;color:#57534e;margin:6px 0">${_dhEsc(b.items)} · <strong>$${Number(b.deliveryFee || 0).toFixed(2)}</strong></div>
            <div style="font-size:11.5px;color:#6b655e;margin-bottom:8px">
              <strong>Customer:</strong> ${_dhEsc(b.customerName)} (${_dhEsc(b.customerPhone)})<br>
              <strong>Pickup:</strong> ${_dhEsc(b.pickupAddress)}<br>
              <strong>Dropoff:</strong> ${_dhEsc(b.deliveryAddress)}
              ${b.specialInstructions ? `<br><strong>Notes:</strong> ${_dhEsc(b.specialInstructions)}` : ''}
            </div>
            <div style="display:flex;gap:7px;flex-wrap:wrap">
              ${btns}
              ${st !== 'delivered' && st !== 'cancelled' ? `<button class="dh-btn ${gpsOn ? 'dh-btn-success' : 'dh-btn-outline'}" style="font-size:12px" onclick="_dhToggleDriverGps('${_dhEsc(b.bookingCode)}')">${gpsOn ? '📡 Sharing Live GPS' : '📡 Share Live GPS'}</button>` : ''}
              ${custTel.length >= 7 ? `<a class="dh-btn dh-btn-outline" style="font-size:12px;text-decoration:none" href="tel:${custTel}">📞 Call Customer</a>` : ''}
              ${kitchenTel.length >= 7 ? `<a class="dh-btn dh-btn-outline" style="font-size:12px;text-decoration:none" href="tel:${kitchenTel}">📞 Call Kitchen</a>` : ''}
              <button class="dh-btn dh-btn-outline" style="font-size:12px" onclick="_dhToggleDriverChat('${_dhEsc(b.bookingCode)}')">💬 Chat Customer</button>
            </div>
            <div id="dhDrvChat-${_dhEsc(b.bookingCode)}" style="display:none;margin-top:10px;padding:10px;background:#faf8f5;border:1px solid rgba(28,25,23,.10);border-radius:10px">
              <div id="dhDrvChatLog-${_dhEsc(b.bookingCode)}" style="max-height:140px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;margin-bottom:8px;font-size:11.5px">Loading messages…</div>
              <div style="display:flex;gap:6px">
                <input id="dhDrvChatInp-${_dhEsc(b.bookingCode)}" class="dh-input" style="padding:7px 9px;font-size:12px" placeholder="Reply to customer…" onkeydown="if(event.key==='Enter')_dhSendDriverMsg('${_dhEsc(b.bookingCode)}')"/>
                <button class="dh-btn dh-btn-primary" style="font-size:11.5px" onclick="_dhSendDriverMsg('${_dhEsc(b.bookingCode)}')">Send</button>
              </div>
            </div>
          </div>
        `;
      }).join('')
    : '<div class="dh-card" style="text-align:center;color:#6b655e;font-size:12.5px">You have not accepted any deliveries yet.</div>';
  window._dhDriverBookingsCache = assigned;

  dash.innerHTML = `
    <div class="dh-card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
      <div style="display:flex;align-items:center;gap:12px">
        <div style="width:42px;height:42px;border-radius:50%;background:#1c1917;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700">${_dhEsc(drv.avatar || 'DR')}</div>
        <div>
          <div style="font-weight:700;font-size:15px">${_dhEsc(drv.fullName)}</div>
          <div style="font-size:11.5px;color:#6b655e">${_dhEsc(drv.vehicleType)} ${_dhEsc(drv.vehicleDetails || '')} · ZIP ${_dhEsc(drv.serviceZip)} · ⭐ ${Number(drv.rating || 5).toFixed(1)} · ${Number(drv.completedDeliveries || 0)} completed</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <select class="dh-input" style="width:auto;padding:8px 12px" onchange="_dhSetDriverAvail(this.value)">
          <option value="available" ${drv.availability === 'available' ? 'selected' : ''}>🟢 Available</option>
          <option value="busy" ${drv.availability === 'busy' ? 'selected' : ''}>🟡 Busy</option>
          <option value="offline" ${drv.availability === 'offline' ? 'selected' : ''}>⚪ Offline</option>
        </select>
        <button class="dh-btn dh-btn-outline" onclick="_dhRefreshDriverState()">↻ Refresh</button>
        <button class="dh-btn dh-btn-outline" onclick="_dhDriverLogout()">Sign Out</button>
      </div>
    </div>
    <h4 style="font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#6b655e;margin:14px 4px 8px">Available Jobs (${available.length})</h4>
    ${availHtml}
    <h4 style="font-size:13px;text-transform:uppercase;letter-spacing:.06em;color:#6b655e;margin:18px 4px 8px">My Deliveries (${assigned.length})</h4>
    ${myHtml}
  `;
}

async function _dhDriverLogin() {
  const email = (document.getElementById('dhDrvEmail')?.value || '').trim();
  const password = document.getElementById('dhDrvPass')?.value || '';
  if (!email || !password) return _dhToast('Enter driver email and password.', '#b9382c');
  const btn = document.getElementById('dhDrvSignInBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Signing In…'; }
  try {
    const r = await fetch('/api/delivery-estimate', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'driver_login', email, password })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) return _dhToast(d.error || 'Driver sign-in failed.', '#b9382c');
    _dhToast('✅ Welcome back, ' + (d.driver?.fullName || 'Driver'), '#3f6b54');
    await _dhRefreshDriverState();
  } catch (_) {
    _dhToast('Network error signing in.', '#b9382c');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Sign In'; }
  }
}

async function _dhRegDriver() {
  const payload = {
    action: 'driver_register',
    fullName: (document.getElementById('dhRegName')?.value || '').trim(),
    phone: (document.getElementById('dhRegPhone')?.value || '').trim(),
    email: (document.getElementById('dhRegEmail')?.value || '').trim(),
    password: document.getElementById('dhRegPass')?.value || '',
    serviceZip: (document.getElementById('dhRegZip')?.value || '').trim(),
    licenseState: (document.getElementById('dhRegLicState')?.value || '').trim(),
    vehicleType: document.getElementById('dhRegVehicle')?.value || '',
    vehicleDetails: (document.getElementById('dhRegVehicleDetails')?.value || '').trim(),
    insuranceProvider: (document.getElementById('dhRegIns')?.value || '').trim(),
    consentBackground: Boolean(document.getElementById('dhRegBg')?.checked),
    consentMvr: Boolean(document.getElementById('dhRegMvr')?.checked),
    consentAge: Boolean(document.getElementById('dhRegAge')?.checked),
    consentTerms: Boolean(document.getElementById('dhRegTerms')?.checked)
  };
  const btn = document.getElementById('dhDrvRegBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Submitting Application…'; }
  try {
    const r = await fetch('/api/delivery-estimate', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) return _dhToast(d.error || 'Registration failed.', '#b9382c');
    _dhToast('✅ Driver application submitted!', '#3f6b54');
    await _dhRefreshDriverState();
  } catch (_) {
    _dhToast('Network error submitting registration.', '#b9382c');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Submit Driver Application'; }
  }
}

async function _dhDriverLogout() {
  await fetch('/api/delivery-estimate', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'driver_logout' })
  }).catch(() => {});
  await _dhRefreshDriverState();
}

async function _dhSetDriverAvail(availability) {
  const r = await fetch('/api/delivery-estimate', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'driver_availability', availability })
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.ok) return _dhToast(d.error || 'Could not update availability.', '#b9382c');
  _dhToast('Availability updated: ' + availability, '#3f6b54');
}

async function _dhDriverAccept(bookingCode) {
  const r = await fetch('/api/delivery-estimate', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'driver_accept', bookingCode })
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.ok) return _dhToast(d.error || 'Could not accept delivery.', '#b9382c');
  _dhToast('🚗 Accepted ' + bookingCode, '#3f6b54');
  await _dhRefreshDriverState();
}

async function _dhDriverStatus(bookingCode, status) {
  const r = await fetch('/api/delivery-estimate', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'driver_update_status', bookingCode, status })
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.ok) return _dhToast(d.error || 'Status update failed.', '#b9382c');
  _dhToast('✅ ' + bookingCode + ' → ' + (_DH_SL[status] || status), '#3f6b54');
  if (status === 'delivered' && window._dhGpsWatch && window._dhGpsWatch.code === bookingCode) {
    _dhToggleDriverGps(bookingCode);
  }
  await _dhRefreshDriverState();
}

window._dhGpsWatch = { code: '', watchId: null, lastSentAt: 0 };

function _dhToggleDriverGps(bookingCode) {
  const cur = window._dhGpsWatch;
  if (cur.watchId !== null) {
    try { navigator.geolocation.clearWatch(cur.watchId); } catch (_) {}
    const wasSame = cur.code === bookingCode;
    cur.watchId = null;
    cur.code = '';
    if (wasSame) {
      _dhToast('📡 Live GPS sharing paused for ' + bookingCode, '#57534e');
      _dhRefreshDriverState();
      return;
    }
  }
  if (!navigator.geolocation) {
    return _dhToast('Geolocation not supported in this browser.', '#b9382c');
  }
  cur.code = bookingCode;
  cur.lastSentAt = 0;
  _dhToast('📡 Live GPS sharing started for ' + bookingCode, '#3f6b54');
  cur.watchId = navigator.geolocation.watchPosition(
    async (pos) => {
      const now = Date.now();
      if (now - cur.lastSentAt < 9000) return;
      cur.lastSentAt = now;
      try {
        await fetch('/api/delivery-estimate', {
          method: 'POST',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'driver_ping_location',
            bookingCode: cur.code,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            heading: pos.coords.heading
          })
        });
      } catch (_) {}
    },
    () => { _dhToast('Unable to read driver GPS location.', '#b9382c'); },
    { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
  );
  _dhRefreshDriverState();
}

function _dhDriverVoiceNav(bookingCode, leg) {
  const b = (window._dhDriverBookingsCache || []).find(x => x.bookingCode === bookingCode);
  if (!b || typeof bzrStartVoiceNav !== 'function') return;
  const isPickup = leg === 'pickup';
  closeDeliveryHub();
  bzrStartVoiceNav({
    name: isPickup ? (b.storeName || 'Pickup') : (b.customerName || 'Dropoff'),
    address: isPickup ? (b.pickupAddress || b.storeName) : b.deliveryAddress,
    lat: isPickup ? b.pickupLat : b.dropoffLat,
    lng: isPickup ? b.pickupLng : b.dropoffLng,
    mode: 'driving'
  });
}

async function _dhToggleDriverChat(bookingCode) {
  const box = document.getElementById('dhDrvChat-' + bookingCode);
  if (!box) return;
  const opening = box.style.display === 'none';
  box.style.display = opening ? 'block' : 'none';
  if (opening) await _dhLoadDriverChat(bookingCode);
}

async function _dhLoadDriverChat(bookingCode) {
  const logEl = document.getElementById('dhDrvChatLog-' + bookingCode);
  if (!logEl) return;
  try {
    const r = await fetch('/api/delivery-estimate?action=courier_messages&bookingCode=' + encodeURIComponent(bookingCode), { credentials: 'same-origin' });
    const d = await r.json().catch(() => ({}));
    const msgs = (r.ok && d.ok && Array.isArray(d.messages)) ? d.messages : [];
    logEl.innerHTML = msgs.length
      ? msgs.map(m => `<div style="padding:5px 8px;border-radius:8px;background:${m.senderRole === 'driver' ? '#171512' : '#ffffff'};color:${m.senderRole === 'driver' ? '#ffffff' : '#1c1917'};border:1px solid rgba(28,25,23,.10)"><strong>${_dhEsc(m.senderName || m.senderRole)}:</strong> ${_dhEsc(m.body)}</div>`).join('')
      : '<div style="color:#6b655e">No messages yet.</div>';
    logEl.scrollTop = logEl.scrollHeight;
  } catch (_) {
    logEl.innerHTML = '<div style="color:#b9382c">Unable to load messages.</div>';
  }
}

async function _dhSendDriverMsg(bookingCode) {
  const inp = document.getElementById('dhDrvChatInp-' + bookingCode);
  const body = (inp?.value || '').trim();
  if (!body) return;
  if (inp) inp.value = '';
  try {
    const r = await fetch('/api/delivery-estimate', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'courier_send_message', bookingCode, senderRole: 'driver', body })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) return _dhToast(d.error || 'Message failed.', '#b9382c');
    await _dhLoadDriverChat(bookingCode);
  } catch (_) {
    _dhToast('Network error sending message.', '#b9382c');
  }
}

async function _dhRefreshAdminState() {
  const loginCard = document.getElementById('dhAdmLoginCard');
  const dash = document.getElementById('dhAdminDash');
  try {
    const r = await fetch('/api/delivery-estimate?action=admin_overview', { credentials: 'same-origin' });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok) {
      if (loginCard) loginCard.style.display = 'block';
      if (dash) dash.style.display = 'none';
      return;
    }
    _dhAdminData = d;
    if (loginCard) loginCard.style.display = 'none';
    if (dash) dash.style.display = 'block';
    _dhRenderAdminDash();
  } catch (_) {
    if (loginCard) loginCard.style.display = 'block';
    if (dash) dash.style.display = 'none';
  }
}

async function _dhAdminLogin() {
  const id = (document.getElementById('dhAdmEmail')?.value || '').trim();
  const pw = document.getElementById('dhAdmPass')?.value || '';
  if (!id || !pw) return _dhToast('Enter admin credentials', '#b9382c');
  const btn = document.getElementById('dhAdmLoginBtn');
  if (btn) { btn.disabled = true; btn.textContent = 'Signing In…'; }
  try {
    const r = await fetch('/api/auth', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', identifier: id, password: pw })
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.ok || !d.user || d.user.role !== 'admin') {
      return _dhToast(d.error || 'Admin authorization required', '#b9382c');
    }
    if (typeof _applySignedInUser === 'function') _applySignedInUser(d.user);
    await _dhRefreshAdminState();
  } catch (_) {
    _dhToast('Auth service unreachable', '#b9382c');
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = 'Sign In as Admin'; }
  }
}

async function _dhAdminLogout() {
  await fetch('/api/auth', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'logout' })
  }).catch(() => {});
  if (typeof _applySignedInUser === 'function') _applySignedInUser(null);
  _dhAdminData = null;
  await _dhRefreshAdminState();
}

function _dhSetAdminFilter(f) {
  _dhAdminFilter = f;
  _dhRenderAdminDash();
}

function _dhRenderAdminDash() {
  const dash = document.getElementById('dhAdminDash');
  if (!dash || !_dhAdminData) return;
  const { stats = {}, bookings = [], drivers = [] } = _dhAdminData;
  const approvedDrivers = drivers.filter(dr => dr.status === 'approved');

  const filteredBookings = bookings.filter(b => {
    if (_dhAdminFilter === 'all') return true;
    if (_dhAdminFilter === 'active') return ['assigned', 'picked_up', 'in_transit'].includes(b.status);
    if (_dhAdminFilter === 'issues') return Boolean(b.issueNote);
    return b.status === _dhAdminFilter;
  });

  const filters = [
    ['all', 'All'], ['pending', 'Pending'], ['active', 'Active'],
    ['delivered', 'Delivered'], ['issues', 'Issues'], ['cancelled', 'Cancelled']
  ];

  const bookingsHtml = filteredBookings.length
    ? filteredBookings.map(b => `
        <div style="border:1px solid rgba(28,25,23,.09);border-radius:12px;padding:14px;margin-bottom:10px;background:#faf8f5">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px">
            <strong>${_dhEsc(b.bookingCode)} · ${_dhEsc(b.storeName)}</strong>
            <span style="font-size:12px;font-weight:700;color:#3f6b54">$${Number(b.deliveryFee || 0).toFixed(2)} · ${_dhEsc(b.paymentStatus)}</span>
          </div>
          <div style="font-size:12px;color:#57534e;margin:6px 0">
            <strong>Items:</strong> ${_dhEsc(b.items)}<br>
            <strong>Customer:</strong> ${_dhEsc(b.customerName)} (${_dhEsc(b.customerPhone)}${b.customerEmail ? ', ' + _dhEsc(b.customerEmail) : ''})<br>
            <strong>Route:</strong> ${_dhEsc(b.pickupAddress)} → ${_dhEsc(b.deliveryAddress)}
          </div>
          ${b.issueNote ? `<div style="background:#fdf3f2;border:1px solid #f0c9c4;border-radius:8px;padding:8px;font-size:11.5px;color:#b9382c;margin:6px 0"><strong>Issue:</strong> ${_dhEsc(b.issueNote)} <label style="margin-left:8px;color:#1c1917;cursor:pointer"><input type="checkbox" id="dhAdmClearIssue-${_dhEsc(b.bookingCode)}"> Clear</label></div>` : ''}
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px">
            <select class="dh-input" style="flex:1;min-width:160px;padding:8px 10px" id="dhAdmDrv-${_dhEsc(b.bookingCode)}">
              <option value="">Unassigned</option>
              ${approvedDrivers.map(dr => `<option value="${_dhEsc(dr.id)}" ${b.driverId === dr.id ? 'selected' : ''}>${_dhEsc(dr.fullName)} (${_dhEsc(dr.vehicleType)})</option>`).join('')}
            </select>
            <select class="dh-input" style="flex:1;min-width:140px;padding:8px 10px" id="dhAdmSt-${_dhEsc(b.bookingCode)}">
              ${Object.entries(_DH_SL).map(([k, lbl]) => `<option value="${k}" ${b.status === k ? 'selected' : ''}>${lbl}</option>`).join('')}
            </select>
            <button class="dh-btn dh-btn-primary" style="padding:8px 14px;font-size:12px" onclick="_dhAdminSaveBooking('${_dhEsc(b.bookingCode)}')">Save</button>
          </div>
        </div>
      `).join('')
    : '<div style="text-align:center;padding:24px;color:#6b655e;font-size:12.5px">No bookings in this view.</div>';

  const driversHtml = drivers.length
    ? drivers.map(dr => `
        <div style="border:1px solid rgba(28,25,23,.09);border-radius:12px;padding:12px 14px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;background:#faf8f5">
          <div>
            <div style="font-weight:700;font-size:13px">${_dhEsc(dr.fullName)} <span class="dh-badge" style="margin-left:6px;background:${dr.status === 'approved' ? 'rgba(63,107,84,.14);color:#3f6b54' : dr.status === 'suspended' ? 'rgba(185,56,44,.14);color:#b9382c' : 'rgba(184,92,56,.14);color:#b85c38'}">${_dhEsc(dr.status)}</span></div>
            <div style="font-size:11.5px;color:#6b655e;margin-top:3px">${_dhEsc(dr.email)} · ${_dhEsc(dr.phone)} · ZIP ${_dhEsc(dr.serviceZip)} · ${_dhEsc(dr.vehicleType)} ${_dhEsc(dr.vehicleDetails || '')} · ${_dhEsc(dr.insuranceProvider)} (${_dhEsc(dr.licenseState)}) · ${Number(dr.completedDeliveries || 0)} deliveries</div>
          </div>
          <div style="display:flex;gap:6px">
            ${dr.status !== 'approved' ? `<button class="dh-btn dh-btn-success" style="padding:7px 12px;font-size:11.5px" onclick="_dhAdminSetDriverStatus('${_dhEsc(dr.id)}','approved')">Approve</button>` : ''}
            ${dr.status !== 'suspended' ? `<button class="dh-btn dh-btn-danger" style="padding:7px 12px;font-size:11.5px" onclick="_dhAdminSetDriverStatus('${_dhEsc(dr.id)}','suspended')">Suspend</button>` : ''}
          </div>
        </div>
      `).join('')
    : '<div style="text-align:center;padding:20px;color:#6b655e;font-size:12.5px">No driver applications yet.</div>';

  dash.innerHTML = `
    <div class="dh-card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:14px">
        <h3 style="font-size:16px;margin:0">📊 Live Fleet Overview</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="dh-btn dh-btn-outline" style="padding:7px 12px;font-size:12px" onclick="document.getElementById('dhAdmAddDrvCard').style.display=document.getElementById('dhAdmAddDrvCard').style.display==='none'?'block':'none'">+ Add Approved Driver</button>
          <button class="dh-btn dh-btn-outline" style="padding:7px 12px;font-size:12px" onclick="_dhRefreshAdminState()">↻ Refresh</button>
          <button class="dh-btn dh-btn-outline" style="padding:7px 12px;font-size:12px" onclick="_dhAdminLogout()">Sign Out</button>
        </div>
      </div>
      <div class="dh-kpi-grid">
        <div style="background:#f3efe9;border-radius:12px;padding:12px;text-align:center"><div style="font-size:22px;font-weight:800;color:#1c1917">${Number(stats.approvedDrivers || 0)}</div><div style="font-size:10px;color:#6b655e">Approved Drivers</div></div>
        <div style="background:rgba(184,92,56,.10);border-radius:12px;padding:12px;text-align:center"><div style="font-size:22px;font-weight:800;color:#b85c38">${Number(stats.pendingDrivers || 0)}</div><div style="font-size:10px;color:#6b655e">Pending Apps</div></div>
        <div style="background:rgba(184,92,56,.12);border-radius:12px;padding:12px;text-align:center"><div style="font-size:22px;font-weight:800;color:#b85c38">${Number(stats.pendingBookings || 0) + Number(stats.activeBookings || 0)}</div><div style="font-size:10px;color:#6b655e">Open Bookings</div></div>
        <div style="background:rgba(63,107,84,.12);border-radius:12px;padding:12px;text-align:center"><div style="font-size:22px;font-weight:800;color:#3f6b54">${Number(stats.deliveredBookings || 0)}</div><div style="font-size:10px;color:#6b655e">Delivered</div></div>
        <div style="background:rgba(63,107,84,.12);border-radius:12px;padding:12px;text-align:center"><div style="font-size:22px;font-weight:800;color:#3f6b54">$${Number(stats.totalRevenue || 0).toFixed(2)}</div><div style="font-size:10px;color:#6b655e">Total Booking Fees</div></div>
        <div style="background:${Number(stats.openIssues || 0) > 0 ? 'rgba(185,56,44,.12)' : '#f3efe9'};border-radius:12px;padding:12px;text-align:center"><div style="font-size:22px;font-weight:800;color:${Number(stats.openIssues || 0) > 0 ? '#b9382c' : '#1c1917'}">${Number(stats.openIssues || 0)}</div><div style="font-size:10px;color:#6b655e">Open Issues</div></div>
      </div>
    </div>

    <div id="dhAdmAddDrvCard" class="dh-card" style="display:none">
      <h3 style="font-size:15px;margin:0 0 10px">Add Pre-Approved Driver</h3>
      <div class="dh-grid-2">
        <div><label class="dh-label">Full Name</label><input class="dh-input" id="dhNewDrvName" placeholder="Full Name"></div>
        <div><label class="dh-label">Email</label><input class="dh-input" id="dhNewDrvEmail" type="email" placeholder="driver@email.com"></div>
        <div><label class="dh-label">Phone</label><input class="dh-input" id="dhNewDrvPhone" placeholder="(555) 123-4567"></div>
        <div><label class="dh-label">Temp Password (8+ chars, letter &amp; num)</label><input class="dh-input" id="dhNewDrvPass" type="password" placeholder="Temp password"></div>
        <div><label class="dh-label">Service ZIP</label><input class="dh-input" id="dhNewDrvZip" maxlength="5" placeholder="20724"></div>
        <div><label class="dh-label">Vehicle Type</label><select class="dh-input" id="dhNewDrvVeh"><option value="car">Car</option><option value="suv">SUV</option><option value="van">Van</option><option value="truck">Truck</option><option value="motorcycle">Motorcycle</option></select></div>
      </div>
      <div style="margin-top:12px;display:flex;gap:8px">
        <button class="dh-btn dh-btn-success" onclick="_dhAdminCreateDriver()">Save &amp; Approve Driver</button>
      </div>
    </div>

    <div class="dh-card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px">
        <h3 style="font-size:15px;margin:0">Courier Dispatch (${filteredBookings.length})</h3>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${filters.map(([k, lbl]) => `<button class="dh-btn ${_dhAdminFilter === k ? 'dh-btn-primary' : 'dh-btn-outline'}" style="padding:6px 10px;font-size:11px" onclick="_dhSetAdminFilter('${k}')">${lbl}</button>`).join('')}
        </div>
      </div>
      ${bookingsHtml}
    </div>

    <div class="dh-card">
      <h3 style="font-size:15px;margin:0 0 12px">Drivers &amp; Applications (${drivers.length})</h3>
      ${driversHtml}
    </div>
  `;
}

async function _dhAdminSaveBooking(bookingCode) {
  const driverId = document.getElementById('dhAdmDrv-' + bookingCode)?.value ?? '';
  const status = document.getElementById('dhAdmSt-' + bookingCode)?.value ?? '';
  const clearIssue = Boolean(document.getElementById('dhAdmClearIssue-' + bookingCode)?.checked);
  const r = await fetch('/api/delivery-estimate', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'admin_update_booking', bookingCode, driverId, status, clearIssue })
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.ok) return _dhToast(d.error || 'Failed to update booking.', '#b9382c');
  _dhToast('✅ Saved dispatch update for ' + bookingCode, '#3f6b54');
  await _dhRefreshAdminState();
}

async function _dhAdminSetDriverStatus(driverId, status) {
  const r = await fetch('/api/delivery-estimate', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'admin_update_driver', driverId, status })
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.ok) return _dhToast(d.error || 'Could not update driver.', '#b9382c');
  _dhToast('✅ Driver status updated: ' + status, '#3f6b54');
  await _dhRefreshAdminState();
}

async function _dhAdminCreateDriver() {
  const payload = {
    action: 'admin_create_driver',
    fullName: (document.getElementById('dhNewDrvName')?.value || '').trim(),
    email: (document.getElementById('dhNewDrvEmail')?.value || '').trim(),
    phone: (document.getElementById('dhNewDrvPhone')?.value || '').trim(),
    password: document.getElementById('dhNewDrvPass')?.value || '',
    serviceZip: (document.getElementById('dhNewDrvZip')?.value || '').trim(),
    vehicleType: document.getElementById('dhNewDrvVeh')?.value || 'car'
  };
  const r = await fetch('/api/delivery-estimate', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok || !d.ok) return _dhToast(d.error || 'Could not add driver.', '#b9382c');
  _dhToast('✅ Driver added and approved!', '#3f6b54');
  await _dhRefreshAdminState();
}

async function _dhHandleStripeReturn() {
  const params = new URLSearchParams(window.location.search);
  const status = params.get('courier_checkout');
  const booking = params.get('booking') || '';
  const sessionId = params.get('session_id') || '';
  if (!status) return;
  try {
    params.delete('courier_checkout');
    params.delete('booking');
    params.delete('session_id');
    const cleanUrl = window.location.pathname + (params.toString() ? '?' + params.toString() : '') + window.location.hash;
    window.history.replaceState({}, '', cleanUrl);
  } catch (_) {}

  openDeliveryHub('bookings');
  if (booking) {
    _dhSaveRecentCode(booking);
    const input = document.getElementById('dhCustOrder');
    if (input) input.value = booking;
  }

  if (status === 'cancelled') {
    _dhToast('Stripe payment cancelled — booking ' + (booking || '') + ' is saved and can be paid anytime.', '#b85c38');
    await _dhTrack();
    return;
  }

  if (status === 'success' && sessionId && booking) {
    try {
      const qs = new URLSearchParams({ action: 'courier_verify_payment', session_id: sessionId, booking });
      const r = await fetch('/api/delivery-estimate?' + qs.toString(), { credentials: 'same-origin' });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) {
        _dhToast('✅ Courier fee paid via Stripe for ' + booking + '!', '#3f6b54');
      } else {
        _dhToast(d.error || 'Could not verify courier payment yet.', '#b9382c');
      }
    } catch (_) {
      _dhToast('Network error verifying courier payment.', '#b9382c');
    }
    await _dhTrack();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', _dhHandleStripeReturn);
} else {
  _dhHandleStripeReturn();
}

function _dhToast(msg, bg) {
  const t = document.createElement('div');
  t.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);background:' + (bg || '#1c1917') + ';color:#fff;padding:14px 28px;border-radius:14px;font-size:13px;font-weight:700;z-index:99999;box-shadow:0 8px 32px rgba(0,0,0,.4)';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3500);
}
// Show Sign Out on page load if logged in
// Session UI state controlled by /api/auth?action=me
// ── eBay Admin Gate (FINAL FIX) ──

// eBay Seller Mode (Admin Only) - CLEAN

// Multi-Angle & All-Sides Interactive Product Inspector
window._bzrPdpDetailCache = window._bzrPdpDetailCache || new Map();
window._pdpGalleryItems = [];
window._pdpSelectedColor = '';
window._pdpSelectedSize = '';
window._pdpActiveReqId = null;

function _getProductImages(prod) {
  var out = [], seen = {};
  var push = function(url, label, color, retail) {
    if (!url || typeof url !== 'string' || (!url.startsWith('http') && !url.startsWith('/brand/')) || seen[url]) return;
    seen[url] = true;
    out.push({ url: url, label: label || 'Product View', color: color || '', retail_price: retail || null });
  };
  if (Array.isArray(prod.gallery)) {
    prod.gallery.forEach(function(g, idx) {
      if (typeof g === 'string') push(g, idx === 0 ? 'Main Studio View' : 'Angle ' + (idx + 1));
      else if (g && g.url) push(g.url, g.label || g.color || ('Angle ' + (idx + 1)), g.color, g.retail_price);
    });
  }
  push(prod.img || prod.image, 'Main Studio View');
  var namedAngles = [
    ['img_front', 'Front View'], ['img_back', 'Back View'],
    ['img_inside', 'Inside View'], ['img_outside', 'Outside View'],
    ['img_side', 'Side Profile'], ['img_detail', 'Close-Up Detail']
  ];
  namedAngles.forEach(function(pair) { if (prod[pair[0]]) push(prod[pair[0]], pair[1]); });
  if (Array.isArray(prod.images)) {
    prod.images.forEach(function(im, idx) {
      var u = typeof im === 'string' ? im : (im && (im.url || im.http_path || im.src));
      var lbl = (im && im.label) || ['Front View', 'Back View', 'Inside View', 'Outside View', 'Detail View'][idx] || ('Angle ' + (idx + 1));
      push(u, lbl);
    });
  }
  if (typeof prod.extra_imgs === 'string' && prod.extra_imgs.trim()) {
    prod.extra_imgs.split(/[|;,\s]+/).forEach(function(u, idx) {
      var lbl = ['Back View', 'Inside View', 'Outside View', 'Side View', 'Detail View'][idx] || ('Alternate View ' + (idx + 1));
      push(u.trim(), lbl);
    });
  }
  return out;
}

var _galleryIdx = 0, _galleryImgs = [];
function _pdpImgFallback(el){if(el&&el.parentElement){el.parentElement.innerHTML='<div style="height:100%;display:flex;align-items:center;justify-content:center;font-size:72px;color:#6b655e">🛍️</div>';}}

function togglePdpZoom(e) {
  if (e) e.stopPropagation();
  var stage = document.getElementById('pdpGalleryMain');
  var btn = document.getElementById('pdpZoomToggleBtn');
  if (!stage) return;
  var zoomed = stage.classList.toggle('zoomed');
  var img = document.getElementById('galleryMainImg');
  if (!zoomed && img) img.style.transformOrigin = '50% 50%';
  if (btn) btn.textContent = zoomed ? 'Reset Zoom' : 'Zoom 2.2×';
}
function _panPdpZoom(e) {
  var stage = document.getElementById('pdpGalleryMain');
  var img = document.getElementById('galleryMainImg');
  if (!stage || !img || !stage.classList.contains('zoomed')) return;
  var r = stage.getBoundingClientRect();
  var x = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
  var y = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
  img.style.transformOrigin = x.toFixed(1) + '% ' + y.toFixed(1) + '%';
}

function _buildGalleryUI(d, items) {
  if (!d || !items || items.length < 1) return;
  window._pdpGalleryItems = items;
  _galleryImgs = items.map(function(x){ return x.url; });
  _galleryIdx = 0;
  var th = items.map(function(item, i){
    var safeLbl = (item.label || '').replace(/"/g, '&quot;');
    return '<div class="pdp-gallery-thumb '+(i===0?'active':'')+'" title="'+safeLbl+'" onclick="_switchGallery('+i+')"><img src="'+item.url+'" loading="lazy"/></div>';
  }).join('');
  var navHtml = items.length > 1
    ? '<button class="pdp-gallery-nav prev" onclick="_prevGallery();event.stopPropagation()">‹</button>'
      + '<button class="pdp-gallery-nav next" onclick="_nextGallery();event.stopPropagation()">›</button>'
      + '<div class="pdp-gallery-count" id="galleryCount">1 / '+items.length+'</div>'
    : '';
  d.innerHTML = '<div class="pdp-gallery">'
    + '<div class="pdp-gallery-main" id="pdpGalleryMain" onclick="togglePdpZoom(event)" onmousemove="_panPdpZoom(event)">'
    + '<div class="pdp-view-label" id="pdpViewLabel">'+(items[0].label || 'Main View')+'</div>'
    + '<div class="pdp-toolbar-overlay">'
    + '<button class="pdp-expand-btn" id="pdpZoomToggleBtn" onclick="togglePdpZoom(event)">Zoom 2.2×</button>'
    + '<button class="pdp-expand-btn" onclick="openBzrLightbox();event.stopPropagation()">Inspect All Angles</button>'
    + '</div>'
    + '<img src="'+items[0].url+'" id="galleryMainImg" onerror="_pdpImgFallback(this)"/>'
    + navHtml
    + '</div>'
    + '<div class="pdp-gallery-thumbs" style="'+(items.length<=1?'display:none':'')+'">' + th + '</div>'
    + '</div>';
}

function _switchGallery(i) {
  var items = window._pdpGalleryItems || [];
  if (i < 0 || i >= items.length) return;
  _galleryIdx = i;
  var item = items[i];
  var m = document.getElementById('galleryMainImg');
  var stage = document.getElementById('pdpGalleryMain');
  if (stage) stage.classList.remove('zoomed');
  var zBtn = document.getElementById('pdpZoomToggleBtn');
  if (zBtn) zBtn.textContent = 'Zoom 2.2×';
  if (m) { m.style.transformOrigin='50% 50%'; m.style.opacity='0'; setTimeout(function(){ m.src = item.url; m.style.opacity='1'; }, 100); }
  document.querySelectorAll('.pdp-gallery-thumb').forEach(function(t, j){ t.classList.toggle('active', j===i); });
  var c = document.getElementById('galleryCount');
  if (c) c.textContent = (i+1)+' / '+items.length;
  var lbl = document.getElementById('pdpViewLabel');
  if (lbl) lbl.textContent = item.label || ('View ' + (i+1));
}
function _nextGallery(){ if(_galleryImgs.length) _switchGallery((_galleryIdx+1)%_galleryImgs.length); }
function _prevGallery(){ if(_galleryImgs.length) _switchGallery((_galleryIdx-1+_galleryImgs.length)%_galleryImgs.length); }

function selectPdpColor(idx) {
  var detail = window._pdpCurrentDetail;
  if (!detail || !detail.colors || !detail.colors[idx]) return;
  var cObj = detail.colors[idx];
  window._pdpSelectedColor = cObj.color;
  document.querySelectorAll('#bzrPdpOptionsWrap .pdp-swatch').forEach(function(b, i){ b.classList.toggle('active', i===idx); });
  var items = window._pdpGalleryItems || [];
  var matchIdx = items.findIndex(function(x){ return x.url === cObj.image || x.color === cObj.color; });
  if (matchIdx >= 0) _switchGallery(matchIdx);
  if (cObj.retail_price && cObj.retail_price > 0 && window._pdpCurrentProduct) {
    window._pdpCurrentProduct.price = '$' + Number(cObj.retail_price).toFixed(2);
    var prEl = document.getElementById('bzrPdpPrice');
    if (prEl) prEl.textContent = window._pdpCurrentProduct.price;
    if (typeof _bzrUpdatePdpPricing === 'function') _bzrUpdatePdpPricing(window._pdpCurrentProduct);
  }
}

function selectPdpSize(sz, btn) {
  window._pdpSelectedSize = sz;
  document.querySelectorAll('#bzrPdpOptionsWrap .pdp-size-pill').forEach(function(b){ b.classList.remove('active'); });
  if (btn) btn.classList.add('active');
}

function _renderPdpMultiDetails(detail, prod) {
  window._pdpCurrentDetail = detail;
  window._pdpSelectedColor = (detail.colors && detail.colors[0]) ? detail.colors[0].color : '';
  window._pdpSelectedSize = (detail.sizes && detail.sizes[0]) ? detail.sizes[0] : '';

  var optWrap = document.getElementById('bzrPdpOptionsWrap');
  if (optWrap) {
    var htmlOpt = '';
    if (detail.colors && detail.colors.length) {
      htmlOpt += '<div style="margin-bottom:10px"><div style="font-size:10.5px;font-weight:700;color:#6b655e;text-transform:uppercase;letter-spacing:.05em">Color / Finish Views ('+detail.colors.length+')</div><div class="pdp-swatch-row">'
        + detail.colors.map(function(c, idx){
          return '<button class="pdp-swatch '+(idx===0?'active':'')+'" onclick="selectPdpColor('+idx+')"><span class="pdp-swatch-dot" style="background:'+(c.color_code||'#6b655e')+'"></span>'+c.color+'</button>';
        }).join('') + '</div></div>';
    }
    if (detail.sizes && detail.sizes.length) {
      htmlOpt += '<div style="margin-bottom:6px"><div style="font-size:10.5px;font-weight:700;color:#6b655e;text-transform:uppercase;letter-spacing:.05em;margin-bottom:5px">Available Sizes</div><div style="display:flex;flex-wrap:wrap;gap:6px">'
        + detail.sizes.map(function(sz, idx){
          return '<button class="pdp-size-pill '+(idx===0?'active':'')+'" data-sz="'+String(sz).replace(/"/g,'&quot;')+'" onclick="selectPdpSize(this.dataset.sz,this)">'+sz+'</button>';
        }).join('') + '</div></div>';
    }
    optWrap.innerHTML = htmlOpt;
  }

  var sidesWrap = document.getElementById('bzrPdpSidesWrap');
  if (sidesWrap) {
    var sides = detail.viewable_sides || ['Front View', 'Back View', 'Exterior Detail'];
    var metaBits = [];
    if (detail.avg_fulfillment_time) metaBits.push('Avg Prep: ~' + Math.round(detail.avg_fulfillment_time) + ' business days');
    if (detail.origin_country) metaBits.push('Origin: ' + detail.origin_country);
    metaBits.push((window._pdpGalleryItems || []).length + ' interactive view(s) available — click photo to zoom 2.2×');
    sidesWrap.innerHTML = '<div class="pdp-sides-strip">'
      + '<div style="font-size:10.5px;font-weight:700;color:#1c1917;text-transform:uppercase;letter-spacing:.05em;margin-bottom:5px">Inspection &amp; Viewable Sides</div>'
      + '<div>' + sides.map(function(s){ return '<span class="pdp-side-chip">' + s + '</span>'; }).join('') + '</div>'
      + '<div style="font-size:11px;color:#6b655e;margin-top:6px">' + metaBits.join(' · ') + '</div>'
      + '</div>';
  }

  if (detail.description) {
    var descEl = document.getElementById('bzrPdpDesc');
    if (descEl) {
      var clean = String(detail.description).replace(/\n/g, '<br/>');
      descEl.innerHTML = '<div style="font-size:11.5px;font-weight:700;color:#1c1917;margin-bottom:8px;letter-spacing:.02em">Sold &amp; Fulfilled by Bazaar</div>' + clean;
    }
  }
}

function _renderGallery(prod) {
  var initial = _getProductImages(prod);
  var d = document.getElementById('bzrPdpImg');
  if (!d) return;
  _buildGalleryUI(d, initial);

  var optWrap = document.getElementById('bzrPdpOptionsWrap');
  var sidesWrap = document.getElementById('bzrPdpSidesWrap');
  if (optWrap) optWrap.innerHTML = '';
  if (sidesWrap) sidesWrap.innerHTML = '<div class="pdp-sides-strip"><div style="font-size:10.5px;font-weight:700;color:#1c1917;text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px">Inspection &amp; Viewable Sides</div><div style="font-size:11px;color:#6b655e">'+initial.length+' view(s) loaded · Click photo to zoom 2.2× or click "Inspect All Angles"</div></div>';

  // Non-Printful live feeds (seasonal-tech, vital-root, global-roots) already include multi-angle images & variant options locally
  if (!String(prod.id || '').startsWith('pf_live_')) {
    if ((prod.colors && prod.colors.length) || (prod.sizes && prod.sizes.length)) {
      _renderPdpMultiDetails(prod, prod);
    }
    return;
  }

  var rawId = prod.raw_id || String(prod.id).replace(/^pf_live_/, '');
  if (!rawId) return;

  var reqToken = String(prod.id) + ':' + Date.now();
  window._pdpActiveReqId = reqToken;

  var applyDetail = function(det) {
    if (!det || !det.ok || window._pdpActiveReqId !== reqToken) return;
    var items = Array.isArray(det.gallery) && det.gallery.length ? det.gallery : initial;
    _buildGalleryUI(d, items);
    _renderPdpMultiDetails(det, prod);
  };

  if (window._bzrPdpDetailCache.has(String(rawId))) {
    applyDetail(window._bzrPdpDetailCache.get(String(rawId)));
    return;
  }

  fetch('/api/adapters/printful?id=' + encodeURIComponent(rawId))
    .then(function(r){ return r.ok ? r.json() : null; })
    .then(function(det){
      if (det && det.ok) {
        window._bzrPdpDetailCache.set(String(rawId), det);
        applyDetail(det);
      }
    }).catch(function(){});
}

// ─── Full-Screen All-Angles Lightbox ───
function openBzrLightbox(startIdx) {
  var lb = document.getElementById('bzrLightbox');
  var items = window._pdpGalleryItems || [];
  if (!lb || !items.length) return;
  lb.style.display = 'flex';
  var tEl = document.getElementById('bzrLbTitle');
  if (tEl) tEl.textContent = document.getElementById('bzrPdpName')?.textContent || 'Product Angles';
  var idx = typeof startIdx === 'number' ? startIdx : (_galleryIdx || 0);
  var thumbs = document.getElementById('bzrLbThumbs');
  if (thumbs) {
    thumbs.innerHTML = items.map(function(it, i){
      return '<div class="lb-thumb '+(i===idx?'active':'')+'" onclick="setLightboxIdx('+i+')" title="'+(it.label||'').replace(/"/g,'&quot;')+'"><img src="'+it.url+'"/></div>';
    }).join('');
  }
  setLightboxIdx(idx);
}
function setLightboxIdx(idx) {
  var items = window._pdpGalleryItems || [];
  if (!items.length) return;
  var safeIdx = ((idx % items.length) + items.length) % items.length;
  window._lbIdx = safeIdx;
  var item = items[safeIdx];
  var img = document.getElementById('bzrLbImg');
  if (img) {
    img.src = item.url;
    img.style.transform = 'scale(1)';
    img.style.transformOrigin = '50% 50%';
  }
  window._lbZoomed = false;
  var zb = document.getElementById('bzrLbZoomBtn');
  if (zb) zb.textContent = 'Zoom 2.2×';
  var st = document.getElementById('bzrLbStage');
  if (st) st.style.cursor = 'zoom-in';
  var lbl = document.getElementById('bzrLbViewLabel');
  if (lbl) lbl.textContent = item.label || ('View ' + (safeIdx + 1));
  var cnt = document.getElementById('bzrLbCounter');
  if (cnt) cnt.textContent = (safeIdx + 1) + ' / ' + items.length;
  document.querySelectorAll('#bzrLbThumbs .lb-thumb').forEach(function(el, i){ el.classList.toggle('active', i === safeIdx); });
}
function lbStep(dir) { setLightboxIdx((window._lbIdx || 0) + dir); }
function toggleLightboxZoom() {
  var img = document.getElementById('bzrLbImg');
  var st = document.getElementById('bzrLbStage');
  var zb = document.getElementById('bzrLbZoomBtn');
  if (!img) return;
  window._lbZoomed = !window._lbZoomed;
  img.style.transform = window._lbZoomed ? 'scale(2.2)' : 'scale(1)';
  if (!window._lbZoomed) img.style.transformOrigin = '50% 50%';
  if (st) st.style.cursor = window._lbZoomed ? 'zoom-out' : 'zoom-in';
  if (zb) zb.textContent = window._lbZoomed ? 'Reset Zoom' : 'Zoom 2.2×';
}
function panLightboxZoom(e) {
  if (!window._lbZoomed) return;
  var st = document.getElementById('bzrLbStage');
  var img = document.getElementById('bzrLbImg');
  if (!st || !img) return;
  var r = st.getBoundingClientRect();
  var x = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
  var y = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
  img.style.transformOrigin = x.toFixed(1) + '% ' + y.toFixed(1) + '%';
}
function closeBzrLightbox() {
  var lb = document.getElementById('bzrLightbox');
  if (lb) lb.style.display = 'none';
}
document.addEventListener('keydown', function(e) {
  var lb = document.getElementById('bzrLightbox');
  if (!lb || lb.style.display !== 'flex') return;
  if (e.key === 'Escape') closeBzrLightbox();
  else if (e.key === 'ArrowRight') lbStep(1);
  else if (e.key === 'ArrowLeft') lbStep(-1);
});

// eBay Seller Mode (Admin Only) - CLEAN
var _EBAY_ALLOWED_ROLES = ['admin', 'supplier', 'analyst'];
function _isEbayAllowed() {
  try {
    var u = JSON.parse(localStorage.getItem('bzrCurrentUser') || 'null');
    return u && _EBAY_ALLOWED_ROLES.indexOf(u.role) >= 0;
  } catch(e) { return false; }
}
function enterEbaySellerMode() {
  if (!_isEbayAllowed()) { return; }
  document.body.classList.add('ebay-seller-mode');
  var dash = document.getElementById('pageDash');
  if (dash) dash.style.display = 'none';
  var store = document.getElementById('pageAuth');
  if (store) store.style.display = '';
  setTimeout(function() {
    var grid = document.getElementById('productsGrid');
    if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 300);
}
function exitEbaySellerMode() {
  document.body.classList.remove('ebay-seller-mode');
  var store = document.getElementById('pageAuth');
  if (store) store.style.display = 'none';
  var dash = document.getElementById('pageDash');
  if (dash) dash.style.display = 'flex';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function _updateListedCount() {
  var el = document.getElementById('ebayListedCount');
  if (el && typeof _EBAY_LISTED !== 'undefined') el.textContent = _EBAY_LISTED.size + ' listed';
}
function _updateEbayDashBtn() {
  var btn = document.getElementById('ebayDashBtn');
  if (btn) btn.style.display = _isEbayAllowed() ? 'flex' : 'none';
}
_updateEbayDashBtn();
setInterval(_updateEbayDashBtn, 2000);
