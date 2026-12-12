# TaskFlow — Yazılım Mimarisi

## 1. Mimari Yaklaşım

TaskFlow, monorepo organizasyonu ve katmanlı yazılım mimarisi kullanılarak geliştirilmiştir.

Uygulamanın temel mimari prensipleri:

- Separation of Concerns (Sorumlulukların Ayrılması)
- Single Responsibility Principle (Tek Sorumluluk İlkesi)
- DRY (Don't Repeat Yourself)
- Modülerlik
- Tip güvenliği
- Test edilebilirlik
- Sürdürülebilirlik

Backend, HTTP tabanlı REST API olarak çalışmaktadır. Veri tabanı işlemleri bağımsız bir workspace paketi üzerinden gerçekleştirilmektedir.

## 2. Monorepo Organizasyonu

Proje, npm Workspaces kullanılarak organize edilmiştir.

```text
taskflow-capstone/
├── apps/
│   ├── api/
│   └── web/
├── packages/
│   ├── database/
│   └── shared/
├── docs/
├── compose.yaml
├── package.json
└── package-lock.json
```

| Workspace         | Sorumluluk                                           |
| ----------------- | ---------------------------------------------------- |
| apps/api          | Express REST API                                     |
| apps/web          | React, Vite, SCSS Modules, sayfalar ve feature API istemcileri |
| packages/database | Veri tabanı şemaları, ilişkiler ve bağlantı yönetimi |
| packages/shared   | Ortak API veri sözleşmeleri ve tipler                |
| docs              | Teknik dokümantasyon ve test çıktıları               |

Dört aktif npm workspace bulunmaktadır. `@taskflow/web`, ortak tipleri `@taskflow/shared` üzerinden kullanır. API entegrasyon testleri de shared paketini geliştirme bağımlılığı olarak kullanır; API'nin production kaynak kodu henüz bu pakete bağlı değildir.

Shared paketinde React, Express veya Drizzle ORM bağımlılığı bulunmaz. HTTP üzerinden taşınan DTO'lar ve response tipleri tanımlanır; tarih alanları JSON sözleşmesinde string olarak temsil edilir. Frontend doğrudan database paketini import etmez.

## 3. Sistem Mimarisi

```mermaid
flowchart TD
    Client["React / HTTP Client"]
    Shared["@taskflow/shared"]
    Tests["Native API tests"]
    API["Express REST API"]
    DBPackage["@taskflow/database"]
    PostgreSQL[("PostgreSQL 17")]

    Client -.->|TypeScript types| Shared
    Tests -.->|TypeScript types| Shared
    Tests -->|HTTP / JSON| API
    Client <-->|HTTP / JSON| API
    API --> DBPackage
    DBPackage <-->|SQL / Connection Pool| PostgreSQL
```

HTTP istemcileri doğrudan veri tabanına erişmez. Bütün veri işlemleri REST API üzerinden gerçekleştirilir.

Frontend React, Vite ve SCSS Modules kullanır. `app/`, `components/`, `features/`, `hooks/`, `layouts/`, `pages/`, `styles/` ve `types/` klasörleri uygulama sorumluluklarını ayırır. Feature katmanları API istemcilerini, TanStack Query sorgularını, cache anahtarlarını ve mutasyonlarını içerir. Görevler için oluşturma, listeleme, güncelleme ve silme akışları; projeler için oluşturma ve üye atama; ekip üyeleri için kullanıcı oluşturma akışları bulunur. `fetch()` tabanlı ortak HTTP istemcisi hata kodlarını `ApiError` ile taşır. Açık/koyu tema tercihi yerel depolamada saklanır. Canlı dağıtım henüz yapılmamıştır.

Frontend HTTP istemcisindeki `ApiError` sınıfı HTTP durum kodu ve API hata kodunu taşır. `@taskflow/shared` API veri sözleşmelerini frontend ve entegrasyon testleriyle paylaşır. TypeScript sözleşmeleri derleme zamanı kontrolü sağlar; HTTP yanıtları için kapsamlı runtime şema doğrulaması henüz uygulanmamıştır.

## 4. Backend Katmanları

```mermaid
flowchart TD
    Request["HTTP Request"]
    Middleware["Global Middleware"]
    Router["Router"]
    Validation["Validation Middleware"]
    Controller["Controller"]
    Service["Service"]
    Database["Database Package"]
    PostgreSQL[("PostgreSQL")]

    Request --> Middleware
    Middleware --> Router
    Router --> Validation
    Validation --> Controller
    Controller --> Service
    Service --> Database
    Database --> PostgreSQL
```

### 4.1. Router

HTTP endpoint'lerinin tanımlanmasından ve ilgili middleware ile controller fonksiyonlarının eşleştirilmesinden sorumludur.

### 4.2. Middleware

HTTP isteklerinin işlenmesi sırasında ortak sorumlulukları yerine getirir.

- Request logging
- CORS yapılandırması
- JSON body parsing
- Request validation
- Global error handling

### 4.3. Controller

HTTP katmanı ile service katmanı arasındaki iletişimi sağlar.

- Doğrulanmış istek verilerini alır.
- İlgili service fonksiyonunu çağırır.
- HTTP durum kodunu belirler.
- JSON response oluşturur.

### 4.4. Service

Uygulamanın iş mantığından sorumludur.

- CRUD işlemleri
- Proje üyeliği kontrolleri
- Görev atama kuralları
- Filtreleme ve arama
- Sayfalama ve sıralama
- İstatistik hesaplamaları
- Veri tabanı transaction yönetimi

### 4.5. Database

Drizzle ORM ve PostgreSQL bağlantı havuzu üzerinden veri tabanı erişimini sağlar.

Veri tabanı şemaları, ilişkiler, migration dosyaları ve seed işlemleri bu pakette yönetilir.

## 5. Modüler Backend Yapısı

```text
apps/api/src/
├── middlewares/
│   ├── cors.middleware.ts
│   ├── error.middleware.ts
│   ├── logger.middleware.ts
│   └── validate.middleware.ts
├── modules/
│   ├── tasks/
│   ├── users/
│   └── projects/
├── routes/
│   └── health.routes.ts
├── schemas/
│   └── common.schema.ts
├── utils/
│   └── app-error.ts
├── app.ts
└── server.ts
```

Her modül kendi sorumluluk alanına ait router, controller ve service dosyalarını içerir. Görev modülü ayrıca kendisine özel validation şemalarını barındırır.

## 6. HTTP Request Lifecycle

Görev oluşturma işlemi için örnek istek akışı:

```mermaid
sequenceDiagram
    participant C as Client
    participant R as Router
    participant V as Validation
    participant CT as Controller
    participant S as Service
    participant DB as PostgreSQL

    C->>R: POST /api/v1/tasks
    R->>V: Validate request body

    alt Invalid request
        V-->>C: 400 Validation Error
    else Valid request
        V->>CT: Validated data
        CT->>S: Create task
        S->>DB: Transaction and queries
        DB-->>S: Created task
        S-->>CT: Task data
        CT-->>C: 201 Created
    end
```

## 7. Merkezi Veri Doğrulama

Zod kullanılarak HTTP isteklerinin body, params ve query alanları doğrulanmaktadır.

Ortak validation middleware'i sayesinde modüllerde tekrarlanan doğrulama kodları azaltılmıştır.

Doğrulanmış ve dönüştürülmüş veriler `res.locals.validated` üzerinden controller katmanına aktarılmaktadır. Dönüşüm gerektirmeyen UUID parametreleri doğrulama sonrasında `req.params` üzerinden okunabilmektedir.

## 8. Hata Yönetimi

Uygulama hataları `AppError` sınıfı üzerinden tanımlanmaktadır.

Global error middleware, hataları standart bir JSON response formatına dönüştürür.

```json
{
  "success": false,
  "error": {
    "code": "TASK_NOT_FOUND",
    "message": "Task not found"
  }
}
```

Beklenmeyen sunucu hatalarında istemciye dahili sistem detayları gönderilmez.

## 9. Docker Mimarisi

```mermaid
flowchart TD
    Client["Host / HTTP Client"]

    subgraph Docker["Docker Compose Network"]
        API["API Container"]
        PG[("PostgreSQL Container")]
        Volume[("postgres_data Volume")]

        API -->|postgres:5432| PG
        PG --- Volume
    end

    Client -->|127.0.0.1:3000| API
```

API ve PostgreSQL bağımsız container'lar içerisinde çalışmaktadır.

PostgreSQL verileri kalıcı Docker volume içerisinde saklanmaktadır.

API container'ı:

- Node.js 24 LTS tabanlıdır.
- Yalnızca gerekli production bağımlılıklarını içerir.
- Root olmayan kullanıcıyla çalışır.
- Docker layer caching yaklaşımını kullanır.
- TypeScript kaynak kodlarını TSX ile çalıştırır.
- Dört workspace'in `package.json` dosyasını ve ortak lockfile'ı kopyalar.
- `npm ci --omit=dev --workspace=@taskflow/api --workspace=@taskflow/database --include-workspace-root=false` ile API ve database odaklı production kurulumu yapar.
- Frontend kaynaklarını ve entegrasyon testlerini image'a kopyalamaz. Shared paketinin kaynakları şu an production API için gerekli değildir; ileride runtime bağımlılığı olursa Dockerfile yeniden düzenlenmelidir.

API ve PostgreSQL sağlık kontrolleri Docker Compose üzerinden doğrulanmıştır. Host portları `127.0.0.1` adresine bağlanır; API container içerisinde `0.0.0.0:3000` üzerinden dinler. Migration ve seed işlemleri host üzerinden ayrıca çalıştırılır.

## 10. Graceful Shutdown

```mermaid
flowchart TD
    Signal["SIGINT / SIGTERM"]
    HTTP["Close HTTP Server"]
    Requests["Complete Active Requests"]
    Pool["Close Database Pool"]
    Exit["Process Exit"]

    Signal --> HTTP
    HTTP --> Requests
    Requests --> Pool
    Pool --> Exit
```

Uygulama kapanırken önce HTTP sunucusu kapatılır ve aktif isteklerin tamamlanması beklenir. Ardından PostgreSQL bağlantı havuzu kapatılır.

Kapanma işleminin takılması durumunda 10 saniyelik timeout mekanizması bulunmaktadır.

## 11. Test Mimarisi

Postman Collection manuel doğrulama için korunur. Otomatik API entegrasyon testleri Node.js'in yerleşik test runner altyapısı, `node:assert/strict` ve native `fetch()` kullanılarak gerçekleştirilir. TypeScript test dosyaları TSX ile çalıştırılır.

```text
apps/api/tests/
├── helpers.ts
├── api.test.ts
└── tsconfig.json
```

`helpers.ts` ortak HTTP istekleri, 10 saniyelik istek timeout'u, hata kontrolleri, dinamik seed üyeliği çözümleme ve geçici görev temizleme fonksiyonlarını barındırır. `api.test.ts` sıralı alt testleri tanımlar. Ayrı `tsconfig.json`, test kaynaklarının tip kontrolünü production kaynaklarından ayırır.

```mermaid
flowchart TD
    Runner["node:test"]
    Tests["api.test.ts"]
    Helpers["helpers.ts / fetch"]
    Shared["@taskflow/shared"]
    API["Local or Docker REST API"]
    DB[("PostgreSQL")]
    Runner --> Tests
    Tests --> Helpers
    Tests -.-> Shared
    Helpers -.-> Shared
    Helpers <-->|HTTP / JSON| API
    API --> DB
```

| Test grubu          | Senaryo |
| ------------------- | ------: |
| Tasks               |      11 |
| Users               |       2 |
| Projects            |       3 |
| Validation & Errors |       6 |
| System              |       2 |
| **Toplam**          |  **24** |

12 Aralık 2026 tarihinde hem yerel API hem Docker API üzerinde ana test dahil 25/25 test başarılı olmuş; başarısız, atlanan veya iptal edilen test bulunmamıştır. Docker API çalıştırmasının toplam süresi 627,53 ms'dir. TAP raporu ayrı bir çalıştırmada üretilmiştir.

```bash
npm run typecheck:tests -w @taskflow/api
npm run test:api
```

Kullanıcı kimlikleri proje üyelerinden dinamik olarak alınır. CRUD akışında benzersiz görev başlığı üretilir; oluşturulan görev kimliği kaydedilir. Test sonrası `t.after()` ile kaydedilmiş geçici kayıtlar temizlenmeye çalışılır. Boş güncelleme testi kendi geçici kaydını kullanır. Zorla sonlandırma, ağ hatası veya eksik oluşturma yanıtı halinde temizleme garanti edilemez.

Testler seed verisine bağımlıdır: sıralama senaryosu üç başlangıç görevini, üyelik senaryosu üç başlangıç üyesini bekler. Bu nedenle yalnızca ayrılmış yerel test/geliştirme veritabanında çalıştırılmalıdır.

- [Postman Collection](postman/Taskflow-API.postman_collection.json)
- [Native entegrasyon test raporu](tests/integration-results.tap)

## 12. Bağımlılık Güvenliği

İlk npm denetiminde 23 güvenlik kaydı bulunmuştur. Vite ile esbuild sürüm uyuşmazlığı ve Drizzle Kit'in eski transitif esbuild sürümü giderildikten sonra 19 kayıt kalmıştır. Kalan kayıtlar Newman bağımlılık ağacına aittir. Otomatik testler native Node.js altyapısına taşınarak Newman kaldırılmıştır.

Root `package.json` içindeki kapsamı sınırlandırılmış override:

```json
"overrides": {
  "@esbuild-kit/core-utils": {
    "esbuild": "0.25.12"
  }
}
```

Frontend workspace'i `esbuild@0.28.2` sürümünü sabitler. Drizzle Kit ve TSX/Vite kendi uyumlu esbuild sürümlerini kullanır. Lockfile yeniden oluşturulmuş, temiz kurulum ve Drizzle Kit kontrolleri yapılmıştır. Override eski paketin orijinal sürüm aralığı dışına çıktığı için sürüm güncellemelerinde yeniden değerlendirilmelidir. `@esbuild-kit/esm-loader` ve `@esbuild-kit/core-utils` hâlâ deprecated paketlerdir.

12 Aralık 2026 tarihli yerel monorepo denetimlerinde `npm audit` ve `npm audit --omit=dev` sıfır bilinen npm güvenlik açığı raporlamıştır.

- [Tam npm audit raporu](tests/security-audit.json)
- [Production npm audit raporu](tests/production-security-audit.json)

Bu denetimler uygulamanın, container image'ının veya işletim sistemi paketlerinin tüm güvenlik risklerini kapsamaz.

## 13. Mimari Sınırlamalar

Mevcut sürümde authentication ve authorization mekanizmaları bulunmamaktadır. Proje üyelikleri ve roller veri modeli seviyesinde tanımlanmıştır.

CORS, istemci origin yapılandırması için kullanılmaktadır ve bir yetkilendirme mekanizması değildir.

Migration ve seed işlemleri API başlangıcında otomatik olarak çalıştırılmamaktadır.

Mevcut sistem, yerel geliştirme ve eğitim amaçlı görev yönetimi senaryolarına odaklanmaktadır. Kimlik doğrulama ve yetkilendirme olmadan API herkese açık bir production ortamına sunulmamalıdır. Frontend görev CRUD akışlarını ve proje, ekip, ayarlar ekranlarını içerir; canlı dağıtım henüz yapılmamıştır.
