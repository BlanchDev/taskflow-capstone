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
| apps/web          | Frontend uygulaması için ayrılan alan                |
| packages/database | Veri tabanı şemaları, ilişkiler ve bağlantı yönetimi |
| packages/shared   | Ortak kodlar için ayrılan alan                       |
| docs              | Teknik dokümantasyon ve test çıktıları               |

Frontend ve shared paketleri backend geliştirme aşamasında aktif olarak kullanılmamaktadır.

## 3. Sistem Mimarisi

```mermaid
flowchart TD
    Client["HTTP Client / Frontend"]
    API["Express REST API"]
    DBPackage["@taskflow/database"]
    PostgreSQL[("PostgreSQL 17")]

    Client <-->|HTTP / JSON| API
    API --> DBPackage
    DBPackage <-->|SQL / Connection Pool| PostgreSQL
```

HTTP istemcileri doğrudan veri tabanına erişmez. Bütün veri işlemleri REST API üzerinden gerçekleştirilir.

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

API testleri Postman Collection ve Newman kullanılarak gerçekleştirilmektedir.

Test kapsamı:

| Test grubu          | Request | Assertion |
| ------------------- | ------: | --------: |
| Tasks               |      11 |        25 |
| Users               |       2 |         5 |
| Projects            |       3 |         8 |
| Validation & Errors |       6 |        13 |
| System              |       2 |         5 |
| Toplam              |      24 |        56 |

CRUD testlerinde oluşturulan görevin UUID değeri collection değişkeni olarak saklanmaktadır. Test akışı sonunda oluşturulan görev silinerek veri tabanının başlangıç durumunun korunması hedeflenmektedir.

## 12. Mimari Sınırlamalar

Mevcut sürümde authentication ve authorization mekanizmaları bulunmamaktadır. Proje üyelikleri ve roller veri modeli seviyesinde tanımlanmıştır.

CORS, istemci origin yapılandırması için kullanılmaktadır ve bir yetkilendirme mekanizması değildir.

Migration ve seed işlemleri API başlangıcında otomatik olarak çalıştırılmamaktadır.

Mevcut sistem, yerel geliştirme ve eğitim amaçlı görev yönetimi senaryolarına odaklanmaktadır.
