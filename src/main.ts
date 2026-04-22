import { invoke } from '@tauri-apps/api/core';

// ============================================
// GASTER SYMBOLS & UTILS
// ============================================

const GASTER_SYMBOLS = ['✦','✧','✩','✪','✫','✬','✭','✮','✯','✰','◈','◉','◊','○','●','◐','◑','◒','◓','◔','◕','◖','◗','◘','◙','◚','◛','◜','◝','◞','◟','◠','◡','◢','◣','◤','◥','◦','◧','◨','◩','◪','◫','◬','◭','◮','◯','❖','❘','❙','❚','☀','☁','☂','☃','☄','★','☆','☇','☈','☉','☊','☋','☌','☍','☎','☏','☐','☑','☒','☓','☔','☕','☖','☗','☘','☙','☚','☛','☜','☝','☞','☟','☠','☡','☢','☣','☤','☥','☦','☧','☨','☩','☪','☫','☬','☭','☮','☯','☰','☱','☲','☳','☴','☵','☶','☷','☸','☹','☺','☻','☼','☽','☾'];

// Генерирует строку символов ТОЧНО такой же длины, как ввод
function getGasterMask(length: number): string {
  let result = '';
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * GASTER_SYMBOLS.length);
    result += GASTER_SYMBOLS[randomIndex];
  }
  return result;
}

function showNotification(message: string, type: 'error' | 'success' = 'success') {
  const notif = document.createElement('div');
  notif.className = `notification ${type}`;
  notif.textContent = message;
  document.body.appendChild(notif);
  setTimeout(() => {
    notif.style.opacity = '0';
    notif.style.transition = 'opacity 0.3s';
    setTimeout(() => notif.remove(), 300);
  }, 3000);
}

// ============================================
// INTERFACES
// ============================================

interface Product {
  product_id: number;
  name: string;
  article: string;
  unit: string;
  price: number;
  quantity: number;
  supplier_name: string;
  staff_name: string;
  min_quantity: number;
}

interface User {
  user_id: number;
  login: string;
  role: string;
  full_name: string;
}

interface Supplier {
  supplier_id: number;
  name: string;
  contact_person?: string;
  phone?: string;
  email?: string;
}

interface Receiver {
  receiver_id: number;
  name: string;
  contact_person?: string;
  phone?: string;
  email?: string;
}

interface WarehouseStaff {
  staff_id: number;
  full_name: string;
  position?: string;
  phone?: string;
  email?: string;
}

let currentUser: User | null = null;
let currentProducts: Product[] = [];
let suppliers: Supplier[] = [];
let receivers: Receiver[] = [];
let staffList: WarehouseStaff[] = [];
let selectedProductId: number | null = null;

// ============================================
// API CALLS
// ============================================

async function login(login: string, password: string): Promise<User> {
  return await invoke('login', { request: { login, password } });
}

async function register(login: string, password: string, fullName: string): Promise<string> {
  return await invoke('register', { request: { login, password, full_name: fullName } });
}

async function getProducts(): Promise<Product[]> {
  return await invoke('get_products');
}

async function addProduct(product: any): Promise<string> {
  return await invoke('add_product', { request: product });
}

async function updateProduct(product: any): Promise<string> {
  return await invoke('update_product', { request: product });
}

async function deleteProduct(productId: number): Promise<string> {
  return await invoke('delete_product', { productId });
}

async function addMovement(request: any): Promise<string> {
  return await invoke('add_movement', { request });
}

async function getSuppliers(): Promise<Supplier[]> {
  return await invoke('get_suppliers');
}

async function addSupplier(supplier: any): Promise<string> {
  return await invoke('add_supplier', { request: supplier });
}

async function updateSupplier(supplier: any): Promise<string> {
  return await invoke('update_supplier', { request: supplier });
}

async function deleteSupplier(supplierId: number): Promise<string> {
  return await invoke('delete_supplier', { supplierId });
}

async function getReceivers(): Promise<Receiver[]> {
  return await invoke('get_receivers');
}

async function addReceiver(receiver: any): Promise<string> {
  return await invoke('add_receiver', { request: receiver });
}

async function updateReceiver(receiver: any): Promise<string> {
  return await invoke('update_receiver', { request: receiver });
}

async function deleteReceiver(receiverId: number): Promise<string> {
  return await invoke('delete_receiver', { receiverId });
}

async function getWarehouseStaff(): Promise<WarehouseStaff[]> {
  return await invoke('get_warehouse_staff');
}

async function addWarehouseStaff(staff: any): Promise<string> {
  return await invoke('add_warehouse_staff', { request: staff });
}

async function updateWarehouseStaff(staff: any): Promise<string> {
  return await invoke('update_warehouse_staff', { request: staff });
}

async function deleteWarehouseStaff(staffId: number): Promise<string> {
  return await invoke('delete_warehouse_staff', { staffId });
}

// ============================================
// UI FUNCTIONS
// ============================================

// Исправленная функция маскировки: 1 буква = 1 символ
function setupPasswordMasking(inputId: string, displayId: string) {
  const input = document.getElementById(inputId) as HTMLInputElement;
  const display = document.getElementById(displayId);
  
  if (input && display) {
    const updateMask = () => {
      // Жестко генерируем нужное количество символов
      (display as HTMLElement).textContent = getGasterMask(input.value.length);
    };

    input.addEventListener('input', updateMask);
    
    // Очищаем дисплей, если поле пустое
    input.addEventListener('blur', () => {
        if (!input.value) (display as HTMLElement).textContent = '';
    });
  }
}

function showAuthForm() {
  const app = document.getElementById('app');
  if (!app) return;
  
  app.innerHTML = `
    <div class="container">
      <h1>SYSTEM ACCESS</h1>
      <div class="auth-subtitle">SECURE TERMINAL v1.0</div>
      
      <div class="auth-tabs">
        <button id="loginTab" class="active">ВХОД</button>
        <button id="registerTab">РЕГИСТРАЦИЯ</button>
        <button id="infoTab">ИНФО</button>
      </div>
      
      <div id="loginForm" class="auth-form">
        <form id="authForm">
          <div class="form-group">
            <label>Идентификатор</label>
            <input type="text" id="login" required autocomplete="username" placeholder="LOGIN" />
          </div>
          <div class="form-group">
            <label>Ключ доступа</label>
            <div class="password-wrapper">
              <input type="password" id="password" required autocomplete="current-password" />
              <div class="password-display" id="passwordDisplay"></div>
            </div>
          </div>
          <button type="submit" class="btn-login">ПОДКЛЮЧИТЬСЯ</button>
        </form>
      </div>
      
      <div id="registerForm" class="auth-form" style="display:none">
        <form id="regForm">
          <div class="form-group">
            <label>Новый идентификатор</label>
            <input type="text" id="regLogin" required autocomplete="username" />
          </div>
          <div class="form-group">
            <label>Ключ доступа</label>
            <div class="password-wrapper">
              <input type="password" id="regPassword" required autocomplete="new-password" />
              <div class="password-display" id="regPasswordDisplay"></div>
            </div>
          </div>
          <div class="form-group">
            <label>Подтверждение ключа</label>
            <div class="password-wrapper">
              <input type="password" id="regPassword2" required autocomplete="new-password" />
              <div class="password-display" id="regPassword2Display"></div>
            </div>
          </div>
          <div class="form-group">
            <label>Полное имя</label>
            <input type="text" id="regFullName" required />
          </div>
          <button type="submit" class="btn-login">СОЗДАТЬ ЗАПИСЬ</button>
        </form>
      </div>
      
      <div id="infoForm" class="auth-form" style="display:none">
        <div class="info-content" style="text-align:center; color: var(--text-dim);">
          <h3 style="color:var(--accent-yellow)">СКЛАД</h3>
          <p>Версия ядра: 1.0.4</p>
          <p>Статус: пока поживет ;)</p>
          <br>
        </div>
      </div>
      
      <div id="error" class="error-message" style="display:none; color:var(--accent-red); text-align:center; margin-top:10px;"></div>
    </div>
  `;

  // Setup masking
  setupPasswordMasking('password', 'passwordDisplay');
  setupPasswordMasking('regPassword', 'regPasswordDisplay');
  setupPasswordMasking('regPassword2', 'regPassword2Display');

  // Tabs logic
  const loginTab = document.getElementById('loginTab');
  const registerTab = document.getElementById('registerTab');
  const infoTab = document.getElementById('infoTab');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const infoForm = document.getElementById('infoForm');
  
  // Исправленная функция switchTab без лишних аргументов
  const switchTab = (activeTab: HTMLElement | null, activeForm: HTMLElement | null) => {
    // Скрываем все формы и убираем активный класс у всех вкладок
    [loginTab, registerTab, infoTab].forEach(t => t?.classList.remove('active'));
    [loginForm, registerForm, infoForm].forEach(f => { if(f) f.style.display = 'none'; });
    
    // Показываем нужные
    if (activeTab) activeTab.classList.add('active');
    if (activeForm) activeForm.style.display = 'block';
  };

  loginTab?.addEventListener('click', () => switchTab(loginTab, loginForm));
  registerTab?.addEventListener('click', () => switchTab(registerTab, registerForm));
  infoTab?.addEventListener('click', () => switchTab(infoTab, infoForm));

  // Login Handler
  document.getElementById('authForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const l = (document.getElementById('login') as HTMLInputElement).value;
    const p = (document.getElementById('password') as HTMLInputElement).value;
    try {
      currentUser = await login(l, p);
      await loadData();
      showMainWindow();
      showNotification(`ДОБРО ПОЖАЛОВАТЬ, ${currentUser.full_name}`, 'success');
    } catch (err) {
      const errDiv = document.getElementById('error');
      if(errDiv) { errDiv.textContent = String(err); errDiv.style.display = 'block'; }
      showNotification('ОШИБКА ДОСТУПА', 'error');
    }
  });

  // Register Handler
  document.getElementById('regForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const l = (document.getElementById('regLogin') as HTMLInputElement).value;
    const p1 = (document.getElementById('regPassword') as HTMLInputElement).value;
    const p2 = (document.getElementById('regPassword2') as HTMLInputElement).value;
    const name = (document.getElementById('regFullName') as HTMLInputElement).value;
    
    if (p1 !== p2) {
      showNotification('КЛЮЧИ НЕ СОВПАДАЮТ', 'error');
      return;
    }
    
    try {
      await register(l, p1, name);
      showNotification('ЗАПИСЬ СОЗДАНА. ВОЙДИТЕ.', 'success');
      loginTab?.click();
    } catch (err) {
      showNotification(String(err), 'error');
    }
  });
}

async function loadData() {
  currentProducts = await getProducts();
  suppliers = await getSuppliers();
  receivers = await getReceivers();
  staffList = await getWarehouseStaff();
}

function getRoleButtons(): string {
  if (!currentUser) return '';
  
  let buttons = '';
  if (['admin', 'staff'].includes(currentUser.role)) {
    // Добавлен класс btn-add
    buttons += '<button id="addProductBtn" class="btn-steampunk btn-add">[+] ТОВАР</button>';
    // Добавлен класс btn-income
    buttons += '<button id="incomeBtn" class="btn-steampunk btn-income">[↓] ПРИХОД</button>';
    // Добавлен класс btn-outcome
    buttons += '<button id="outcomeBtn" class="btn-steampunk btn-outcome">[↑] РАСХОД</button>';
  }
  
  if (currentUser.role === 'admin') {
    // Добавлен класс btn-edit
    buttons += '<button id="editProductBtn" class="btn-steampunk btn-edit">[✎] ИЗМ.</button>';
    // Добавлен класс btn-delete
    buttons += '<button id="deleteProductBtn" class="btn-steampunk btn-delete">[×] УДАЛ.</button>';
    
    // ВАЖНО: Добавлены уникальные классы для цвета!
    buttons += '<button id="suppliersBtn" class="btn-steampunk btn-suppliers">ПОСТАВЩИКИ</button>';
    buttons += '<button id="receiversBtn" class="btn-steampunk btn-receivers">ПОЛУЧАТЕЛИ</button>';
    buttons += '<button id="staffBtn" class="btn-steampunk btn-staff">ПЕРСОНАЛ</button>';
  }
  
  // ВАЖНО: Добавлен класс btn-refresh
  buttons += '<button id="refreshBtn" class="btn-steampunk btn-refresh">[↻] ОБНОВИТЬ</button>';
  
  return buttons;
}

function renderProductsTable(products: Product[]): string {
  return products.map(p => `
    <tr data-product-id="${p.product_id}">
      <td>${p.article}</td>
      <td>${p.name}</td>
      <td>${p.unit}</td>
      <td>${p.price.toFixed(2)}</td>
      <td class="${p.quantity <= p.min_quantity ? 'critical-stock' : ''}">${p.quantity}</td>
      <td>${p.supplier_name}</td>
      <td>${p.staff_name}</td>
    </tr>
  `).join('');
}

function showMainWindow() {
  const app = document.getElementById('app');
  if (!app) return;
  
  app.innerHTML = `
    <div class="main-container">
      <div class="header">
        <h1>СКЛАДской МОДУЛЬ</h1>
        <div class="user-info">
          <span>${currentUser?.full_name}</span>
          <span style="color:var(--accent-cyan)">[${currentUser?.role.toUpperCase()}]</span>
          <button id="logoutBtn" class="btn-steampunk btn-logout">ВЫХОД</button>
        </div>
      </div>
      
      <div class="toolbar">
        ${getRoleButtons()}
      </div>
      
      <div class="filters">
        <input type="text" id="searchInput" placeholder=">> ПОИСК ПО БАЗЕ..." />
      </div>
      
      <div class="table-container">
        <table id="productsTable">
          <thead>
            <tr>
              <th>АРТИКУЛ</th>
              <th>НАЗВАНИЕ</th>
              <th>ЕД.</th>
              <th>ЦЕНА</th>
              <th>ОСТАТОК</th>
              <th>ПОСТАВЩИК</th>
              <th>ОТВЕТСТВЕННЫЙ</th>
            </tr>
          </thead>
          <tbody id="productsTableBody">
            ${renderProductsTable(currentProducts)}
          </tbody>
        </table>
      </div>
      
      <div class="stats">
        <span>ПОЗИЦИЙ: ${currentProducts.length}</span>
        <span>ОБЩАЯ СТОИМОСТЬ: ${currentProducts.reduce((sum, p) => sum + (p.price * p.quantity), 0).toFixed(2)} RUB</span>
      </div>
    </div>
    
    <!-- Product Modal -->
    <div id="productModal" class="modal" style="display:none">
      <div class="modal-content">
        <div class="modal-header">
          <h2 id="productModalTitle">ТОВАР</h2>
          <span class="close">&times;</span>
        </div>
        <form id="productForm">
          <div class="modal-body">
            <input type="hidden" id="productId" />
            <div class="form-group"><label>Название</label><input type="text" id="prodName" required /></div>
            <div class="form-group"><label>Артикул</label><input type="text" id="prodArticle" required /></div>
            <div class="form-group">
                <label>Ед. изм.</label>
                <select id="prodUnit"><option value="шт">шт</option><option value="кг">кг</option><option value="л">л</option></select>
            </div>
            <div class="form-group"><label>Цена</label><input type="number" id="prodPrice" step="0.01" required /></div>
            <div class="form-group"><label>Количество</label><input type="number" id="prodQuantity" required /></div>
            <div class="form-group">
                <label>Поставщик</label>
                <select id="prodSupplier">${suppliers.map(s => `<option value="${s.supplier_id}">${s.name}</option>`).join('')}</select>
            </div>
            <div class="form-group">
                <label>Кладовщик</label>
                <select id="prodStaff">${staffList.map(s => `<option value="${s.staff_id}">${s.full_name}</option>`).join('')}</select>
            </div>
            <div class="form-group"><label>Мин. остаток</label><input type="number" id="prodMinQuantity" value="0" /></div>
          </div>
          <div class="modal-buttons">
            <button type="button" class="cancel-btn close-modal">ОТМЕНА</button>
            <button type="submit" class="btn-primary">СОХРАНИТЬ</button>
          </div>
        </form>
      </div>
    </div>
    
    <!-- Movement Modal -->
    <div id="movementModal" class="modal" style="display:none">
      <div class="modal-content">
        <div class="modal-header">
          <h2 id="modalTitle">ОПЕРАЦИЯ</h2>
          <span class="close">&times;</span>
        </div>
        <form id="movementForm">
          <div class="modal-body">
            <div class="form-group">
                <label>Товар</label>
                <select id="movementProductId" required>${currentProducts.map(p => `<option value="${p.product_id}">${p.name} (${p.quantity})</option>`).join('')}</select>
            </div>
            <div class="form-group"><label>Количество</label><input type="number" id="movementQuantity" required min="1" /></div>
            <div class="form-group" id="supplierGroup">
                <label>Поставщик</label>
                <select id="movementSupplierId">${suppliers.map(s => `<option value="${s.supplier_id}">${s.name}</option>`).join('')}</select>
            </div>
            <div class="form-group" id="receiverGroup" style="display:none">
                <label>Получатель</label>
                <select id="movementReceiverId">${receivers.map(r => `<option value="${r.receiver_id}">${r.name}</option>`).join('')}</select>
            </div>
            <div class="form-group"><label>Документ №</label><input type="text" id="movementDocumentNumber" /></div>
            <div class="form-group"><label>Комментарий</label><textarea id="movementComment" rows="2"></textarea></div>
          </div>
          <div class="modal-buttons">
            <button type="button" class="cancel-btn close-modal">ОТМЕНА</button>
            <button type="submit" class="btn-primary">ВЫПОЛНИТЬ</button>
          </div>
        </form>
      </div>
    </div>
  `;

  // Handlers
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    currentUser = null;
    showAuthForm();
  });

  document.getElementById('refreshBtn')?.addEventListener('click', async () => {
    await loadData();
    showMainWindow();
    showNotification('ДАННЫЕ ОБНОВЛЕНЫ', 'success');
  });

  document.getElementById('searchInput')?.addEventListener('input', (e) => {
    const term = (e.target as HTMLInputElement).value.toLowerCase();
    const filtered = currentProducts.filter(p => p.name.toLowerCase().includes(term) || p.article.toLowerCase().includes(term));
    const tbody = document.getElementById('productsTableBody');
    if (tbody) tbody.innerHTML = renderProductsTable(filtered);
  });

  document.getElementById('productsTableBody')?.addEventListener('click', (e) => {
    const row = (e.target as HTMLElement).closest('tr');
    if (row) {
      selectedProductId = parseInt(row.getAttribute('data-product-id') || '0');
      document.querySelectorAll('#productsTableBody tr').forEach(r => r.classList.remove('selected'));
      row.classList.add('selected');
    }
  });

  // Actions
  if (['admin', 'staff'].includes(currentUser?.role || '')) {
    document.getElementById('addProductBtn')?.addEventListener('click', () => showProductModal());
    document.getElementById('incomeBtn')?.addEventListener('click', () => showMovementModal('IN'));
    document.getElementById('outcomeBtn')?.addEventListener('click', () => showMovementModal('OUT'));
  }
  
  if (currentUser?.role === 'admin') {
    document.getElementById('editProductBtn')?.addEventListener('click', () => {
        if(selectedProductId) {
            const p = currentProducts.find(x => x.product_id === selectedProductId);
            if(p) showProductModal(p);
        } else showNotification('ВЫБЕРИТЕ СТРОКУ', 'error');
    });
    document.getElementById('deleteProductBtn')?.addEventListener('click', async () => {
        if(selectedProductId && confirm('Удалить?')) {
            await deleteProduct(selectedProductId);
            await loadData();
            showMainWindow();
        }
    });
    document.getElementById('suppliersBtn')?.addEventListener('click', showSuppliersModal);
    document.getElementById('receiversBtn')?.addEventListener('click', showReceiversModal);
    document.getElementById('staffBtn')?.addEventListener('click', showStaffModal);
  }

  // Close Modals - ИСПРАВЛЕНО (добавлено as HTMLElement)
  document.querySelectorAll('.close, .close-modal').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const modal = (e.target as HTMLElement).closest('.modal') as HTMLElement;
        if(modal) modal.style.display = 'none';
    });
  });
}

async function showProductModal(product?: Product) {
  const modal = document.getElementById('productModal');
  const title = document.getElementById('productModalTitle');
  if(!modal || !title) return;
  
  title.textContent = product ? 'РЕДАКТИРОВАНИЕ' : 'НОВЫЙ ТОВАР';
  
  const setVal = (id: string, val: any) => { const el = document.getElementById(id) as HTMLInputElement; if(el) el.value = val; };
  
  if(product) {
    setVal('productId', product.product_id);
    setVal('prodName', product.name);
    setVal('prodArticle', product.article);
    setVal('prodUnit', product.unit);
    setVal('prodPrice', product.price);
    setVal('prodQuantity', product.quantity);
    setVal('prodMinQuantity', product.min_quantity);
    
    const sSel = document.getElementById('prodSupplier') as HTMLSelectElement;
    const stSel = document.getElementById('prodStaff') as HTMLSelectElement;
    
    // Находим ID по имени (упрощенно, лучше хранить ID в объекте продукта)
    const sup = suppliers.find(s => s.name === product.supplier_name);
    const stf = staffList.find(s => s.full_name === product.staff_name);
    
    if(sSel && sup) sSel.value = String(sup.supplier_id);
    if(stSel && stf) stSel.value = String(stf.staff_id);
    
  } else {
    (document.getElementById('productForm') as HTMLFormElement).reset();
    setVal('productId', '');
  }
  
  modal.style.display = 'flex';
  
  document.getElementById('productForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = {
        product_id: (document.getElementById('productId') as HTMLInputElement).value ? parseInt((document.getElementById('productId') as HTMLInputElement).value) : null,
        name: (document.getElementById('prodName') as HTMLInputElement).value,
        article: (document.getElementById('prodArticle') as HTMLInputElement).value,
        unit: (document.getElementById('prodUnit') as HTMLSelectElement).value,
        price: parseFloat((document.getElementById('prodPrice') as HTMLInputElement).value),
        quantity: parseInt((document.getElementById('prodQuantity') as HTMLInputElement).value),
        supplier_id: parseInt((document.getElementById('prodSupplier') as HTMLSelectElement).value),
        staff_id: parseInt((document.getElementById('prodStaff') as HTMLSelectElement).value),
        min_quantity: parseInt((document.getElementById('prodMinQuantity') as HTMLInputElement).value) || 0
    };
    
    try {
        if(data.product_id) await updateProduct(data);
        else await addProduct(data);
        modal.style.display = 'none';
        await loadData();
        showMainWindow();
        showNotification('ГОТОВО', 'success');
    } catch(err) { showNotification(String(err), 'error'); }
  });
}

async function showMovementModal(type: 'IN' | 'OUT') {
  const modal = document.getElementById('movementModal');
  const title = document.getElementById('modalTitle');
  const sGrp = document.getElementById('supplierGroup');
  const rGrp = document.getElementById('receiverGroup');
  if(!modal || !title) return;
  
  title.textContent = type === 'IN' ? 'ПРИХОД' : 'РАСХОД';
  if(sGrp) sGrp.style.display = type === 'IN' ? 'block' : 'none';
  if(rGrp) rGrp.style.display = type === 'OUT' ? 'block' : 'none';
  
  modal.style.display = 'flex';
  
  document.getElementById('movementForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const req = {
        product_id: parseInt((document.getElementById('movementProductId') as HTMLSelectElement).value),
        quantity: parseInt((document.getElementById('movementQuantity') as HTMLInputElement).value),
        movement_type: type,
        supplier_id: type==='IN' ? parseInt((document.getElementById('movementSupplierId') as HTMLSelectElement).value) : null,
        receiver_id: type==='OUT' ? parseInt((document.getElementById('movementReceiverId') as HTMLSelectElement).value) : null,
        document_number: (document.getElementById('movementDocumentNumber') as HTMLInputElement).value,
        comment: (document.getElementById('movementComment') as HTMLTextAreaElement).value,
        staff_id: currentUser?.user_id
    };
    try {
        await addMovement(req);
        modal.style.display = 'none';
        await loadData();
        showMainWindow();
        showNotification('ОПЕРАЦИЯ ВЫПОЛНЕНА', 'success');
    } catch(err) { showNotification(String(err), 'error'); }
  });
}

// ============================================
// CRUD FOR SUPPLIERS
// ============================================

async function showSuppliersModal() {
  const suppliersData = await getSuppliers();
  const modalHtml = `
    <div id="suppliersModal" class="modal" style="display:flex">
      <div class="modal-content modal-large">
        <div class="modal-header">
          <h2>ПОСТАВЩИКИ</h2>
          <span class="close">&times;</span>
        </div>
        <div class="modal-body">
          <button id="addSupplierBtn" class="btn-steampunk btn-add" style="margin-bottom:15px">➕ Добавить</button>
          <div class="table-container" style="max-height: 400px;">
            <table class="data-table">
              <thead>
                <tr><th>ID</th><th>Название</th><th>Контакт</th><th>Телефон</th><th>Email</th><th>Действия</th></tr>
              </thead>
              <tbody id="suppliersTableBody">
                ${suppliersData.map(s => `
                  <tr data-supplier-id="${s.supplier_id}">
                    <td>${s.supplier_id}</td>
                    <td>${s.name}</td>
                    <td>${s.contact_person || '—'}</td>
                    <td>${s.phone || '—'}</td>
                    <td>${s.email || '—'}</td>
                    <td>
                      <button class="btn-small edit-supplier">✏️</button>
                      <button class="btn-small delete-supplier">🗑️</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHtml);
  
  const closeBtn = document.querySelector('#suppliersModal .close');
  if (closeBtn) closeBtn.addEventListener('click', () => closeSuppliersModal());
  
  const addBtn = document.getElementById('addSupplierBtn');
  if (addBtn) addBtn.addEventListener('click', () => showSupplierForm());
  
  document.querySelectorAll('.edit-supplier').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const target = e.target as HTMLElement;
      const row = target.closest('tr');
      const supplierId = parseInt(row?.getAttribute('data-supplier-id') || '0');
      const supplier = suppliersData.find(s => s.supplier_id === supplierId);
      if (supplier) showSupplierForm(supplier);
    });
  });
  
  document.querySelectorAll('.delete-supplier').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const target = e.target as HTMLElement;
      const row = target.closest('tr');
      const supplierId = parseInt(row?.getAttribute('data-supplier-id') || '0');
      if (confirm('Удалить поставщика?')) {
        await deleteSupplier(supplierId);
        closeSuppliersModal();
        showSuppliersModal();
        showNotification('Поставщик удалён', 'success');
      }
    });
  });
}

function showSupplierForm(supplier?: Supplier) {
  const formHtml = `
    <div id="supplierFormModal" class="modal" style="display:flex">
      <div class="modal-content">
        <div class="modal-header">
          <h2>${supplier ? 'РЕДАКТИРОВАНИЕ' : 'НОВЫЙ ПОСТАВЩИК'}</h2>
          <span class="close">&times;</span>
        </div>
        <form id="supplierForm">
          <div class="modal-body">
            <input type="hidden" id="supplierId" value="${supplier?.supplier_id || ''}" />
            <div class="form-group"><label>Название</label><input type="text" id="supplierName" value="${supplier?.name || ''}" required /></div>
            <div class="form-group"><label>Контактное лицо</label><input type="text" id="supplierContact" value="${supplier?.contact_person || ''}" /></div>
            <div class="form-group"><label>Телефон</label><input type="text" id="supplierPhone" value="${supplier?.phone || ''}" /></div>
            <div class="form-group"><label>Email</label><input type="email" id="supplierEmail" value="${supplier?.email || ''}" /></div>
          </div>
          <div class="modal-buttons">
            <button type="button" class="cancel-btn close-modal">ОТМЕНА</button>
            <button type="submit" class="btn-primary">СОХРАНИТЬ</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', formHtml);
  
  const closeModal = () => {
    const modal = document.getElementById('supplierFormModal');
    if (modal) modal.remove();
  };
  
  document.querySelector('#supplierFormModal .close')?.addEventListener('click', closeModal);
  document.querySelector('#supplierFormModal .close-modal')?.addEventListener('click', closeModal);
  
  document.getElementById('supplierForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const supplierId = (document.getElementById('supplierId') as HTMLInputElement).value;
    const supplierData = {
        supplier_id: supplierId ? parseInt(supplierId) : null,
        name: (document.getElementById('supplierName') as HTMLInputElement).value,
        contact_person: (document.getElementById('supplierContact') as HTMLInputElement).value || null,
        phone: (document.getElementById('supplierPhone') as HTMLInputElement).value || null,
        email: (document.getElementById('supplierEmail') as HTMLInputElement).value || null,
    };
    
    try {
        if (supplierData.supplier_id) await updateSupplier(supplierData);
        else await addSupplier(supplierData);
        closeModal();
        closeSuppliersModal();
        showSuppliersModal();
        showNotification('Сохранено', 'success');
    } catch (err) { showNotification(String(err), 'error'); }
  });
}

function closeSuppliersModal() {
  const modal = document.getElementById('suppliersModal');
  if (modal) modal.remove();
}

// ============================================
// CRUD FOR RECEIVERS
// ============================================

async function showReceiversModal() {
  const receiversData = await getReceivers();
  const modalHtml = `
    <div id="receiversModal" class="modal" style="display:flex">
      <div class="modal-content modal-large">
        <div class="modal-header">
          <h2>ПОЛУЧАТЕЛИ</h2>
          <span class="close">&times;</span>
        </div>
        <div class="modal-body">
          <button id="addReceiverBtn" class="btn-steampunk btn-add" style="margin-bottom:15px">➕ Добавить</button>
          <div class="table-container" style="max-height: 400px;">
            <table class="data-table">
              <thead>
                <tr><th>ID</th><th>Название</th><th>Контакт</th><th>Телефон</th><th>Email</th><th>Действия</th></tr>
              </thead>
              <tbody id="receiversTableBody">
                ${receiversData.map(r => `
                  <tr data-receiver-id="${r.receiver_id}">
                    <td>${r.receiver_id}</td>
                    <td>${r.name}</td>
                    <td>${r.contact_person || '—'}</td>
                    <td>${r.phone || '—'}</td>
                    <td>${r.email || '—'}</td>
                    <td>
                      <button class="btn-small edit-receiver">✏️</button>
                      <button class="btn-small delete-receiver">🗑️</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHtml);
  
  const closeBtn = document.querySelector('#receiversModal .close');
  if (closeBtn) closeBtn.addEventListener('click', () => closeReceiversModal());
  
  const addBtn = document.getElementById('addReceiverBtn');
  if (addBtn) addBtn.addEventListener('click', () => showReceiverForm());
  
  document.querySelectorAll('.edit-receiver').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const target = e.target as HTMLElement;
      const row = target.closest('tr');
      const receiverId = parseInt(row?.getAttribute('data-receiver-id') || '0');
      const receiver = receiversData.find(r => r.receiver_id === receiverId);
      if (receiver) showReceiverForm(receiver);
    });
  });
  
  document.querySelectorAll('.delete-receiver').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const target = e.target as HTMLElement;
      const row = target.closest('tr');
      const receiverId = parseInt(row?.getAttribute('data-receiver-id') || '0');
      if (confirm('Удалить получателя?')) {
        await deleteReceiver(receiverId);
        closeReceiversModal();
        showReceiversModal();
        showNotification('Получатель удалён', 'success');
      }
    });
  });
}

function showReceiverForm(receiver?: Receiver) {
  const formHtml = `
    <div id="receiverFormModal" class="modal" style="display:flex">
      <div class="modal-content">
        <div class="modal-header">
          <h2>${receiver ? 'РЕДАКТИРОВАНИЕ' : 'НОВЫЙ ПОЛУЧАТЕЛЬ'}</h2>
          <span class="close">&times;</span>
        </div>
        <form id="receiverForm">
          <div class="modal-body">
            <input type="hidden" id="receiverId" value="${receiver?.receiver_id || ''}" />
            <div class="form-group"><label>Название</label><input type="text" id="receiverName" value="${receiver?.name || ''}" required /></div>
            <div class="form-group"><label>Контактное лицо</label><input type="text" id="receiverContact" value="${receiver?.contact_person || ''}" /></div>
            <div class="form-group"><label>Телефон</label><input type="text" id="receiverPhone" value="${receiver?.phone || ''}" /></div>
            <div class="form-group"><label>Email</label><input type="email" id="receiverEmail" value="${receiver?.email || ''}" /></div>
          </div>
          <div class="modal-buttons">
            <button type="button" class="cancel-btn close-modal">ОТМЕНА</button>
            <button type="submit" class="btn-primary">СОХРАНИТЬ</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', formHtml);
  
  const closeModal = () => {
    const modal = document.getElementById('receiverFormModal');
    if (modal) modal.remove();
  };
  
  document.querySelector('#receiverFormModal .close')?.addEventListener('click', closeModal);
  document.querySelector('#receiverFormModal .close-modal')?.addEventListener('click', closeModal);
  
  document.getElementById('receiverForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const receiverId = (document.getElementById('receiverId') as HTMLInputElement).value;
    const receiverData = {
        receiver_id: receiverId ? parseInt(receiverId) : null,
        name: (document.getElementById('receiverName') as HTMLInputElement).value,
        contact_person: (document.getElementById('receiverContact') as HTMLInputElement).value || null,
        phone: (document.getElementById('receiverPhone') as HTMLInputElement).value || null,
        email: (document.getElementById('receiverEmail') as HTMLInputElement).value || null,
    };
    
    try {
        if (receiverData.receiver_id) await updateReceiver(receiverData);
        else await addReceiver(receiverData);
        closeModal();
        closeReceiversModal();
        showReceiversModal();
        showNotification('Сохранено', 'success');
    } catch (err) { showNotification(String(err), 'error'); }
  });
}

function closeReceiversModal() {
  const modal = document.getElementById('receiversModal');
  if (modal) modal.remove();
}

// ============================================
// CRUD FOR STAFF
// ============================================

async function showStaffModal() {
  const staffData = await getWarehouseStaff();
  const modalHtml = `
    <div id="staffModal" class="modal" style="display:flex">
      <div class="modal-content modal-large">
        <div class="modal-header">
          <h2>КЛАДОВЩИКИ</h2>
          <span class="close">&times;</span>
        </div>
        <div class="modal-body">
          <button id="addStaffBtn" class="btn-steampunk btn-add" style="margin-bottom:15px">➕ Добавить</button>
          <div class="table-container" style="max-height: 400px;">
            <table class="data-table">
              <thead>
                <tr><th>ID</th><th>ФИО</th><th>Должность</th><th>Телефон</th><th>Email</th><th>Действия</th></tr>
              </thead>
              <tbody id="staffTableBody">
                ${staffData.map(s => `
                  <tr data-staff-id="${s.staff_id}">
                    <td>${s.staff_id}</td>
                    <td>${s.full_name}</td>
                    <td>${s.position || 'Кладовщик'}</td>
                    <td>${s.phone || '—'}</td>
                    <td>${s.email || '—'}</td>
                    <td>
                      <button class="btn-small edit-staff">✏️</button>
                      <button class="btn-small delete-staff">🗑️</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', modalHtml);
  
  const closeBtn = document.querySelector('#staffModal .close');
  if (closeBtn) closeBtn.addEventListener('click', () => closeStaffModal());
  
  const addBtn = document.getElementById('addStaffBtn');
  if (addBtn) addBtn.addEventListener('click', () => showStaffForm());
  
  document.querySelectorAll('.edit-staff').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const target = e.target as HTMLElement;
      const row = target.closest('tr');
      const staffId = parseInt(row?.getAttribute('data-staff-id') || '0');
      const staff = staffData.find(s => s.staff_id === staffId);
      if (staff) showStaffForm(staff);
    });
  });
  
  document.querySelectorAll('.delete-staff').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const target = e.target as HTMLElement;
      const row = target.closest('tr');
      const staffId = parseInt(row?.getAttribute('data-staff-id') || '0');
      if (confirm('Удалить кладовщика?')) {
        await deleteWarehouseStaff(staffId);
        closeStaffModal();
        showStaffModal();
        showNotification('Сотрудник удалён', 'success');
      }
    });
  });
}

function showStaffForm(staff?: WarehouseStaff) {
  const formHtml = `
    <div id="staffFormModal" class="modal" style="display:flex">
      <div class="modal-content">
        <div class="modal-header">
          <h2>${staff ? 'РЕДАКТИРОВАНИЕ' : 'НОВЫЙ СОТРУДНИК'}</h2>
          <span class="close">&times;</span>
        </div>
        <form id="staffForm">
          <div class="modal-body">
            <input type="hidden" id="staffId" value="${staff?.staff_id || ''}" />
            <div class="form-group"><label>ФИО</label><input type="text" id="staffFullName" value="${staff?.full_name || ''}" required /></div>
            <div class="form-group"><label>Должность</label><input type="text" id="staffPosition" value="${staff?.position || 'Кладовщик'}" /></div>
            <div class="form-group"><label>Телефон</label><input type="text" id="staffPhone" value="${staff?.phone || ''}" /></div>
            <div class="form-group"><label>Email</label><input type="email" id="staffEmail" value="${staff?.email || ''}" /></div>
          </div>
          <div class="modal-buttons">
            <button type="button" class="cancel-btn close-modal">ОТМЕНА</button>
            <button type="submit" class="btn-primary">СОХРАНИТЬ</button>
          </div>
        </form>
      </div>
    </div>
  `;
  
  document.body.insertAdjacentHTML('beforeend', formHtml);
  
  const closeModal = () => {
    const modal = document.getElementById('staffFormModal');
    if (modal) modal.remove();
  };
  
  document.querySelector('#staffFormModal .close')?.addEventListener('click', closeModal);
  document.querySelector('#staffFormModal .close-modal')?.addEventListener('click', closeModal);
  
  document.getElementById('staffForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const staffId = (document.getElementById('staffId') as HTMLInputElement).value;
    const staffData = {
        staff_id: staffId ? parseInt(staffId) : null,
        full_name: (document.getElementById('staffFullName') as HTMLInputElement).value,
        position: (document.getElementById('staffPosition') as HTMLInputElement).value || null,
        phone: (document.getElementById('staffPhone') as HTMLInputElement).value || null,
        email: (document.getElementById('staffEmail') as HTMLInputElement).value || null,
        user_id: null,
    };
    
    try {
        if (staffData.staff_id) await updateWarehouseStaff(staffData);
        else await addWarehouseStaff(staffData);
        closeModal();
        closeStaffModal();
        showStaffModal();
        showNotification('Сохранено', 'success');
    } catch (err) { showNotification(String(err), 'error'); }
  });
}

function closeStaffModal() {
  const modal = document.getElementById('staffModal');
  if (modal) modal.remove();
}

// ============================================
// START APP
// ============================================

showAuthForm();