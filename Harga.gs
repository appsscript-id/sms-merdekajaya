/**
 * Buat Invoice / Nota sekaligus menyimpan harga satuan tiap baris barang.
 * Tambahkan sebagai file baru di project Apps Script.
 * data = data invoice biasa + prices: [{delivery_detail_id, harga_satuan}]
 */
function webInvoiceHarga(token, data) {
  requireSession_(token);
  data = data || {};
  if (data.invoice_id === '#') return ringkasan_(token);
  if (data.invoice_id === '*') return semuaHarga_(token);
  if (data.invoice_id) return editHarga_(token, data);
  const ids = (data.delivery_ids || []).map(String);

  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const invoiced = getRecords_(APP.SHEETS.DELIVERY_HEADER).some(function(d) {
      return ids.indexOf(String(d.delivery_id)) >= 0 &&
        ['INVOICED', 'FINAL_LEGACY'].indexOf(String(d.status).toUpperCase().trim()) >= 0;
    });
    if (invoiced) throw new Error('Ada Surat Jalan yang sudah masuk Invoice atau berupa data arsip. Muat ulang daftarnya.');

    const details = getRecords_(APP.SHEETS.DELIVERY_DETAIL);
    // Semua baris diperiksa dulu, baru ditulis.
    const changes = (data.prices || []).map(function(p) {
      const row = details.find(function(d) {
        return String(d.delivery_detail_id) === String(p.delivery_detail_id) &&
          ids.indexOf(String(d.delivery_id)) >= 0;
      });
      const price = Number(p.harga_satuan);
      if (!row || !isFinite(price) || price < 0) throw new Error('Harga barang tidak valid.');
      return { row: row._row, price: price, total: roundMoney_(Number(row.qty || 0) * price) };
    });
    changes.forEach(function(c) {
      updateObject_(APP.SHEETS.DELIVERY_DETAIL, c.row, { harga_satuan: c.price, jumlah: c.total });
    });
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }
  return createInvoice_(token, data);
}

/** Edit Invoice: tanpa data.prices = baca rincian; dengan data.prices = simpan harga. */
function editHarga_(token, data) {
  const user = requireSession_(token);
  const id = String(data.invoice_id);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const inv = findRecord_(APP.SHEETS.INVOICE_HEADER, 'invoice_id', id);
    if (!inv) throw new Error('Invoice tidak ditemukan.');
    const sj = {};
    getRecords_(APP.SHEETS.INVOICE_DELIVERY).forEach(function(l) {
      if (String(l.invoice_id) === id) sj[String(l.delivery_id)] = '';
    });
    getRecords_(APP.SHEETS.DELIVERY_HEADER).forEach(function(h) {
      if (String(h.delivery_id) in sj) sj[String(h.delivery_id)] = h.delivery_no;
    });
    const details = getRecords_(APP.SHEETS.DELIVERY_DETAIL).filter(function(x) {
      return String(x.delivery_id) in sj;
    });

    if (!data.prices) {
      return details.map(function(x) {
        return { delivery_detail_id: x.delivery_detail_id, sj: sj[String(x.delivery_id)], uraian: x.uraian,
          ukuran: x.ukuran, qty: x.qty, satuan: x.satuan, harga_satuan: x.harga_satuan, jumlah: x.jumlah };
      });
    }

    const paid = getRecords_(APP.SHEETS.PAYMENT_ALLOCATION).some(function(a) {
      return String(a.invoice_id) === id;
    });
    if (paid || String(inv.status).toUpperCase() !== 'OPEN' || String(inv.source_system).toUpperCase() !== 'WEB') {
      throw new Error('Harga Invoice ini tidak dapat diubah (data arsip atau sudah ada pembayaran).');
    }
    const changes = data.prices.map(function(p) {
      const row = details.find(function(x) {
        return String(x.delivery_detail_id) === String(p.delivery_detail_id);
      });
      const price = Number(p.harga_satuan);
      if (!row || !isFinite(price) || price < 0) throw new Error('Harga barang tidak valid.');
      return { row: row._row, price: price, total: roundMoney_(Number(row.qty || 0) * price) };
    });
    changes.forEach(function(c) {
      updateObject_(APP.SHEETS.DELIVERY_DETAIL, c.row, { harga_satuan: c.price, jumlah: c.total });
    });
    logActivity_(user, 'UBAH_HARGA', 'Invoice_Header', id, null, { prices: data.prices });
    return true;
  } finally {
    lock.releaseLock();
  }
}

/** Rincian semua Invoice yang masih bisa diedit, sekali baca, agar form Edit langsung terisi. */
function semuaHarga_(token) {
  requireSession_(token);
  const hasil = {};
  getRecords_(APP.SHEETS.INVOICE_HEADER).forEach(function(i) {
    if (String(i.status).toUpperCase() === 'OPEN' && String(i.source_system).toUpperCase() === 'WEB') {
      hasil[String(i.invoice_id)] = [];
    }
  });
  const noSj = {};
  getRecords_(APP.SHEETS.DELIVERY_HEADER).forEach(function(h) { noSj[String(h.delivery_id)] = h.delivery_no; });
  const milik = {};
  getRecords_(APP.SHEETS.INVOICE_DELIVERY).forEach(function(l) {
    if (hasil[String(l.invoice_id)]) milik[String(l.delivery_id)] = String(l.invoice_id);
  });
  getRecords_(APP.SHEETS.DELIVERY_DETAIL).forEach(function(x) {
    const inv = milik[String(x.delivery_id)];
    if (!inv) return;
    hasil[inv].push({ delivery_detail_id: x.delivery_detail_id, sj: noSj[String(x.delivery_id)], uraian: x.uraian,
      ukuran: x.ukuran, qty: x.qty, satuan: x.satuan, harga_satuan: x.harga_satuan, jumlah: x.jumlah });
  });
  return hasil;
}

/** Nomor Surat Jalan dan subtotal (sebelum PPN) tiap Invoice, untuk daftar Invoice. */
function ringkasan_(token) {
  requireSession_(token);
  const noSj = {};
  getRecords_(APP.SHEETS.DELIVERY_HEADER).forEach(function(h) { noSj[String(h.delivery_id)] = String(h.delivery_no); });
  const milik = {};
  getRecords_(APP.SHEETS.INVOICE_DELIVERY).forEach(function(l) {
    milik[String(l.delivery_id)] = String(l.invoice_id);
  });

  const hasil = {};
  const catat = function(invoiceId) {
    return hasil[invoiceId] || (hasil[invoiceId] = { sj: [], subtotal: 0 });
  };
  const tambahSj = function(item, deliveryId) {
    const no = noSj[deliveryId];
    if (no && item.sj.indexOf(no) < 0) item.sj.push(no);
  };
  Object.keys(milik).forEach(function(deliveryId) { tambahSj(catat(milik[deliveryId]), deliveryId); });
  getRecords_(APP.SHEETS.DELIVERY_DETAIL).forEach(function(x) {
    const deliveryId = String(x.delivery_id);
    // Data lama bisa tidak punya baris di Invoice_Delivery.
    const invoiceId = milik[deliveryId] || String(x.legacy_invoice_id || '');
    if (!invoiceId) return;
    const item = catat(invoiceId);
    tambahSj(item, deliveryId);
    item.subtotal = roundMoney_(item.subtotal + Number(x.jumlah || 0));
  });
  Object.keys(hasil).forEach(function(id) { hasil[id].sj = hasil[id].sj.join(', '); });
  return hasil;
}
