# TaskFlow

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-C5F74F?logo=drizzle&logoColor=black)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![Postman](https://img.shields.io/badge/Postman-FF6C37?logo=postman&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)
![React](https://img.shields.io/badge/React-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tests](https://img.shields.io/badge/API_tests-25%2F25_Passed-brightgreen)

Modern, modüler ve test edilebilir bir proje ve görev yönetimi uygulaması.

TaskFlow, görevlerin oluşturulmasını, ekip üyelerine atanmasını, önceliklendirilmesini ve tamamlanma durumlarının takip edilmesini sağlayan bir yazılım geliştirme projesidir.

## Proje Durumu

| Bileşen | Durum |
| --- | --- |
| Backend REST API | Tamamlandı; yerel ve Docker ortamında doğrulandı |
| Veri tabanı altyapısı | Tamamlandı |
| Docker altyapısı | Tamamlandı; API ve PostgreSQL sağlık kontrolleri başarılı |
| Otomatik API testleri | 24 senaryo, ana test dahil 25/25 başarılı |
| Ortak API tipleri | `@taskflow/shared` paketi oluşturuldu |
| Frontend | Geliştirme aşamasında; React, SCSS tema sistemi ve HTTP istemcisi hazır |
| Canlı frontend dağıtımı | Henüz tamamlanmadı |

Frontend tarafında görev listeleme, oluşturma, düzenleme ve silme ekranları henüz tamamlanmamıştır.

## Özellikler

- Görev oluşturma, görüntüleme, güncelleme ve silme.
- Proje ve kullanıcı listeleme.
- Proje üyeliklerinin görüntülenmesi ve ekip üyelerine görev atama.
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
- Otomatik API entegrasyon testleri.
- Frontend için SCSS design tokenları, açık/koyu tema ve ortak HTTP istemcisi.

## Teknoloji Yığını

| Teknoloji           | Kullanım Alanı                    |
| ------------------- | --------------------------------- |
| Node.js             | Runtime                           |
| TypeScript          | Tip güvenliği                     |
| Express.js 5        | REST API                          |
| PostgreSQL 17       | Veri tabanı                       |
| Drizzle ORM         | Veri tabanı erişimi               |
| Drizzle Kit         | Migration yönetimi                |
| Zod                 | Veri doğrulama                    |
| TSX                 | TypeScript runtime                |
| npm Workspaces      | Monorepo yönetimi                 |
| Biome               | Linting ve formatting             |
| Docker Compose      | Container yönetimi                |
| Postman             | Manuel API testleri               |
| Node.js Test Runner | Otomatik API entegrasyon testleri |
| React | Frontend bileşenleri |
| Vite | Frontend geliştirme sunucusu ve build |
| Sass / SCSS Modules | Tasarım sistemi ve bileşen stilleri |
| Lucide React | Arayüz ikonları |
| Native Fetch API | HTTP istemcisi ve entegrasyon testleri |

## Proje Yapısı

```text
taskflow-capstone/
├── apps/
│   ├── api/                  # Express REST API
│   │   ├── src/
│   │   └── tests/            # Native API entegrasyon testleri
│   └── web/                  # React + Vite frontend
├── packages/
│   ├── database/             # PostgreSQL ve Drizzle ORM
│   └── shared/               # Ortak HTTP veri sözleşmeleri
├── docs/
│   └── backend/
│       ├── postman/
│       ├── tests/            # TAP ve npm audit raporları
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
    Client["React / HTTP Client"]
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
docker compose up -d --wait postgres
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
docker compose up -d --build --wait
```

Her iki yöntem de aynı PostgreSQL servisini kullanmaktadır. Port çakışmasını önlemek için iki API çalıştırma yöntemi aynı anda kullanılmamalıdır.

API adresi:

<http://127.0.0.1:3000>

Health check:

<http://127.0.0.1:3000/health>

### 8. Frontend geliştirme sunucusunu başlatın

`apps/web/.env.example` dosyasını aynı dizinde `.env.local` olarak kopyalayın.

Windows PowerShell:

```powershell
Copy-Item apps/web/.env.example apps/web/.env.local
```

Linux / macOS:

```bash
cp apps/web/.env.example apps/web/.env.local
```

Örnek değer:

```dotenv
VITE_API_URL=http://127.0.0.1:3000/api/v1
```

`VITE_` ön ekli değerler tarayıcıya açılabilir; bu dosyada gizli anahtar veya veri tabanı şifresi bulunmamalıdır.

```bash
npm run dev -w @taskflow/web
```

Varsayılan adres: <http://localhost:5173>. Vite farklı bir port seçerse terminaldeki adresi ve CORS yapılandırmasını kontrol edin.

Frontend production çıktısı oluşturmak için:

```bash
npm run build -w @taskflow/web
```

Çıktı `apps/web/dist/` dizinine alınır. Bu komut dağıtım gerçekleştirmez.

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

Postman Collection, manuel API doğrulaması ve endpoint gösterimleri için korunmaktadır. Otomatik entegrasyon testleri Node.js'in yerleşik `node:test`, `node:assert/strict` ve `fetch()` özellikleriyle çalışır. TypeScript test dosyaları TSX ile yürütülür; ek bir harici test runner paketi kullanılmaz.

### Testleri çalıştırma

API ve PostgreSQL çalışır durumda olmalıdır. Testleri yalnızca demo seed verileriyle hazırlanmış yerel geliştirme veya test veri tabanında çalıştırın. Sıralama senaryosu tam olarak üç seed görevi, üyelik senaryosu ise üç demo üyeyi bekler. Başka görevler eklenmiş bir veri tabanında bu kontroller başarısız olabilir.

```bash
npm run typecheck:tests -w @taskflow/api
npm run test:api
```

| Test grubu | Senaryo |
| --- | ---: |
| Tasks | 11 |
| Users | 2 |
| Projects | 3 |
| Validation & Errors | 6 |
| System | 2 |
| **Toplam** | **24** |

### Son doğrulanan sonuç (12 Aralık 2026)

| Metrik | Sonuç |
| --- | ---: |
| Alt test / senaryo | 24 |
| Ana test dahil toplam | 25 |
| Başarılı | 25 |
| Başarısız | 0 |
| Atlanan / iptal edilen | 0 |
| Docker API test çalıştırması | 627,53 ms |

Testler yerel API ve Docker üzerinde çalışan API ile başarıyla doğrulanmıştır. Kullanıcı UUID'leri dinamik olarak çözümlenir. Testler kendi geçici görevlerini oluşturur ve kaydedilen görev kimliklerini temizleme aşamasında kullanır. Süreç zorla sonlandırılırsa veya oluşturma yanıtı alınamazsa geçici kayıt kalabilir.

- [Postman Collection](docs/backend/postman/TaskFlow-API.postman_collection.json)
- [Güncel entegrasyon test raporu (TAP)](docs/backend/tests/integration-results.tap)

Postman ekran görüntüleri teslim öncesi ayrıca hazırlanmalıdır. Önceki Newman çalıştırmaları güncel native test sonuçlarından ayrı değerlendirilir.

## Bağımlılık Güvenliği

12 Aralık 2026 tarihinde yerel monorepoda gerçekleştirilen `npm audit` ve `npm audit --omit=dev` kontrollerinde sıfır bilinen npm güvenlik açığı raporlanmıştır.

| Aşama | Audit kaydı |
| --- | ---: |
| İlk denetim | 23 |
| esbuild uyumsuzluğu ve eski transitif sürüm düzeltildikten sonra | 19 |
| Newman kaldırıldıktan sonra | 0 |

- Drizzle Kit'in eski `@esbuild-kit/core-utils` bağımlılığı için root `package.json` içinde kapsamı sınırlandırılmış `esbuild: 0.25.12` override'ı kullanılır.
- Vite için frontend workspace'inde `esbuild@0.28.2` sabitlenmiştir.
- Newman kaldırılmış, Postman Collection korunmuş ve otomatik testler Node.js Test Runner'a taşınmıştır.
- Lockfile yeniden oluşturulmuş ve temiz kurulum doğrulanmıştır. Drizzle Kit'in eski loader paketleri hâlâ deprecated durumdadır; sonraki güncellemelerde override yeniden değerlendirilmelidir.

```bash
npm audit
npm audit --omit=dev
```

Raporlar: [Tüm bağımlılıklar](docs/backend/tests/security-audit.json) · [Production bağımlılıkları](docs/backend/tests/production-security-audit.json).

Bu sonuçlar denetim anındaki bilinen npm açıklarını ifade eder; uygulama güvenliği veya container işletim sistemi paketleri için kapsamlı bir güvenlik garantisi değildir.

## Geliştirme Komutları

| Komut                                     | Açıklama                                    |
| ----------------------------------------- | ------------------------------------------- |
| npm ci                                    | Bağımlılıkları yükle                        |
| npm run dev -w @taskflow/api              | Geliştirme sunucusunu başlat                |
| npm run start -w @taskflow/api            | API'yi başlat                               |
| npm run typecheck -w @taskflow/api        | API tip kontrolü                            |
| npm run typecheck -w @taskflow/database   | Database tip kontrolü                       |
| npm run db:test -w @taskflow/database     | Veri tabanı bağlantısını test et            |
| npm run db:generate -w @taskflow/database | Migration oluştur                           |
| npm run db:migrate -w @taskflow/database  | Migration uygula                            |
| npm run db:seed -w @taskflow/database     | Başlangıç verilerini oluştur                |
| npm run db:studio -w @taskflow/database   | Drizzle Studio'yu başlat                    |
| npm run test:api                          | Native API entegrasyon testlerini çalıştır  |
| npm run typecheck:tests -w @taskflow/api  | Test kodlarının tip kontrolünü gerçekleştir |
| npm run typecheck --workspaces --if-present | Tüm workspace tip kontrolleri |
| npm run dev -w @taskflow/web | Frontend geliştirme sunucusu |
| npm run build -w @taskflow/web | Frontend production build |
| npm run typecheck -w @taskflow/shared | Ortak sözleşmelerin tip kontrolü |
| npm audit | Tüm npm bağımlılıklarını denetle |
| npm audit --omit=dev | Production npm bağımlılıklarını denetle |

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

| Belge                                                                             | Açıklama                                       |
| --------------------------------------------------------------------------------- | ---------------------------------------------- |
| [Proje Tanıtımı](docs/backend/introduction.md)                                    | Projenin amacı ve kapsamı                      |
| [Yazılım Mimarisi](docs/backend/architecture.md)                                  | Katmanlar ve sistem mimarisi                   |
| [Veri Tabanı Tasarımı](docs/backend/database.md)                                  | Şema, ilişkiler ve migration                   |
| [API Reference](docs/backend/api-reference.md)                                    | Endpoint ve HTTP sözleşmeleri                  |
| [Postman Collection](docs/backend/postman/TaskFlow-API.postman_collection.json) | Manuel API doğrulaması ve endpoint gösterimi |
| [Entegrasyon Test Raporu](docs/backend/tests/integration-results.tap)             | Native API test sonuçları                      |
| [Güvenlik Raporu](docs/backend/tests/security-audit.json)                         | Tüm npm bağımlılıklarının güvenlik denetimi    |
| [Production Güvenlik Raporu](docs/backend/tests/production-security-audit.json)   | Production bağımlılıklarının güvenlik denetimi |

## Mevcut Sınırlamalar

Mevcut sürüm eğitim ve yerel geliştirme amaçlı hazırlanmıştır.

Kimlik doğrulama, yetkilendirme ve rol tabanlı erişim kontrolü mevcut sürümün kapsamı dışındadır. Kullanıcı ve proje kaynakları salt okunur olarak sunulmaktadır.

Migration ve seed işlemleri manuel olarak gerçekleştirilmektedir. Frontend CRUD ekranları ve canlı dağıtım henüz tamamlanmamıştır.

Kimlik doğrulama ve yetkilendirme mekanizmaları eklenmeden API'nin herkese açık production ortamında kullanılması önerilmez.

## Geliştirici

Emir — Web Developer

Modern web teknolojileri kullanılarak staj bitirme projesi kapsamında geliştirilmiştir.

## Lisans

Bu proje [MIT License](LICENSE) kapsamında lisanslanmıştır.
