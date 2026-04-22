use sqlx::postgres::PgPool;
use serde::{Serialize, Deserialize};
use tauri::State;
use std::sync::Arc;
use tokio::sync::Mutex;
use tauri::Manager;
use sqlx::Row;

pub struct AppState {
    pool: Arc<Mutex<PgPool>>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct User {
    user_id: i32,
    login: String,
    role: String,
    full_name: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Product {
    product_id: i32,
    name: String,
    article: String,
    unit: String,
    price: f64,
    quantity: i32,
    supplier_name: String,
    staff_name: String,
    min_quantity: i32,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Supplier {
    supplier_id: i32,
    name: String,
    contact_person: Option<String>,
    phone: Option<String>,
    email: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct Receiver {
    receiver_id: i32,
    name: String,
    contact_person: Option<String>,
    phone: Option<String>,
    email: Option<String>,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct WarehouseStaff {
    staff_id: i32,
    full_name: String,
    position: Option<String>,
    phone: Option<String>,
    email: Option<String>,
    user_id: Option<i32>,
}

#[derive(Debug, Deserialize)]
pub struct LoginRequest {
    login: String,
    password: String,
}

#[derive(Debug, Deserialize)]
pub struct MovementRequest {
    product_id: i32,
    quantity: i32,
    movement_type: String,
    supplier_id: Option<i32>,
    receiver_id: Option<i32>,
    document_number: Option<String>,
    comment: Option<String>,
    staff_id: i32,
}

#[derive(Debug, Deserialize)]
pub struct ProductRequest {
    product_id: Option<i32>,
    name: String,
    article: String,
    unit: String,
    price: f64,
    quantity: i32,
    supplier_id: i32,
    staff_id: i32,
    min_quantity: i32,
}

#[derive(Debug, Deserialize)]
pub struct RegisterRequest {
    login: String,
    password: String,
    full_name: String,
}

#[derive(Debug, Deserialize)]
pub struct SupplierRequest {
    supplier_id: Option<i32>,
    name: String,
    contact_person: Option<String>,
    phone: Option<String>,
    email: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct ReceiverRequest {
    receiver_id: Option<i32>,
    name: String,
    contact_person: Option<String>,
    phone: Option<String>,
    email: Option<String>,
}

#[derive(Debug, Deserialize)]
pub struct StaffRequest {
    staff_id: Option<i32>,
    full_name: String,
    position: Option<String>,
    phone: Option<String>,
    email: Option<String>,
    user_id: Option<i32>,
}

// Auth
#[tauri::command]
async fn login(state: State<'_, AppState>, request: LoginRequest) -> Result<User, String> {
    let pool = state.pool.lock().await;
    
    let query = "SELECT user_id, login, role, full_name FROM users WHERE login = $1 AND password_hash = $2";
    let row = sqlx::query(query)
        .bind(&request.login)
        .bind(&request.password)
        .fetch_optional(&*pool)
        .await
        .map_err(|e| format!("Ошибка БД: {}", e))?;
    
    match row {
        Some(row) => Ok(User {
            user_id: row.get("user_id"),
            login: row.get("login"),
            role: row.get("role"),
            full_name: row.get("full_name"),
        }),
        None => Err("Неверный логин или пароль".to_string()),
    }
}

#[tauri::command]
async fn register(state: State<'_, AppState>, request: RegisterRequest) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let check_query = "SELECT user_id FROM users WHERE login = $1";
    let existing = sqlx::query(check_query)
        .bind(&request.login)
        .fetch_optional(&*pool)
        .await
        .map_err(|e| format!("Ошибка БД: {}", e))?;
    
    if existing.is_some() {
        return Err("Пользователь с таким логином уже существует".to_string());
    }
    
    let insert_query = "INSERT INTO users (login, password_hash, role, full_name) VALUES ($1, $2, 'user', $3)";
    sqlx::query(insert_query)
        .bind(&request.login)
        .bind(&request.password)
        .bind(&request.full_name)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка регистрации: {}", e))?;
    
    Ok("Регистрация успешна".to_string())
}

// Products
#[tauri::command]
async fn get_products(state: State<'_, AppState>) -> Result<Vec<Product>, String> {
    let pool = state.pool.lock().await;
    
    let query = r#"
        SELECT 
            p.product_id,
            p.name,
            p.article,
            p.unit,
            p.price::text as price_str,
            p.quantity,
            COALESCE(s.name, 'Нет поставщика') as supplier_name,
            COALESCE(ws.full_name, 'Не назначен') as staff_name,
            p.min_quantity
        FROM products p
        LEFT JOIN suppliers s ON p.supplier_id = s.supplier_id
        LEFT JOIN warehouse_staff ws ON p.staff_id = ws.staff_id
        ORDER BY p.name
    "#;
    
    let rows = sqlx::query(query)
        .fetch_all(&*pool)
        .await
        .map_err(|e| format!("Ошибка загрузки товаров: {}", e))?;
    
    let mut products = Vec::new();
    for row in rows {
        let price_str: String = row.get("price_str");
        let price_f64: f64 = price_str.parse().unwrap_or(0.0);
        
        products.push(Product {
            product_id: row.get("product_id"),
            name: row.get("name"),
            article: row.get("article"),
            unit: row.get("unit"),
            price: price_f64,
            quantity: row.get("quantity"),
            supplier_name: row.get("supplier_name"),
            staff_name: row.get("staff_name"),
            min_quantity: row.get("min_quantity"),
        });
    }
    
    Ok(products)
}

#[tauri::command]
async fn add_product(state: State<'_, AppState>, request: ProductRequest) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let query = r#"
        INSERT INTO products (name, article, unit, price, quantity, supplier_id, staff_id, min_quantity)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    "#;
    
    sqlx::query(query)
        .bind(&request.name)
        .bind(&request.article)
        .bind(&request.unit)
        .bind(request.price)
        .bind(request.quantity)
        .bind(request.supplier_id)
        .bind(request.staff_id)
        .bind(request.min_quantity)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка добавления товара: {}", e))?;
    
    Ok("Товар успешно добавлен".to_string())
}

#[tauri::command]
async fn update_product(state: State<'_, AppState>, request: ProductRequest) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let product_id = request.product_id.ok_or("Не указан ID товара")?;
    
    let query = r#"
        UPDATE products 
        SET name = $1, article = $2, unit = $3, price = $4, quantity = $5, 
            supplier_id = $6, staff_id = $7, min_quantity = $8
        WHERE product_id = $9
    "#;
    
    sqlx::query(query)
        .bind(&request.name)
        .bind(&request.article)
        .bind(&request.unit)
        .bind(request.price)
        .bind(request.quantity)
        .bind(request.supplier_id)
        .bind(request.staff_id)
        .bind(request.min_quantity)
        .bind(product_id)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка обновления товара: {}", e))?;
    
    Ok("Товар успешно обновлен".to_string())
}

#[tauri::command]
async fn delete_product(state: State<'_, AppState>, product_id: i32) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let query = "DELETE FROM products WHERE product_id = $1";
    sqlx::query(query)
        .bind(product_id)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка удаления товара: {}", e))?;
    
    Ok("Товар успешно удален".to_string())
}

// Movements
#[tauri::command]
async fn add_movement(state: State<'_, AppState>, request: MovementRequest) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let mut tx = pool.begin().await.map_err(|e| format!("Ошибка транзакции: {}", e))?;
    
    let query = r#"
        INSERT INTO stock_movements 
        (product_id, movement_type, quantity, supplier_id, receiver_id, staff_id, document_number, comment)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    "#;
    
    sqlx::query(query)
        .bind(request.product_id)
        .bind(&request.movement_type)
        .bind(request.quantity)
        .bind(request.supplier_id)
        .bind(request.receiver_id)
        .bind(request.staff_id)
        .bind(&request.document_number)
        .bind(&request.comment)
        .execute(&mut *tx)
        .await
        .map_err(|e| format!("Ошибка вставки движения: {}", e))?;
    
    let delta = if request.movement_type == "IN" {
        request.quantity
    } else {
        -request.quantity
    };
    
    let update_query = "UPDATE products SET quantity = quantity + $1 WHERE product_id = $2";
    sqlx::query(update_query)
        .bind(delta)
        .bind(request.product_id)
        .execute(&mut *tx)
        .await
        .map_err(|e| format!("Ошибка обновления количества: {}", e))?;
    
    tx.commit().await.map_err(|e| format!("Ошибка коммита: {}", e))?;
    
    Ok("Движение успешно проведено".to_string())
}

// Suppliers CRUD
#[tauri::command]
async fn get_suppliers(state: State<'_, AppState>) -> Result<Vec<Supplier>, String> {
    let pool = state.pool.lock().await;
    
    let query = "SELECT supplier_id, name, contact_person, phone, email FROM suppliers ORDER BY name";
    let rows = sqlx::query(query)
        .fetch_all(&*pool)
        .await
        .map_err(|e| format!("Ошибка загрузки поставщиков: {}", e))?;
    
    let mut suppliers = Vec::new();
    for row in rows {
        suppliers.push(Supplier {
            supplier_id: row.get("supplier_id"),
            name: row.get("name"),
            contact_person: row.get("contact_person"),
            phone: row.get("phone"),
            email: row.get("email"),
        });
    }
    
    Ok(suppliers)
}

#[tauri::command]
async fn add_supplier(state: State<'_, AppState>, request: SupplierRequest) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let query = r#"
        INSERT INTO suppliers (name, contact_person, phone, email)
        VALUES ($1, $2, $3, $4)
    "#;
    
    sqlx::query(query)
        .bind(&request.name)
        .bind(&request.contact_person)
        .bind(&request.phone)
        .bind(&request.email)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка добавления поставщика: {}", e))?;
    
    Ok("Поставщик успешно добавлен".to_string())
}

#[tauri::command]
async fn update_supplier(state: State<'_, AppState>, request: SupplierRequest) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let supplier_id = request.supplier_id.ok_or("Не указан ID поставщика")?;
    
    let query = r#"
        UPDATE suppliers 
        SET name = $1, contact_person = $2, phone = $3, email = $4
        WHERE supplier_id = $5
    "#;
    
    sqlx::query(query)
        .bind(&request.name)
        .bind(&request.contact_person)
        .bind(&request.phone)
        .bind(&request.email)
        .bind(supplier_id)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка обновления поставщика: {}", e))?;
    
    Ok("Поставщик успешно обновлен".to_string())
}

#[tauri::command]
async fn delete_supplier(state: State<'_, AppState>, supplier_id: i32) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let query = "DELETE FROM suppliers WHERE supplier_id = $1";
    sqlx::query(query)
        .bind(supplier_id)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка удаления поставщика: {}", e))?;
    
    Ok("Поставщик успешно удален".to_string())
}

// Receivers CRUD
#[tauri::command]
async fn get_receivers(state: State<'_, AppState>) -> Result<Vec<Receiver>, String> {
    let pool = state.pool.lock().await;
    
    let query = "SELECT receiver_id, name, contact_person, phone, email FROM receivers ORDER BY name";
    let rows = sqlx::query(query)
        .fetch_all(&*pool)
        .await
        .map_err(|e| format!("Ошибка загрузки получателей: {}", e))?;
    
    let mut receivers = Vec::new();
    for row in rows {
        receivers.push(Receiver {
            receiver_id: row.get("receiver_id"),
            name: row.get("name"),
            contact_person: row.get("contact_person"),
            phone: row.get("phone"),
            email: row.get("email"),
        });
    }
    
    Ok(receivers)
}

#[tauri::command]
async fn add_receiver(state: State<'_, AppState>, request: ReceiverRequest) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let query = r#"
        INSERT INTO receivers (name, contact_person, phone, email)
        VALUES ($1, $2, $3, $4)
    "#;
    
    sqlx::query(query)
        .bind(&request.name)
        .bind(&request.contact_person)
        .bind(&request.phone)
        .bind(&request.email)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка добавления получателя: {}", e))?;
    
    Ok("Получатель успешно добавлен".to_string())
}

#[tauri::command]
async fn update_receiver(state: State<'_, AppState>, request: ReceiverRequest) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let receiver_id = request.receiver_id.ok_or("Не указан ID получателя")?;
    
    let query = r#"
        UPDATE receivers 
        SET name = $1, contact_person = $2, phone = $3, email = $4
        WHERE receiver_id = $5
    "#;
    
    sqlx::query(query)
        .bind(&request.name)
        .bind(&request.contact_person)
        .bind(&request.phone)
        .bind(&request.email)
        .bind(receiver_id)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка обновления получателя: {}", e))?;
    
    Ok("Получатель успешно обновлен".to_string())
}

#[tauri::command]
async fn delete_receiver(state: State<'_, AppState>, receiver_id: i32) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let query = "DELETE FROM receivers WHERE receiver_id = $1";
    sqlx::query(query)
        .bind(receiver_id)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка удаления получателя: {}", e))?;
    
    Ok("Получатель успешно удален".to_string())
}

// Warehouse Staff CRUD
#[tauri::command]
async fn get_warehouse_staff(state: State<'_, AppState>) -> Result<Vec<WarehouseStaff>, String> {
    let pool = state.pool.lock().await;
    
    let query = "SELECT staff_id, full_name, position, phone, email, user_id FROM warehouse_staff ORDER BY full_name";
    let rows = sqlx::query(query)
        .fetch_all(&*pool)
        .await
        .map_err(|e| format!("Ошибка загрузки кладовщиков: {}", e))?;
    
    let mut staff = Vec::new();
    for row in rows {
        staff.push(WarehouseStaff {
            staff_id: row.get("staff_id"),
            full_name: row.get("full_name"),
            position: row.get("position"),
            phone: row.get("phone"),
            email: row.get("email"),
            user_id: row.get("user_id"),
        });
    }
    
    Ok(staff)
}

#[tauri::command]
async fn add_warehouse_staff(state: State<'_, AppState>, request: StaffRequest) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let query = r#"
        INSERT INTO warehouse_staff (full_name, position, phone, email, user_id)
        VALUES ($1, $2, $3, $4, $5)
    "#;
    
    sqlx::query(query)
        .bind(&request.full_name)
        .bind(&request.position)
        .bind(&request.phone)
        .bind(&request.email)
        .bind(request.user_id)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка добавления кладовщика: {}", e))?;
    
    Ok("Кладовщик успешно добавлен".to_string())
}

#[tauri::command]
async fn update_warehouse_staff(state: State<'_, AppState>, request: StaffRequest) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let staff_id = request.staff_id.ok_or("Не указан ID кладовщика")?;
    
    let query = r#"
        UPDATE warehouse_staff 
        SET full_name = $1, position = $2, phone = $3, email = $4, user_id = $5
        WHERE staff_id = $6
    "#;
    
    sqlx::query(query)
        .bind(&request.full_name)
        .bind(&request.position)
        .bind(&request.phone)
        .bind(&request.email)
        .bind(request.user_id)
        .bind(staff_id)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка обновления кладовщика: {}", e))?;
    
    Ok("Кладовщик успешно обновлен".to_string())
}

#[tauri::command]
async fn delete_warehouse_staff(state: State<'_, AppState>, staff_id: i32) -> Result<String, String> {
    let pool = state.pool.lock().await;
    
    let query = "DELETE FROM warehouse_staff WHERE staff_id = $1";
    sqlx::query(query)
        .bind(staff_id)
        .execute(&*pool)
        .await
        .map_err(|e| format!("Ошибка удаления кладовщика: {}", e))?;
    
    Ok("Кладовщик успешно удален".to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let db_url = "postgres://postgres:1111@localhost:5432/storage_bd";
            
            println!("Подключение к БД: {}", db_url);
            
            let pool = sqlx::PgPool::connect(db_url);
            
            tauri::async_runtime::block_on(async {
                let pool = pool.await.expect("Не удалось подключиться к базе данных");
                app.manage(AppState {
                    pool: Arc::new(Mutex::new(pool)),
                });
            });
            
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            login, 
            register,
            get_products, 
            add_product,
            update_product,
            delete_product,
            add_movement,
            get_suppliers,
            add_supplier,
            update_supplier,
            delete_supplier,
            get_receivers,
            add_receiver,
            update_receiver,
            delete_receiver,
            get_warehouse_staff,
            add_warehouse_staff,
            update_warehouse_staff,
            delete_warehouse_staff
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}