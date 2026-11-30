document.addEventListener('DOMContentLoaded', () => {
  // 1. หน้าสินค้า (product.html)
  const productListEl = document.getElementById('product-list');
  const filterBarEl = document.getElementById('filter-bar');

  if (productListEl) {
    initProductPage(productListEl, filterBarEl);
  }

  // 2. หน้าสั่งซื้อ (order.html)
  const orderFormEl = document.getElementById('orderForm');
  if (orderFormEl) {
    initOrderPage(orderFormEl);
  }

  // 3. หน้าแอดมิน (admin.html)
  const ordersTableBody = document.querySelector('#ordersTable tbody');
  if (ordersTableBody) {
    initAdminPage(ordersTableBody);
  }
});

/* ==========================================================================
   1. Product Page Logic (product.html)
   ========================================================================== */
function initProductPage(productListEl, filterBarEl) {
  let allProducts = [];
  const urlParams = new URLSearchParams(window.location.search);
  let currentMood = (urlParams.get('mood') || 'all').toLowerCase();

  // สร้างปุ่มกรองใน #filter-bar
  if (filterBarEl) {
    const moods = [
      { key: 'all', label: 'ทั้งหมด' },
      { key: 'fresh', label: 'Fresh' },
      { key: 'sweet', label: 'Sweet' },
      { key: 'confident', label: 'Confident' },
      { key: 'romance', label: 'Romance' }
    ];

    filterBarEl.innerHTML = moods
      .map(
        (m) => `
        <button type="button" class="filter-btn ${currentMood === m.key ? 'active' : ''}" data-mood="${m.key}">
          ${m.key !== 'all' ? `<span class="mood-${m.key}"><span class="mood-dot"></span></span>` : ''}
          ${m.label}
        </button>`
      )
      .join('');

    filterBarEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;

      currentMood = btn.dataset.mood;

      // อัปเดตสถานะ active ของปุ่ม
      filterBarEl.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      renderProducts(allProducts, currentMood, productListEl);
    });
  }

  // โหลดข้อมูลจาก products.json
  fetch('products.json')
    .then((res) => {
      if (!res.ok) throw new Error('ไม่สามารถโหลดไฟล์ products.json ได้');
      return res.json();
    })
    .then((data) => {
      allProducts = data;
      renderProducts(allProducts, currentMood, productListEl);
    })
    .catch((err) => {
      console.error(err);
      productListEl.innerHTML = '<p style="text-align:center; width:100%;">ไม่สามารถโหลดข้อมูลสินค้าได้ในขณะนี้</p>';
    });
}

function renderProducts(products, mood, container) {
  const filtered =
    mood === 'all'
      ? products
      : products.filter((p) => p.mood && p.mood.toLowerCase() === mood);

  if (filtered.length === 0) {
    container.innerHTML = '<p style="text-align:center; width:100%;">ไม่พบสินค้าในหมวดหมู่นี้</p>';
    return;
  }

  container.innerHTML = filtered
    .map((product) => {
      const orderUrl = `order.html?item=${encodeURIComponent(product.name)}&price=${encodeURIComponent(product.price)}`;
      return `
        <article class="product-card mood-${product.mood}">
          <div class="product-image-wrap">
            <img src="${product.image}" alt="${product.name}" loading="lazy">
          </div>
          <div class="product-meta">
            <span><span class="mood-dot"></span>${product.mood}</span>
            <span>${product.size || ''}</span>
          </div>
          <h3 class="product-title">${product.name}</h3>
          <p class="product-desc">${product.description || ''}</p>
          <div class="product-footer">
            <span class="product-price">฿${product.price}</span>
            <a href="${orderUrl}" class="btn btn-sm">สั่งซื้อ</a>
          </div>
        </article>
      `;
    })
    .join('');
}

/* ==========================================================================
   2. Order Page Logic (order.html)
   ========================================================================== */
function initOrderPage(formEl) {
  const urlParams = new URLSearchParams(window.location.search);
  const itemParam = urlParams.get('item');
  const priceParam = urlParams.get('price');

  const itemsInput = document.getElementById('items');
  const totalInput = document.getElementById('total');

  // เติมข้อมูลลงในฟอร์มอัตโนมัติเมื่อโหลดหน้า
  if (itemsInput && itemParam !== null) {
    itemsInput.value = itemParam;
  }
  if (totalInput && priceParam !== null) {
    totalInput.value = priceParam;
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();

    const submitBtn = formEl.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'กำลังส่งคำสั่งซื้อ...';
    }

    const payload = {
      customerName: document.getElementById('customerName').value.trim(),
      contact: document.getElementById('contact').value.trim(),
      items: document.getElementById('items').value.trim(),
      total: document.getElementById('total').value.trim(),
      note: document.getElementById('note').value.trim()
    };

    fetch('https://script.google.com/macros/s/AKfycby1RdjughijqvmxonlSR6MhNbWrnVZfByAEgU9VZPRTH6lYdQZHuLANuU5UEB4kxHFC/exec', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
      .then(() => {
        window.location.href = 'thankyou.html';
      })
      .catch((error) => {
        console.error(error);
        alert('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'ยืนยันสั่งซื้อ';
        }
      });
  });
}

/* ==========================================================================
   3. Admin Page Logic (admin.html)
   ========================================================================== */
function initAdminPage(tbodyEl) {
  const csvUrl =
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vRKp8aAH3MBnELNSXoxqSqfvFXj-HBSIjUHY2gDWzEpRZGDr-A9XO2Hjxtz-pMS_BhZVctGzo_gj7kx/pub?gid=0&single=true&output=csv';

  tbodyEl.innerHTML = '<tr><td colspan="6" style="text-align:center;">กำลังโหลดข้อมูลคำสั่งซื้อ...</td></tr>';

  fetch(csvUrl)
    .then((res) => {
      if (!res.ok) throw new Error('ไม่สามารถดึงข้อมูล CSV ได้');
      return res.text();
    })
    .then((csvText) => {
      const rows = parseCSV(csvText);

      // แถวแรกเป็น Header (ถ้ามีข้อมูลอย่างน้อย 2 แถว ให้ตัด Header ออกแล้วกลับลำดับจากล่าสุดขึ้นก่อน)
      const dataRows = rows.length > 1 ? rows.slice(1).reverse() : [];

      if (dataRows.length === 0) {
        tbodyEl.innerHTML = '<tr><td colspan="6" style="text-align:center;">ยังไม่มีรายการสั่งซื้อ</td></tr>';
        return;
      }

      tbodyEl.innerHTML = dataRows
        .map((cols) => {
          const timestamp = escapeHTML(cols[0] || '');
          const customerName = escapeHTML(cols[1] || '');
          const contact = escapeHTML(cols[2] || '');
          const items = escapeHTML(cols[3] || '');
          const total = escapeHTML(cols[4] || '');
          const note = escapeHTML(cols[5] || '');

          return `
            <tr>
              <td>${timestamp}</td>
              <td>${customerName}</td>
              <td>${contact}</td>
              <td>${items}</td>
              <td>${total}</td>
              <td>${note}</td>
            </tr>
          `;
        })
        .join('');
    })
    .catch((err) => {
      console.error(err);
      tbodyEl.innerHTML =
        '<tr><td colspan="6" style="text-align:center;">เกิดข้อผิดพลาดในการโหลดข้อมูลคำสั่งซื้อ</td></tr>';
    });
}

// ฟังก์ชัน Parse CSV แบบเขียนเอง (รองรับข้อความที่มีเครื่องหมายจุลภาค , หรือขึ้นบรรทัดใหม่ในเครื่องหมายคำพูด "")
function parseCSV(text) {
  const rows = [];
  let row = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        current += '"';
        i++; // ข้ามเครื่องหมายคำพูดที่ซ้อนกัน ""
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(current.trim());
      current = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++; // ข้าม \n ในกรณี \r\n
      }
      row.push(current.trim());
      if (row.some((cell) => cell !== '')) {
        rows.push(row);
      }
      row = [];
      current = '';
    } else {
      current += char;
    }
  }

  // เก็บข้อมูลตัวสุดท้ายถ้ายังมีเหลือ
  if (current !== '' || row.length > 0) {
    row.push(current.trim());
    if (row.some((cell) => cell !== '')) {
      rows.push(row);
    }
  }

  return rows;
}

// ป้องกัน XSS เมื่อนำข้อมูลจาก CSV มาแสดงใน HTML
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}