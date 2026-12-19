# WMS Reporting System

A web-based **Warehouse Management System (WMS) Reporting Module** yang dirancang untuk mendukung aktivitas pelaporan dan pemantauan gudang melalui dashboard terintegrasi. Modul Reporting ini menyediakan fitur pemantauan inventory, transaction reporting, pengelolaan report filters, serta export data laporan.

Project ini dikembangkan sebagai bagian dari mata kuliah **System Development and Implementation** dengan mengimplementasikan frontend berbasis React, backend menggunakan Node.js dan Express, serta MySQL sebagai database utama.

---

## 1. Project Overview

WMS Reporting System merupakan aplikasi yang menyediakan centralized reporting interface bagi warehouse supervisor untuk memantau kondisi inventory, meninjau aktivitas transaksi gudang, serta mengelola konfigurasi filter laporan.

Aplikasi ini memiliki dua modul utama:

- **Inventory Report:** Menyediakan informasi mengenai jumlah stok, ketersediaan produk, dan kondisi inventory gudang.
- **Transaction Report:** Menampilkan riwayat transaksi barang masuk dan keluar dengan berbagai opsi filtering dan reporting.

Selain kedua modul tersebut, aplikasi juga dilengkapi dengan **Saved Report Filter Management** yang memungkinkan pengguna menyimpan, melihat, memperbarui, dan menghapus konfigurasi filter yang sering digunakan.

## 2. Key Features

### A. Inventory Report

Menyediakan informasi mengenai kondisi dan ketersediaan inventory gudang.

- Menampilkan total produk dan total kuantitas stok.
- Memantau jumlah produk dengan kondisi Low Stock dan Normal Stock.
- Menampilkan detail inventory, meliputi nama produk, jumlah stok, minimum stock, lokasi gudang, dan tanggal pembaruan terakhir.
- Melakukan filtering berdasarkan nama produk.
- Melakukan filtering berdasarkan stock status (Normal dan Low Stock).
- Melakukan filtering berdasarkan lokasi gudang.
- Menentukan stock status secara otomatis berdasarkan perbandingan antara jumlah stok dan minimum stock.

### B. Transaction Report

Menyediakan informasi terperinci mengenai aktivitas pergerakan barang di gudang.

- Menampilkan transaction records yang mencakup reference number, nama produk, transaction type, kuantitas, tanggal transaksi, dan catatan.
- Menyediakan transaction summary yang meliputi:
  - Total Transactions
  - Total Inbound
  - Total Outbound
- Melakukan filtering transaksi berdasarkan:
  - Date From dan Date To
  - Product Name
  - Transaction Type (Inbound dan Outbound)
- Menggunakan saved report filters untuk mengambil data transaksi berdasarkan konfigurasi yang telah disimpan.
- Menampilkan data transaksi sesuai dengan filter yang diterapkan.

### C. Saved Report Filter Management

Memungkinkan pengguna mengelola konfigurasi filter laporan yang dapat digunakan kembali.

- Melihat seluruh saved report filters.
- Melihat detail masing-masing saved filter.
- Membuat konfigurasi saved report filter baru.
- Memperbarui konfigurasi saved report filter yang sudah tersedia.
- Menghapus saved report filters.
- Mengatur konfigurasi filter berdasarkan:
  - Filter Name
  - Date From
  - Date To
  - Item Name
  - Transaction Type
- Melakukan validasi konfigurasi sebelum proses penyimpanan atau pembaruan.
- Mengambil kembali konfigurasi saved filters untuk kebutuhan reporting berikutnya.

### D. Filter Validation

Memastikan konfigurasi saved report filter memenuhi ketentuan data yang telah ditentukan.

- Memvalidasi kelengkapan Filter Name.
- Memvalidasi format tanggal menggunakan `YYYY-MM-DD`.
- Memastikan Date From tidak melebihi Date To.
- Memastikan produk yang dipilih tersedia dalam product catalog.
- Memvalidasi transaction type berdasarkan pilihan yang didukung, yaitu Inbound, Outbound, dan All.
- Memberikan validation messages apabila ditemukan konfigurasi yang tidak sesuai.

### E. Authorization and Access Control

Menerapkan role-based authorization untuk membatasi akses terhadap operasi tertentu pada saved report filters.

- Mengambil informasi user account dan role pengguna.
- Memeriksa hak akses pengguna sebelum melakukan update saved report filter.
- Memeriksa hak akses pengguna sebelum melakukan delete saved report filter.
- Membatasi operasi update dan delete hanya untuk pengguna dengan role **Warehouse Supervisor**.
- Memberikan response yang sesuai apabila pengguna tidak memiliki otorisasi atau user account tidak ditemukan.

### F. Activity Log

Mencatat aktivitas penting yang berkaitan dengan pengelolaan saved report filters.

- Mencatat aktivitas update saved report filter yang berhasil dilakukan.
- Mencatat aktivitas delete saved report filter yang berhasil dilakukan.
- Menyimpan informasi aktivitas yang mencakup user ID, entity type, entity ID, action, dan description.
- Menyediakan endpoint untuk mengambil data activity logs melalui backend API.

### G. Transaction Report Export

Menyediakan fitur export data transaction report ke dalam format CSV.

- Melakukan export terhadap data transaksi berdasarkan filter yang diterapkan maupun seluruh data transaksi yang tersedia.
- Memungkinkan pengguna memilih kolom yang ingin disertakan dalam file export.
- Kolom yang tersedia untuk export meliputi:
  - Reference Number
  - Product Name
  - Transaction Type
  - Quantity
  - Transaction Date
  - Notes
- Menghasilkan file CSV yang dapat diunduh dengan filename berdasarkan tanggal export.

---

## 3. Technology Stack

| Component | Technology |
|---|---|
| Frontend | React.js 19 |
| Programming Language | JavaScript |
| Styling | CSS |
| Build Tool | Vite |
| Backend Runtime | Node.js |
| Backend Framework | Express.js 5 |
| Database | MySQL |
| Database Driver | mysql2 |
| Environment Configuration | dotenv |
| API Testing | Postman |
| Database Management | MySQL Workbench |
| Code Editor | Visual Studio Code |
| Version Control | Git and GitHub |

---

## 4. System Architecture

Aplikasi ini menggunakan **client-server architecture** dengan struktur backend modular monolith.

Frontend berkomunikasi dengan backend melalui RESTful APIs. Selanjutnya, backend memproses setiap request, menjalankan business logic, serta mengambil atau memperbarui data yang tersimpan di MySQL database.

### Backend Architecture

Backend menerapkan pemisahan tanggung jawab ke dalam beberapa layer untuk menjaga struktur kode tetap terorganisasi dan memudahkan pengembangan maupun pemeliharaan aplikasi.

- **Config:** Mengelola konfigurasi koneksi database.
- **Routes:** Mendefinisikan API endpoints dan menghubungkan incoming requests dengan controllers.
- **Controllers:** Menangani HTTP requests, memvalidasi request parameters, dan menghasilkan API responses.
- **Services:** Menangani business logic, database operations, validation, authorization, dan process management.

Modul utama yang terdapat pada backend meliputi:

1. User Account Service
2. Authorization Service
3. Product Catalog Service
4. Saved Report Filter Service
5. Filter Validation Service
6. Activity Log Service
7. Update Saved Report Filter Process Service
8. Delete Saved Report Filter Process Service
9. Inventory Report Service
10. Transaction Report Service

---

## 5. Project Structure

```text
WMS-Reporting/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── activityLog.controller.js
│   │   │   ├── authorization.controller.js
│   │   │   ├── filterValidation.controller.js
│   │   │   ├── inventoryReport.controller.js
│   │   │   ├── productCatalog.controller.js
│   │   │   ├── savedReportFilter.controller.js
│   │   │   ├── transactionReport.controller.js
│   │   │   ├── updateSavedFilterProcess.controller.js
│   │   │   └── userAccount.controller.js
│   │   │
│   │   ├── routes/
│   │   │   ├── activityLog.routes.js
│   │   │   ├── authorization.routes.js
│   │   │   ├── filterValidation.routes.js
│   │   │   ├── inventoryReport.routes.js
│   │   │   ├── productCatalog.routes.js
│   │   │   ├── savedReportFilter.routes.js
│   │   │   ├── transactionReport.routes.js
│   │   │   ├── updateSavedFilterProcess.routes.js
│   │   │   └── userAccount.routes.js
│   │   │
│   │   ├── services/
│   │   │   ├── activityLog.service.js
│   │   │   ├── authorization.service.js
│   │   │   ├── deleteSavedReportFilter.process.service.js
│   │   │   ├── filterValidation.service.js
│   │   │   ├── inventoryReport.service.js
│   │   │   ├── productCatalog.service.js
│   │   │   ├── savedReportFilter.service.js
│   │   │   ├── transactionReport.service.js
│   │   │   ├── updateSavedFilterProcess.service.js
│   │   │   └── userAccount.service.js
│   │   │
│   │   └── server.js
│   │
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README.md
```

---

## 6. Database Structure

Aplikasi menggunakan MySQL sebagai relational database untuk menyimpan dan mengelola data yang dibutuhkan oleh setiap modul.

Tabel utama yang digunakan dalam aplikasi meliputi:

| Table | Description |
|---|---|
| `users` | Menyimpan informasi user account dan role pengguna. |
| `products` | Menyimpan informasi product catalog. |
| `inventory` | Menyimpan informasi kuantitas stok, minimum stock, dan lokasi gudang. |
| `transactions` | Menyimpan data transaksi barang masuk dan keluar. |
| `saved_report_filters` | Menyimpan konfigurasi filter laporan yang dapat digunakan kembali. |
| `activity_logs` | Menyimpan riwayat aktivitas pengelolaan saved report filters. |

Backend menggunakan library `mysql2/promise` dengan mekanisme MySQL connection pool untuk menjalankan database queries.

Konfigurasi database dikelola menggunakan environment variables sehingga database credentials tidak perlu dituliskan secara langsung di dalam source code.

---

## 7. API Documentation

Backend menyediakan RESTful API endpoints dengan menggunakan `/api` sebagai base path.

### A. System and Database Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Memeriksa ketersediaan backend server. |
| GET | `/api/db-health` | Memeriksa konektivitas MySQL database. |

### B. User Account

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/users/:userId/role` | Mengambil informasi user account dan role pengguna. |

### C. Authorization

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/authorization/update-saved-filter/:userId` | Memeriksa hak akses pengguna untuk melakukan update saved filters. |

### D. Product Catalog

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/products` | Mengambil data product catalog yang tersedia. |

### E. Saved Report Filters

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/saved-filters` | Mengambil seluruh saved report filters. |
| GET | `/api/v1/saved-filters/:filterId` | Mengambil saved filter berdasarkan ID. |
| POST | `/api/v1/saved-filters/:userId` | Membuat saved report filter baru. |
| DELETE | `/api/v1/saved-filters/:filterId/:userId` | Menghapus saved report filter berdasarkan ID dan user ID. |

### F. Filter Validation

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/filter-validation` | Memvalidasi konfigurasi saved report filter. |

### G. Update Saved Report Filter Process

| Method | Endpoint | Description |
|---|---|---|
| PUT | `/api/v1/processes/update-saved-filter/:userId/:filterId` | Menjalankan proses update saved report filter. |

### H. Activity Log

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/activity-logs` | Mengambil data activity logs. |

### I. Inventory Report

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/inventory-report` | Mengambil data dan summary inventory report. |

### J. Transaction Report

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/transaction-report` | Mengambil data dan summary transaction report. |

**Transaction Report Query Parameters:**

| Parameter | Description |
|---|---|
| `date_from` | Tanggal awal untuk filtering transaksi. |
| `date_to` | Tanggal akhir untuk filtering transaksi. |
| `item_name` | Nama produk yang digunakan untuk filtering. |
| `transaction_type` | Kategori transaksi: All, Inbound, atau Outbound. |

Contoh request:

```http
GET /api/v1/transaction-report?date_from=2026-12-01&date_to=2026-12-31&transaction_type=Inbound
```

---

## 8. Getting Started

Ikuti langkah-langkah berikut untuk menjalankan aplikasi di local environment.

### Prerequisites

Pastikan tools berikut sudah terinstal:

- Node.js and npm
- MySQL Server
- MySQL Workbench (recommended)
- Visual Studio Code

### Step 1. Clone the Repository

```bash
git clone https://github.com/Nabilaanjani/WMS-Reporting.git
```

Masuk ke project directory:

```bash
cd WMS-Reporting
```

### Step 2. Configure the Database

Buat MySQL database yang akan digunakan oleh aplikasi, kemudian siapkan seluruh tabel beserta data yang dibutuhkan sesuai dengan struktur database pada bagian sebelumnya.

Pastikan seluruh tabel dan relasi yang dibutuhkan sudah tersedia sebelum menjalankan aplikasi.

### Step 3. Configure the Backend

Masuk ke backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Buat file `.env` di dalam folder `backend`, kemudian sesuaikan konfigurasi database:

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=your_database_name
DB_PORT=3306
```

Ganti nilai konfigurasi tersebut sesuai dengan pengaturan MySQL yang digunakan.

Jalankan backend development server:

```bash
npm run dev
```

Backend akan berjalan pada alamat:

```text
http://localhost:5000
```

Untuk memeriksa konektivitas backend dan database, akses endpoint berikut:

```text
http://localhost:5000/api/health
http://localhost:5000/api/db-health
```

### Step 4. Configure the Frontend

Buka terminal baru, kemudian masuk ke frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Jalankan frontend development server:

```bash
npm run dev
```

Vite akan memberikan local development URL, yang secara default biasanya menggunakan:

```text
http://localhost:5173
```

Buka alamat tersebut melalui browser untuk mengakses WMS Reporting System.

---

## 9. Testing

Pengujian aplikasi dilakukan melalui API testing dan frontend functional verification.

### API Testing

Postman dapat digunakan untuk menguji backend endpoints serta memverifikasi request dan response dari setiap proses.

Beberapa skenario pengujian meliputi:

- Berhasil mengambil data inventory dan transaction reports.
- Berhasil membuat saved report filter baru.
- Berhasil melakukan update saved report filter.
- Berhasil menghapus saved report filter.
- Berhasil melakukan filter validation.
- Format tanggal dan date range tidak valid.
- Filter ID dan user ID tidak valid.
- Saved report filter tidak ditemukan.
- User account tidak ditemukan.
- Pengguna tidak memiliki hak akses yang sesuai.
- Terjadi kegagalan koneksi database.

### Frontend Testing

Pengujian frontend berfokus pada:

- Menampilkan dan melakukan filtering inventory report.
- Menampilkan dan melakukan filtering transaction report.
- Memilih dan menerapkan saved report filters.
- Membuat, memperbarui, dan menghapus saved filters.
- Menampilkan validation feedback.
- Melakukan export transaction report ke CSV.
- Menangani loading states, notifications, dan error messages.

---

## 10. Project Scope and Implementation

Project ini berfokus pada pengembangan **Reporting Module** sebagai salah satu bagian dari Warehouse Management System.

Implementasi mencakup integrasi antara frontend interfaces, backend business logic, RESTful API communication, dan relational database operations.

Salah satu proses yang menjadi perhatian dalam pengembangan aplikasi adalah **Saved Report Filter Update Process**, yang melibatkan beberapa tahapan:

1. Filter ID validation.
2. User authorization verification.
3. Filter data validation.
4. Saved filter existence verification.
5. Database update execution.
6. Activity log recording.
7. API response generation.

Selain proses update, aplikasi juga mengimplementasikan proses deletion dengan authorization checks dan activity logging untuk memastikan setiap perubahan data dapat dikelola sesuai dengan ketentuan yang berlaku.

---

## 11. Author

**Nabila Anjani Robi'atul Adawiyah [6026261014]**

Dikembangkan sebagai individual project untuk mata kuliah System Development and Implementation.

**Project:** Warehouse Management System – Reporting Module  
**Repository:** [WMS-Reporting](https://github.com/Nabilaanjani/WMS-Reporting)

---

*WMS Reporting System — Supporting accurate, structured, and accessible warehouse reporting.*
