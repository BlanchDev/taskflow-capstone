# TaskFlow

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-C5F74F?logo=drizzle&logoColor=black)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Postman](https://img.shields.io/badge/Postman-FF6C37?logo=postman&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)
![Tests](https://img.shields.io/badge/Tests-56%2F56_Passed-brightgreen)

Modern, modüler ve test edilebilir bir proje ve görev yönetimi uygulaması.

TaskFlow, görevlerin oluşturulmasını, ekip üyelerine atanmasını, önceliklendirilmesini ve tamamlanma durumlarının takip edilmesini sağlayan bir yazılım geliştirme projesidir.

## Proje Durumu

| Bileşen               | Durum               |
| --------------------- | ------------------- |
| Backend REST API      | Tamamlandı          |
| Veri tabanı altyapısı | Tamamlandı          |
| Docker altyapısı      | Tamamlandı          |
| Otomatik API testleri | 56/56 başarılı      |
| Frontend              | Geliştirme planında |

## Özellikler

- Görev oluşturma, görüntüleme, güncelleme ve silme.
- Proje ve kullanıcı listeleme.
- Proje üyelikleri ve görev atama.
- Görev durumu ve öncelik yönetimi.
- Filtreleme, arama, sıralama ve sayfalama.
- Görev istatistikleri ve tamamlanma oranı.
- Merkezi request validation.
- Global error handling.
- HTTP request logging.
- CORS yapılandırması.
- Health check endpoint'i.
- Graceful shutdown.
- Docker Compose desteği.
- Otomatik API testleri.

## Teknoloji Yığını

| Teknoloji        | Kullanım Alanı        |
| ---------------- | --------------------- |
| Node.js          | Runtime               |
| TypeScript       | Tip güvenliği         |
| Express.js 5     | REST API              |
| PostgreSQL 17    | Veri tabanı           |
| Drizzle ORM      | Veri tabanı erişimi   |
| Drizzle Kit      | Migration yönetimi    |
| Zod              | Veri doğrulama        |
| TSX              | TypeScript runtime    |
| npm Workspaces   | Monorepo yönetimi     |
| Biome            | Linting ve formatting |
| Docker Compose   | Container yönetimi    |
| Postman & Newman | API testleri          |

## Proje Yapısı

```text
taskflow-capstone/
├── apps/
│   ├── api/                  # Express REST API
│   └── web/                  # Frontend workspace alanı
├── packages/
│   ├── database/             # PostgreSQL ve Drizzle ORM
│   └── shared/               # Ortak kodlar için ayrılan alan
├── docs/
│   └── backend/
│       ├── postman/
│       ├── screenshots/
│       ├── introduction.md
│       ├── architecture.md
│       ├── database.md
│       └── api-reference.md
├── .dockerignore
├── .env.example
├── .gitignore
├── biome.json
├── compose.yaml
├── package.json
├── package-lock.json
└── README.md
```

## Sistem Mimarisi

```mermaid
flowchart TD
    Client["HTTP Client"]
    API["Express API"]
    Router["Router"]
    Validation["Validation Middleware"]
    Controller["Controller"]
    Service["Service"]
    Database["Drizzle ORM"]
    PostgreSQL[("PostgreSQL")]

    Client <-->|HTTP / JSON| API
    API --> Router
    Router --> Validation
    Validation --> Controller
    Controller --> Service
    Service --> Database
    Database <--> PostgreSQL
```

## Gereksinimler

- Node.js 24 LTS veya uyumlu daha yeni bir sürüm.
- npm.
- Docker.
- Docker Compose v2.
- Git.

Postman, grafik arayüz üzerinden API testleri gerçekleştirmek için isteğe bağlı olarak kullanılabilir.

## Kurulum

### 1. Projeyi klonlayın

GitHub üzerinden repository'yi klonlayın ve proje dizinine geçin.

### 2. Bağımlılıkları yükleyin

```bash
npm ci
```

### 3. Environment yapılandırması

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux / macOS:

```bash
cp .env.example .env
```

`.env` dosyasındaki veri tabanı bağlantı bilgilerini kendi geliştirme ortamınıza göre düzenleyin.

Örnek yapılandırma:

```dotenv
POSTGRES_USER=taskflow_user
POSTGRES_PASSWORD=YOUR_PASSWORD
POSTGRES_DB=taskflow_db

DATABASE_URL=postgresql://taskflow_user:YOUR_PASSWORD@localhost:5432/taskflow_db
DATABASE_URL_DOCKER=postgresql://taskflow_user:YOUR_PASSWORD@postgres:5432/taskflow_db

NODE_ENV=development
HOST=127.0.0.1
PORT=3000

CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

`YOUR_PASSWORD` alanlarını kendi belirlediğiniz şifreyle değiştirin. Bağlantı adresinde özel karakter içeren şifreler uygun şekilde URL encode edilmelidir.

`DATABASE_URL`, yerel geliştirme ve migration araçları tarafından kullanılmaktadır.

`DATABASE_URL_DOCKER`, Docker içerisindeki API'nin PostgreSQL bağlantısı için kullanılmaktadır.

Gerçek environment dosyaları Git deposuna dahil edilmemelidir.

### 4. PostgreSQL servisini başlatın

```bash
docker compose up -d postgres
```

Servis durumunu kontrol edin:

```bash
docker compose ps
```

PostgreSQL servisi sağlıklı duruma geldikten sonra sonraki adıma geçin.

### 5. Veri tabanı migration işlemlerini uygulayın

```bash
npm run db:migrate -w @taskflow/database
```

### 6. Başlangıç verilerini oluşturun

```bash
npm run db:seed -w @taskflow/database
```

Veri tabanı bağlantısını doğrulayın:

```bash
npm run db:test -w @taskflow/database
```

### 7. API'yi başlatın

API iki farklı şekilde çalıştırılabilir.

#### Seçenek A — Yerel geliştirme

```bash
npm run dev -w @taskflow/api
```

#### Seçenek B — Docker

```bash
docker compose up -d --build
```

Her iki yöntem de aynı PostgreSQL servisini kullanmaktadır. Port çakışmasını önlemek için iki API çalıştırma yöntemi aynı anda kullanılmamalıdır.

API adresi:

<http://127.0.0.1:3000>

Health check:

<http://127.0.0.1:3000/health>

## REST API Endpoints

### System

| Method | Endpoint | Açıklama        |
| ------ | -------- | --------------- |
| GET    | /        | API bilgileri   |
| GET    | /health  | Sağlık kontrolü |

### Tasks

| Method | Endpoint                 | Açıklama             |
| ------ | ------------------------ | -------------------- |
| GET    | /api/v1/tasks            | Görevleri listele    |
| GET    | /api/v1/tasks/:id        | Görev detayları      |
| POST   | /api/v1/tasks            | Görev oluştur        |
| PATCH  | /api/v1/tasks/:id        | Görev güncelle       |
| DELETE | /api/v1/tasks/:id        | Görev sil            |
| GET    | /api/v1/tasks/statistics | Görev istatistikleri |

### Users

| Method | Endpoint          | Açıklama              |
| ------ | ----------------- | --------------------- |
| GET    | /api/v1/users     | Kullanıcıları listele |
| GET    | /api/v1/users/:id | Kullanıcı detayları   |

### Projects

| Method | Endpoint                     | Açıklama          |
| ------ | ---------------------------- | ----------------- |
| GET    | /api/v1/projects             | Projeleri listele |
| GET    | /api/v1/projects/:id         | Proje detayları   |
| GET    | /api/v1/projects/:id/members | Proje üyeleri     |

### Örnek İstekler

```http
GET /api/v1/tasks?status=pending&priority=high
GET /api/v1/tasks?search=database
GET /api/v1/tasks?page=1&limit=2
GET /api/v1/tasks?sortBy=title&sortOrder=asc
```

Detaylı endpoint açıklamaları için [API Reference](docs/backend/api-reference.md) belgesini inceleyebilirsiniz.

## Veri Tabanı

TaskFlow veri tabanı dört temel tablodan oluşmaktadır:

- `users`
- `projects`
- `project_members`
- `tasks`

```mermaid
erDiagram
    USERS ||--o{ PROJECTS : owns
    USERS ||--o{ PROJECT_MEMBERS : joins
    PROJECTS ||--o{ PROJECT_MEMBERS : contains
    PROJECTS ||--o{ TASKS : contains
    USERS ||--o{ TASKS : creates
    USERS o|--o{ TASKS : assigned_to
```

Foreign key kısıtlamaları, composite primary key, enum veri tipleri ve indexler kullanılmaktadır.

Detaylı şema için [Veri Tabanı Tasarımı](docs/backend/database.md) belgesini inceleyebilirsiniz.

## Testler

API testleri Postman ve Newman kullanılarak hazırlanmıştır.

API çalışır durumdayken:

```bash
npm run test:api
```

### Test Sonuçları

| Test Grubu          | Request | Başarılı Assertion |
| ------------------- | ------: | -----------------: |
| System              |       2 |                  5 |
| Tasks               |      11 |                 25 |
| Users               |       2 |                  5 |
| Projects            |       3 |                  8 |
| Validation & Errors |       6 |                 13 |
| **Toplam**          |  **24** |             **56** |

Son doğrulanan Newman test çalıştırması:

- Başarılı assertion: 56
- Başarısız assertion: 0
- Başarı oranı: %100
- Ortalama yanıt süresi: 14 ms
- Toplam test süresi: 1,377 saniye

Yanıt süreleri yerel geliştirme ortamında gerçekleştirilen test çalıştırmasına aittir ve kapsamlı bir performans benchmark sonucu değildir.

Testlerin bir bölümü demo seed verilerine bağlıdır.

### Postman Collection

[Collection dosyası](docs/backend/postman/TaskFlow.fixed.postman_collection.json)

[JSON test raporu](docs/backend/postman/test-results.json)

[Test ekran görüntüleri](docs/backend/screenshots/)

## Geliştirme Komutları

| Komut                                     | Açıklama                         |
| ----------------------------------------- | -------------------------------- |
| npm ci                                    | Bağımlılıkları yükle             |
| npm run dev -w @taskflow/api              | Geliştirme sunucusunu başlat     |
| npm run start -w @taskflow/api            | API'yi başlat                    |
| npm run typecheck -w @taskflow/api        | API tip kontrolü                 |
| npm run typecheck -w @taskflow/database   | Database tip kontrolü            |
| npm run db:test -w @taskflow/database     | Veri tabanı bağlantısını test et |
| npm run db:generate -w @taskflow/database | Migration oluştur                |
| npm run db:migrate -w @taskflow/database  | Migration uygula                 |
| npm run db:seed -w @taskflow/database     | Başlangıç verilerini oluştur     |
| npm run db:studio -w @taskflow/database   | Drizzle Studio'yu başlat         |
| npm run test:api                          | Newman API testlerini çalıştır   |

## Docker Komutları

| Komut                         | Açıklama                        |
| ----------------------------- | ------------------------------- |
| docker compose up -d postgres | PostgreSQL servisini başlat     |
| docker compose up -d --build  | Servisleri oluştur ve başlat    |
| docker compose ps             | Container durumlarını görüntüle |
| docker compose logs -f api    | API loglarını takip et          |
| docker compose stop api       | API container'ını durdur        |
| docker compose start api      | API container'ını başlat        |
| docker compose down           | Container'ları ve ağı kaldır    |

**Uyarı:** `docker compose down -v` komutu PostgreSQL volume'unu ve içerisindeki verileri silebilir.

## Dokümantasyon

| Belge                                                                             | Açıklama                      |
| --------------------------------------------------------------------------------- | ----------------------------- |
| [Proje Tanıtımı](docs/backend/introduction.md)                                    | Projenin amacı ve kapsamı     |
| [Yazılım Mimarisi](docs/backend/architecture.md)                                  | Katmanlar ve sistem mimarisi  |
| [Veri Tabanı Tasarımı](docs/backend/database.md)                                  | Şema, ilişkiler ve migration  |
| [API Reference](docs/backend/api-reference.md)                                    | Endpoint ve HTTP sözleşmeleri |
| [Postman Collection](docs/backend/postman/TaskFlow.fixed.postman_collection.json) | Otomatik API testleri         |
| [Test Raporu](docs/backend/postman/test-results.json)                             | Newman test sonuçları         |

## Mevcut Sınırlamalar

Mevcut sürüm eğitim ve yerel geliştirme amaçlı hazırlanmıştır.

Kimlik doğrulama, yetkilendirme ve rol tabanlı erişim kontrolü mevcut sürümün kapsamı dışındadır. Kullanıcı ve proje kaynakları salt okunur olarak sunulmaktadır.

Migration ve seed işlemleri manuel olarak gerçekleştirilmektedir.

Kimlik doğrulama ve yetkilendirme mekanizmaları eklenmeden API'nin herkese açık production ortamında kullanılması önerilmez.

## Geliştirici

Emir — Web Developer

Modern web teknolojileri kullanılarak staj bitirme projesi kapsamında geliştirilmiştir.

## Lisans

Bu proje [MIT License](LICENSE) kapsamında lisanslanmıştır.
