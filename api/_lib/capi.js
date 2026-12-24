// Server-Side Conversions API (CAPI) helper for Pinterest v5 & Meta Graph API v21.0.
// Dispatches deduplicated Purchase/checkout events matching client-side event_id / eventID.
const crypto = require('crypto');

function _sha256(val) {
  const s = String(val ?? '').trim().toLowerCase();
  if (!s) return '';
  return crypto.createHash('sha256').update(s, 'utf8').digest('hex');
}

function _normEmail(val) {
  const s = String(val || '').trim().toLowerCase();
  return s.includes('@') ? s : '';
}

function _normPhone(val) {
  const d = String(val || '').replace(/\D/g, '');
  return d.length >= 7 ? d : '';
}

function _normText(val) {
  return String(val || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function _splitName(fullName) {
  const parts = String(fullName || '').trim().split(/\s+/).filter(Boolean);
  return {
    first: parts[0] || '',
    last: parts.length > 1 ? parts.slice(1).join(' ') : ''
  };
}

function _buildEventId(orderNumber) {
  const clean = String(orderNumber || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 40);
  return 'bzr_ck_' + (clean || Date.now().toString(36));
}

function _extractUserFields(order, session) {
  const meta = (session && session.metadata) || {};
  const details = (session && session.customer_details) || {};
  const addr = details.address || {};
  const nameParts = _splitName(order?.customerName || details.name || meta.customer_name || '');

  const em = _normEmail(order?.customerEmail || details.email || session?.customer_email || meta.customer_email || '');
  const ph = _normPhone(order?.customerPhone || details.phone || meta.customer_phone || '');
  const fn = _normText(order?.customerFirstName || nameParts.first);
  const ln = _normText(order?.customerLastName || nameParts.last);
  const ct = _normText(order?.city || addr.city || '');
  const st = _normText(order?.state || addr.state || '');
  const zp = _normText(order?.zip || addr.postal_code || '');
  const country = _normText(order?.country || addr.country || 'us').slice(0, 2);
  const rawExt = String(meta.external_id || order?.customerEmail || session?.client_reference_id || order?.orderNumber || '').trim();

  return { em, ph, fn, ln, ct, st, zp, country, externalId: rawExt };
}

async function sendPinterestCapiPurchase(order, session = null) {
  const adAccountId = String(process.env.PINTEREST_AD_ACCOUNT_ID || '').trim();
  const token = String(process.env.PINTEREST_CONVERSIONS_TOKEN || '').trim();
  if (!adAccountId || !token) {
    return { ok: false, skipped: true, reason: 'not_configured' };
  }

  const orderNumber = String(order?.orderNumber || session?.client_reference_id || '').trim();
  const eventId = _buildEventId(orderNumber);
  const baseUrl = String(process.env.BAZAAR_BASE_URL || 'https://bazaar-standalone.vercel.app').trim().replace(/\/+$/, '');
  const u = _extractUserFields(order, session);
  const items = Array.isArray(order?.items) ? order.items : [];
  const totalPaid = Number(order?.totalPaid || (session?.amount_total ? session.amount_total / 100 : 0)) || 0;
  const numItems = items.reduce((s, i) => s + Math.max(1, Number(i?.qty) || 1), 0) || 1;

  const userData = {};
  if (u.em) userData.em = [_sha256(u.em)];
  if (u.ph) userData.ph = [_sha256(u.ph)];
  if (u.fn) userData.fn = [_sha256(u.fn)];
  if (u.ln) userData.ln = [_sha256(u.ln)];
  if (u.ct) userData.ct = [_sha256(u.ct)];
  if (u.st) userData.st = [_sha256(u.st)];
  if (u.zp) userData.zp = [_sha256(u.zp)];
  if (u.country && u.country.length === 2) userData.country = [_sha256(u.country)];
  if (u.externalId) userData.external_id = [_sha256(u.externalId)];

  const payload = {
    data: [
      {
        event_name: 'checkout',
        action_source: 'web',
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        event_source_url: `${baseUrl}/?checkout=success`,
        opt_out: false,
        user_data: userData,
        custom_data: {
          currency: 'USD',
          value: totalPaid.toFixed(2),
          order_id: orderNumber,
          num_items: numItems,
          content_ids: items.map(i => String(i?.id || i?.sku || '').trim()).filter(Boolean).slice(0, 50),
          contents: items.slice(0, 50).map(i => ({
            id: String(i?.id || i?.sku || 'bazaar_item').trim(),
            item_price: Number(i?.price || 0).toFixed(2),
            quantity: Math.max(1, Number(i?.qty) || 1)
          }))
        }
      }
    ]
  };

  try {
    const resp = await fetch(`https://api.pinterest.com/v5/ad_accounts/${encodeURIComponent(adAccountId)}/events`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(4500)
    });
    const body = await resp.json().catch(() => ({}));
    return { ok: resp.ok, status: resp.status, eventId, body };
  } catch (err) {
    return { ok: false, error: err.message || 'pinterest_capi_failed', eventId };
  }
}

async function sendMetaCapiPurchase(order, session = null) {
  const token = String(process.env.META_CAPI_ACCESS_TOKEN || '').trim();
  const pixelId = String(process.env.META_PIXEL_ID || '2296260087892095').trim();
  if (!token || !pixelId) {
    return { ok: false, skipped: true, reason: 'not_configured' };
  }

  const orderNumber = String(order?.orderNumber || session?.client_reference_id || '').trim();
  const eventId = _buildEventId(orderNumber);
  const baseUrl = String(process.env.BAZAAR_BASE_URL || 'https://bazaar-standalone.vercel.app').trim().replace(/\/+$/, '');
  const u = _extractUserFields(order, session);
  const items = Array.isArray(order?.items) ? order.items : [];
  const totalPaid = Number(order?.totalPaid || (session?.amount_total ? session.amount_total / 100 : 0)) || 0;
  const numItems = items.reduce((s, i) => s + Math.max(1, Number(i?.qty) || 1), 0) || 1;

  const userData = {};
  if (u.em) userData.em = [_sha256(u.em)];
  if (u.ph) userData.ph = [_sha256(u.ph)];
  if (u.fn) userData.fn = [_sha256(u.fn)];
  if (u.ln) userData.ln = [_sha256(u.ln)];
  if (u.ct) userData.ct = [_sha256(u.ct)];
  if (u.st) userData.st = [_sha256(u.st)];
  if (u.zp) userData.zp = [_sha256(u.zp)];
  if (u.country && u.country.length === 2) userData.country = [_sha256(u.country)];
  if (u.externalId) userData.external_id = [_sha256(u.externalId)];

  const payload = {
    data: [
      {
        event_name: 'Purchase',
        action_source: 'website',
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,
        event_source_url: `${baseUrl}/?checkout=success`,
        user_data: userData,
        custom_data: {
          currency: 'USD',
          value: Number(totalPaid.toFixed(2)),
          order_id: orderNumber,
          content_type: 'product',
          content_ids: items.map(i => String(i?.id || i?.sku || '').trim()).filter(Boolean).slice(0, 50),
          num_items: numItems
        }
      }
    ]
  };

  try {
    const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(token)}`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(4500)
    });
    const body = await resp.json().catch(() => ({}));
    return { ok: resp.ok, status: resp.status, eventId, body };
  } catch (err) {
    return { ok: false, error: err.message || 'meta_capi_failed', eventId };
  }
}

async function dispatchServerConversions(order, session = null) {
  const [pinRes, metaRes] = await Promise.allSettled([
    sendPinterestCapiPurchase(order, session),
    sendMetaCapiPurchase(order, session)
  ]);
  return {
    pinterest: pinRes.status === 'fulfilled' ? pinRes.value : { ok: false, error: pinRes.reason?.message || 'failed' },
    meta: metaRes.status === 'fulfilled' ? metaRes.value : { ok: false, error: metaRes.reason?.message || 'failed' }
  };
}

module.exports = {
  _sha256,
  _buildEventId,
  sendPinterestCapiPurchase,
  sendMetaCapiPurchase,
  dispatchServerConversions
};
