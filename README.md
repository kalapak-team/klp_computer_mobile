<div align="center">

# 🖥️ KLP Computer

### Mobile E-Commerce Application for Phones, Computers & Accessories

[![React Native](https://img.shields.io/badge/React%20Native-0.74.5-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://reactnative.dev)
[![Laravel](https://img.shields.io/badge/Laravel-11.x-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)
[![Platform](https://img.shields.io/badge/Platform-Android%20%7C%20iOS-lightgrey?style=for-the-badge&logo=android)](https://reactnative.dev)

<p>A full-featured e-commerce mobile application built with React Native and Laravel, designed for a computer and electronics retail shop. Supports product browsing, cart management, order tracking, push notifications, and a full-featured admin dashboard.</p>

</div>

---

## 📋 Table of Contents

- [🖥️ KLP Computer](#️-klp-computer)
    - [Mobile E-Commerce Application for Phones, Computers \& Accessories](#mobile-e-commerce-application-for-phones-computers--accessories)
  - [📋 Table of Contents](#-table-of-contents)
  - [🔍 Overview](#-overview)
  - [📱 Screenshots](#-screenshots)
  - [🛠 Tech Stack](#-tech-stack)
    - [Frontend](#frontend)
    - [Backend](#backend)
    - [Infrastructure](#infrastructure)
  - [🏗 Architecture](#-architecture)
  - [✨ Features](#-features)
    - [🛍️ Shopping](#️-shopping)
    - [💳 Checkout \& Payments](#-checkout--payments)
    - [📦 Orders \& Tracking](#-orders--tracking)
    - [👤 User Account](#-user-account)
    - [🌐 App Experience](#-app-experience)
    - [🔐 Admin Dashboard](#-admin-dashboard)
  - [✅ Prerequisites](#-prerequisites)
  - [🚀 Getting Started](#-getting-started)
    - [Backend Setup](#backend-setup)
    - [Frontend Setup](#frontend-setup)
    - [Docker Setup](#docker-setup)
  - [🔐 Environment Variables](#-environment-variables)
    - [Backend `.env` (key variables)](#backend-env-key-variables)
    - [Frontend `.env` (key variables)](#frontend-env-key-variables)
  - [📦 Build APK (Android)](#-build-apk-android)
  - [📡 API Documentation](#-api-documentation)
    - [Authentication](#authentication)
    - [Products](#products)
    - [Cart \& Orders](#cart--orders)
    - [User](#user)
  - [👥 User Roles](#-user-roles)
  - [📁 Project Structure](#-project-structure)
  - [🤝 Contributing](#-contributing)
  - [📄 License](#-license)

---

## 🔍 Overview

**KLP Computer** is a cross-platform mobile shopping app built for a real-world electronics retail shop. It delivers a smooth, native-like shopping experience with real-time order updates, Firebase push notifications, multi-language support (English & Khmer), and both light/dark theme modes.

---

## 📱 Screenshots

> _Screenshots will be added after first production release._

| Home | Products | Cart | Orders |
|------|----------|------|--------|
| _Coming soon_ | _Coming soon_ | _Coming soon_ | _Coming soon_ |

---

## 🛠 Tech Stack

### Frontend
| Technology | Version | Purpose |
|---|---|---|
| React Native | 0.74.5 | Cross-platform mobile framework |
| Expo SDK | 51.x | Build tooling & native modules |
| TypeScript | 5.x | Type-safe JavaScript |
| Redux Toolkit | 2.x | Global state management |
| React Navigation | 6.x | Screen navigation |
| React Native Paper | 5.x | Material Design UI components |
| Axios | 1.x | HTTP API client |
| i18next | 23.x | Internationalization (EN / KH) |
| Lottie | 6.x | Animated illustrations |
| Firebase FCM | 20.x | Push notifications |

### Backend
| Technology | Version | Purpose |
|---|---|---|
| Laravel | 11.x | PHP REST API framework |
| Laravel Sanctum | 4.x | API token authentication |
| PostgreSQL | 16 | Primary relational database |
| Redis | 7.x | Cache, queues & sessions |
| Pusher | 7.x | Real-time WebSocket events |
| Inertia.js | 1.x | Admin dashboard SPA |
| Tailwind CSS | 3.x | Admin UI styling |

### Infrastructure
| Technology | Purpose |
|---|---|
| Docker & Docker Compose | Containerized local development |
| Nginx | Reverse proxy & static file serving |
| Laravel Horizon | Queue worker dashboard |
| Laravel Scheduler | Scheduled background tasks |

---

## 🏗 Architecture

```
klp_computer/
├── backend/          # Laravel 11 REST API + Admin dashboard
│   ├── app/
│   │   ├── Http/Controllers/   # API & Admin controllers
│   │   ├── Models/             # Eloquent models
│   │   ├── Services/           # Business logic layer
│   │   ├── Repositories/       # Data access layer
│   │   ├── Events/             # Domain events
│   │   ├── Listeners/          # Event listeners
│   │   └── Jobs/               # Queued background jobs
│   ├── routes/
│   │   ├── api.php             # Mobile API routes (v1)
│   │   ├── web.php             # Web routes
│   │   └── admin.php           # Admin panel routes
│   └── database/
│       ├── migrations/         # Database schema
│       ├── seeders/            # Sample data
│       └── factories/          # Test data factories
│
├── frontend/         # React Native mobile app
│   ├── src/
│   │   ├── screens/            # App screens
│   │   ├── components/         # Reusable UI components
│   │   ├── navigation/         # Navigation stacks & tabs
│   │   ├── store/              # Redux store & slices
│   │   ├── api/                # Axios API service layer
│   │   ├── hooks/              # Custom React hooks
│   │   ├── contexts/           # React contexts
│   │   ├── locales/            # i18n translation files (en, km)
│   │   ├── theme/              # Colors, fonts, spacing
│   │   └── utils/              # Helper utilities
│   └── android/                # Android native project
│
└── docker/           # Docker configuration files
```

---

## ✨ Features

### 🛍️ Shopping
- [x] Product catalog — phones, computers, accessories
- [x] Smart search with suggestions & filters
- [x] Sort by price, rating, newest, popularity
- [x] Product detail with image zoom & gallery
- [x] Product reviews & star ratings
- [x] Shopping cart with quantity management
- [x] Wishlist / save for later
- [x] Related products recommendations

### 💳 Checkout & Payments
- [x] Multiple delivery addresses (address book)
- [x] Multiple payment methods support
- [x] Order summary & confirmation
- [x] Coupon / discount code redemption
- [x] Secure token-based checkout (Laravel Sanctum)

### 📦 Orders & Tracking
- [x] Real-time order status updates
- [x] Full order history
- [x] Order detail & invoice view
- [x] Push notifications for order events (FCM)
- [x] WebSocket-based live status (Pusher)

### 👤 User Account
- [x] Register / Login / Logout
- [x] OTP-based phone verification
- [x] Profile management & avatar upload
- [x] Address book management
- [x] Change password & account settings
- [x] Secure credential storage (react-native-keychain)

### 🌐 App Experience
- [x] Multi-language — English & Khmer (i18next)
- [x] Dark / Light mode
- [x] Lottie animations for empty states & loading
- [x] Offline-aware with graceful error handling
- [x] Splash screen & app icon

### 🔐 Admin Dashboard
- [x] Product management (CRUD + images)
- [x] Order management & status updates
- [x] Customer management
- [x] Category & brand management
- [x] Inventory / stock management
- [x] Analytics & sales reports
- [x] Role-based access control

---

## ✅ Prerequisites

Make sure you have the following installed:

| Tool | Version | Download |
|---|---|---|
| Node.js | ≥ 18.x | [nodejs.org](https://nodejs.org) |
| PHP | ≥ 8.2 | [php.net](https://php.net) |
| Composer | ≥ 2.x | [getcomposer.org](https://getcomposer.org) |
| Docker Desktop | Latest | [docker.com](https://www.docker.com) |
| JDK | 17 | [adoptium.net](https://adoptium.net) |
| Android SDK | API 35 | [Android Studio](https://developer.android.com/studio) |

---

## 🚀 Getting Started

### Backend Setup

```bash
# 1. Enter backend directory
cd backend

# 2. Install PHP dependencies
composer install

# 3. Copy environment file
cp .env.example .env

# 4. Generate application key
php artisan key:generate

# 5. Run database migrations with seed data
php artisan migrate --seed

# 6. Link storage for image uploads
php artisan storage:link

# 7. Start the development server
php artisan serve
```

> API will be available at `http://localhost:8000/api/v1`

---

### Frontend Setup

```bash
# 1. Enter frontend directory
cd frontend

# 2. Install Node dependencies
npm install

# 3. Copy environment file
cp .env.example .env

# 4. Start Metro bundler
npx react-native start

# 5. Run on Android (in a new terminal)
npx react-native run-android

# 6. Run on iOS (macOS only)
npx react-native run-ios
```

---

### Docker Setup

The fastest way to get the full backend stack running locally:

```bash
# Start all services (Nginx, PHP, PostgreSQL, Redis, Queue, Scheduler)
docker compose up -d

# Run migrations inside the PHP container
docker exec klp_php php artisan migrate --seed

# View running containers
docker compose ps
```

| Service | Container | URL / Port |
|---|---|---|
| Nginx | `klp_nginx` | http://localhost:8080 |
| PHP-FPM | `klp_php` | (internal) |
| PostgreSQL | `klp_postgres` | localhost:5432 |
| pgAdmin | `klp_pgadmin` | http://localhost:5050 |
| Redis | `klp_redis` | localhost:6379 |
| Queue Worker | `klp_queue` | (background) |
| Scheduler | `klp_scheduler` | (background) |

---

## 🔐 Environment Variables

### Backend `.env` (key variables)

```env
APP_NAME="KLP Computer"
APP_ENV=local
APP_URL=http://localhost:8080

DB_CONNECTION=pgsql
DB_HOST=klp_postgres
DB_PORT=5432
DB_DATABASE=klp_computer
DB_USERNAME=klp_user
DB_PASSWORD=your_password

CACHE_DRIVER=redis
QUEUE_CONNECTION=redis
SESSION_DRIVER=redis
REDIS_HOST=klp_redis

SANCTUM_STATEFUL_DOMAINS=localhost

PUSHER_APP_ID=your_pusher_app_id
PUSHER_APP_KEY=your_pusher_key
PUSHER_APP_SECRET=your_pusher_secret

MAIL_MAILER=smtp
MAIL_HOST=smtp.mailtrap.io
MAIL_PORT=2525
```

### Frontend `.env` (key variables)

```env
API_BASE_URL=http://10.0.2.2:8080/api/v1
PUSHER_APP_KEY=your_pusher_key
PUSHER_APP_CLUSTER=ap1
```

---

## 📦 Build APK (Android)

> Requires JDK 17 and Android SDK installed.

```bash
# Set environment variables (PowerShell)
$env:JAVA_HOME  = "C:\Users\User\.jdk\jdk-17.0.16"
$env:ANDROID_HOME = "E:\Developer\android-sdk"
$env:Path = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:Path"

# Navigate to android directory
cd frontend/android

# Build debug APK
.\gradlew assembleDebug
```

**Output:** `frontend/android/app/build/outputs/apk/debug/app-debug.apk`

To install directly on a connected device:

```bash
adb install frontend/android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 📡 API Documentation

All API endpoints are prefixed with `/api/v1`.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Register new user |
| `POST` | `/auth/login` | Login & get token |
| `POST` | `/auth/logout` | Logout (invalidate token) |
| `POST` | `/auth/forgot-password` | Send OTP to email |
| `POST` | `/auth/reset-password` | Reset password with OTP |

### Products

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/products` | List products (filter, search, sort, paginate) |
| `GET` | `/products/{id}` | Get product detail |
| `GET` | `/categories` | List all categories |
| `GET` | `/brands` | List all brands |

### Cart & Orders

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/cart` | Get current cart |
| `POST` | `/cart/items` | Add item to cart |
| `PUT` | `/cart/items/{id}` | Update item quantity |
| `DELETE` | `/cart/items/{id}` | Remove item from cart |
| `GET` | `/orders` | List user orders |
| `POST` | `/orders` | Place new order |
| `GET` | `/orders/{id}` | Get order detail |

### User

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/user/profile` | Get profile |
| `PUT` | `/user/profile` | Update profile |
| `GET` | `/user/addresses` | List addresses |
| `POST` | `/user/addresses` | Add address |
| `GET` | `/user/wishlist` | Get wishlist |
| `POST` | `/user/wishlist/{productId}` | Toggle wishlist item |

> All authenticated endpoints require `Authorization: Bearer {token}` header.

---

## 👥 User Roles

| Role | Description | Permissions |
|---|---|---|
| **Guest** | Unauthenticated visitor | Browse products, view categories |
| **Customer** | Registered user | Shop, checkout, review, track orders |
| **Admin** | Shop staff | Manage products, orders, customers |
| **SuperAdmin** | Full system access | All admin + system settings, roles |

---

## 📁 Project Structure

```
frontend/src/
├── api/              # Axios instances & API service modules
├── assets/           # Images, icons, fonts
├── components/       # Shared reusable components
│   ├── common/       # Buttons, inputs, cards, modals
│   └── product/      # Product-specific components
├── constants/        # App-wide constants (colors, routes, config)
├── contexts/         # React Context providers (auth, theme)
├── features/         # Feature-based module slices (Redux)
├── hooks/            # Custom hooks (useCart, useAuth, etc.)
├── locales/          # Translation files (en.json, km.json)
├── navigation/       # Stack, Tab, Drawer navigators
├── screens/          # All app screens
│   ├── auth/         # Login, Register, ForgotPassword
│   ├── home/         # Home, Search, Category
│   ├── product/      # ProductList, ProductDetail, Reviews
│   ├── cart/         # Cart, Checkout, Payment
│   ├── order/        # OrderHistory, OrderDetail, Tracking
│   └── profile/      # Profile, Address, Settings
├── store/            # Redux store setup
├── theme/            # Colors, typography, spacing tokens
├── types/            # Global TypeScript type definitions
└── utils/            # Date, currency, validation helpers
```

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch — `git checkout -b feature/your-feature`
3. **Commit** your changes — `git commit -m "feat: add your feature"`
4. **Push** to the branch — `git push origin feature/your-feature`
5. **Open** a Pull Request

Please follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

Made with ❤️ by the **KLP Computer Team**

</div>
