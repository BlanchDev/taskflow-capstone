# TaskFlow — REST API Reference

## 1. Genel Bilgiler

TaskFlow API, HTTP ve JSON tabanlı bir REST API olarak geliştirilmiştir.

| Özellik             | Değer                          |
| ------------------- | ------------------------------ |
| API Version         | v1                             |
| Application Version | 0.1.0                          |
| Base URL            | <http://127.0.0.1:3000>        |
| API Prefix          | /api/v1                        |
| Content Type        | application/json               |
| Authentication      | Mevcut sürümde bulunmamaktadır |

JSON örnekleri demo veriye aittir. Kullanıcı UUID'leri ve zaman damgaları kurulumlar arasında değişebilir. Gerçek isteklerde kullanıcı kimliklerini `/api/v1/users` veya `/api/v1/projects/:id/members` üzerinden alın. Demo proje kimliği sabittir. Tarih alanları HTTP yanıtlarında ISO 8601 string olarak taşınır; nullable alanlar `null` olabilir.

Frontend ve API entegrasyon testleri `@taskflow/shared` paketindeki HTTP tiplerini kullanır. Bu TypeScript tipleri runtime response doğrulaması yerine geçmez.

## 2. Endpoint Listesi

| Method | Endpoint                     | Açıklama                  |
| ------ | ---------------------------- | ------------------------- |
| GET    | /                            | API bilgileri             |
| GET    | /health                      | Sistem sağlık kontrolü    |
| GET    | /api/v1/tasks                | Görevleri listeleme       |
| GET    | /api/v1/tasks/:id            | Görev detayları           |
| POST   | /api/v1/tasks                | Görev oluşturma           |
| PATCH  | /api/v1/tasks/:id            | Görev güncelleme          |
| DELETE | /api/v1/tasks/:id            | Görev silme               |
| GET    | /api/v1/tasks/statistics     | Görev istatistikleri      |
| GET    | /api/v1/users                | Kullanıcıları listeleme   |
| POST   | /api/v1/users                | Kullanıcı oluşturma      |
| GET    | /api/v1/users/:id            | Kullanıcı detayları       |
| GET    | /api/v1/projects             | Projeleri listeleme       |
| POST   | /api/v1/projects             | Proje oluşturma           |
| GET    | /api/v1/projects/:id         | Proje detayları           |
| GET    | /api/v1/projects/:id/members | Proje üyelerini listeleme |
| POST   | /api/v1/projects/:id/members | Projeye üye ekleme        |

## 3. Response Standartları

### Başarılı response

```json
{
  "success": true,
  "data": {}
}
```

### Sayfalama içeren response

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 3,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

### Hata response

```json
{
  "success": false,
  "error": {
    "code": "TASK_NOT_FOUND",
    "message": "Task not found"
  }
}
```

System endpoint'leri kendilerine özel response formatlarına sahiptir. Başarılı DELETE işlemlerinde response body bulunmamaktadır.

## 4. HTTP Status Codes

| Status                    | Açıklama                                |
| ------------------------- | --------------------------------------- |
| 200 OK                    | Başarılı sorgulama veya güncelleme      |
| 201 Created               | Yeni kayıt oluşturuldu                  |
| 204 No Content            | Kayıt başarıyla silindi                 |
| 400 Bad Request           | Geçersiz istek veya veri                |
| 404 Not Found             | Kayıt veya endpoint bulunamadı          |
| 500 Internal Server Error | Beklenmeyen sunucu hatası               |
| 503 Service Unavailable   | Sağlık kontrolünde servis erişim hatası |

## 5. System Endpoints

### 5.1. API Information

#### GET /

Response: `200 OK`

```json
{
  "name": "TaskFlow API",
  "version": "0.1.0",
  "status": "running"
}
```

### 5.2. Health Check

#### GET /health

API ve veri tabanı bağlantısının çalışma durumunu kontrol eder.

Response: `200 OK`

```json
{
  "status": "healthy",
  "services": {
    "api": "up",
    "database": "up"
  },
  "uptime": 120.45,
  "timestamp": "2026-12-11T16:26:57.689Z"
}
```

Veri tabanı bağlantısının başarısız olması durumunda `503 Service Unavailable` döndürülür.

`uptime` değeri saniye cinsindendir.

## 6. Task Endpoints

### 6.1. List Tasks

#### GET /api/v1/tasks

Görevleri filtreleme, arama, sıralama ve sayfalama desteğiyle listeler.

#### Query Parameters

| Parametre  | Tip     | Varsayılan | Açıklama                          |
| ---------- | ------- | ---------- | --------------------------------- |
| status     | Enum    | —          | Görev durumu                      |
| priority   | Enum    | —          | Görev önceliği                    |
| search     | String  | —          | Başlık ve açıklamada arama        |
| projectId  | UUID    | —          | Projeye göre filtreleme           |
| assigneeId | UUID    | —          | Görev sorumlusuna göre filtreleme |
| page       | Integer | 1          | Sayfa numarası                    |
| limit      | Integer | 10         | Sayfa başına kayıt sayısı         |
| sortBy     | Enum    | createdAt  | Sıralama kolonu                   |
| sortOrder  | Enum    | desc       | Sıralama yönü                     |

#### Parametre Kısıtlamaları

- page: 1–1.000.000
- limit: 1–100
- search: 1–200 karakter
- sortBy: createdAt, updatedAt, title, priority
- sortOrder: asc, desc
- status: pending, in_progress, completed
- priority: low, medium, high

Birden fazla filtre birlikte kullanılabilir. Arama işlemi büyük/küçük harf duyarsızdır.

#### Örnek İstekler

```http
GET /api/v1/tasks
GET /api/v1/tasks?status=pending
GET /api/v1/tasks?priority=high
GET /api/v1/tasks?status=pending&priority=high
GET /api/v1/tasks?search=database
GET /api/v1/tasks?page=1&limit=2
GET /api/v1/tasks?sortBy=title&sortOrder=asc
```

Response: `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "20000000-0000-4000-8000-000000000001",
      "projectId": "10000000-0000-4000-8000-000000000001",
      "assigneeId": "58b14bd9-0354-4755-a912-ec86ed4a5b88",
      "createdById": "5c09ea21-4863-475b-8b13-77d739b33ae1",
      "title": "Develop REST API",
      "description": "Implement task CRUD endpoints",
      "status": "pending",
      "priority": "high",
      "dueDate": null,
      "createdAt": "2026-12-10T21:05:12.341Z",
      "updatedAt": "2026-12-10T21:05:12.341Z"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

Bu response, filtre sonucunda tek görev döndürülen bir senaryoyu temsil etmektedir.

### 6.2. Get Task by ID

#### GET /api/v1/tasks/:id

Belirtilen UUID değerine sahip görevi getirir.

Path parameter:

| Parametre | Tip  | Zorunlu |
| --------- | ---- | ------- |
| id        | UUID | Evet    |

Örnek:

```http
GET /api/v1/tasks/20000000-0000-4000-8000-000000000001
```

Başarılı response: `200 OK`

Response içerisinde `success` ve tek bir görev nesnesi içeren `data` alanı bulunur.

Olası hatalar:

- 400 INVALID_ID
- 404 TASK_NOT_FOUND

### 6.3. Create Task

#### POST /api/v1/tasks

Yeni bir görev oluşturur.

Header:

```http
Content-Type: application/json
```

#### Request Body

| Alan        | Tip                      | Zorunlu | Varsayılan |
| ----------- | ------------------------ | ------- | ---------- |
| title       | String                   | Evet    | —          |
| description | String / null            | Hayır   | null       |
| projectId   | UUID                     | Evet    | —          |
| createdById | UUID                     | Evet    | —          |
| assigneeId  | UUID / null              | Hayır   | null       |
| status      | Enum                     | Hayır   | pending    |
| priority    | Enum                     | Hayır   | medium     |
| dueDate     | ISO 8601 DateTime / null | Hayır   | null       |

Başlık 1–200 karakter arasında olmalıdır. Başlık ve açıklama alanlarındaki baştaki ve sondaki boşluklar temizlenir.

#### Örnek Request (Create Task)

```json
{
  "title": "Develop dashboard",
  "description": "Implement dashboard components",
  "projectId": "10000000-0000-4000-8000-000000000001",
  "createdById": "5c09ea21-4863-475b-8b13-77d739b33ae1",
  "assigneeId": "58b14bd9-0354-4755-a912-ec86ed4a5b88",
  "priority": "high",
  "dueDate": "2026-12-31T18:00:00Z"
}
```

#### İş Kuralları

- İlgili proje mevcut olmalıdır.
- Görevi oluşturan kullanıcı projenin üyesi olmalıdır.
- Görev bir kullanıcıya atanıyorsa ilgili kullanıcı projenin üyesi olmalıdır.
- Bilinmeyen request alanları kabul edilmez.
- Geçersiz enum veya UUID değerleri reddedilir.

Başarılı response: `201 Created`

Response içerisinde oluşturulan görev nesnesi döndürülür.

### 6.4. Update Task

#### PATCH /api/v1/tasks/:id

Mevcut bir görevin belirtilen alanlarını günceller.

#### Güncellenebilir Alanlar

| Alan        | Tip                      |
| ----------- | ------------------------ |
| title       | String                   |
| description | String / null            |
| assigneeId  | UUID / null              |
| status      | Enum                     |
| priority    | Enum                     |
| dueDate     | ISO 8601 DateTime / null |

Bütün alanların gönderilmesi zorunlu değildir. Ancak en az bir alan gönderilmelidir.

`projectId`, `createdById`, `id`, `createdAt` ve `updatedAt` alanları bu endpoint üzerinden doğrudan değiştirilemez.

#### Örnek Request (Update Task)

```json
{
  "status": "completed",
  "priority": "low"
}
```

Görev atamasını kaldırmak için:

```json
{
  "assigneeId": null
}
```

Başarılı response: `200 OK`

Response içerisinde güncellenen görev nesnesi döndürülür.

### 6.5. Delete Task

#### DELETE /api/v1/tasks/:id

Belirtilen görevi kalıcı olarak siler.

Başarılı response:

```http
HTTP/1.1 204 No Content
```

Response body bulunmamaktadır.

Olası hatalar:

- 400 INVALID_ID
- 404 TASK_NOT_FOUND

### 6.6. Task Statistics

#### GET /api/v1/tasks/statistics

Sistemdeki görevlerin genel istatistiklerini döndürür.

Response: `200 OK`

```json
{
  "success": true,
  "data": {
    "total": 3,
    "byStatus": {
      "pending": 1,
      "inProgress": 1,
      "completed": 1
    },
    "byPriority": {
      "low": 1,
      "medium": 1,
      "high": 1
    },
    "completionRate": 33.33
  }
}
```

Tamamlanma oranı aşağıdaki formülle hesaplanmaktadır:

Completion Rate = (Completed Tasks / Total Tasks) × 100

Toplam görev sayısı sıfır olduğunda tamamlanma oranı sıfır olarak döndürülür.

Tamamlanma oranı iki ondalık basamağa yuvarlanır.

## 7. User Endpoints

### 7.1. List Users

#### GET /api/v1/users

Kullanıcıları isimlerine göre sıralayarak listeler.

Response: `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "58b14bd9-0354-4755-a912-ec86ed4a5b88",
      "name": "Ahmet"
    },
    {
      "id": "9ba434d3-dc48-4bff-bd7e-d4b314266e2d",
      "name": "Büşra"
    },
    {
      "id": "5c09ea21-4863-475b-8b13-77d739b33ae1",
      "name": "Emir"
    }
  ]
}
```

Email adresleri istemciye gönderilmez.

### 7.2. Get User by ID

#### GET /api/v1/users/:id

Belirtilen kullanıcıya ait detayları getirir.

Response: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "5c09ea21-4863-475b-8b13-77d739b33ae1",
    "name": "Emir",
    "createdAt": "2026-12-10T21:05:12.341Z",
    "updatedAt": "2026-12-10T21:05:12.341Z"
  }
}
```

Olası hatalar:

- 400 INVALID_ID
- 404 USER_NOT_FOUND

### 7.3. Create User

#### POST /api/v1/users

Yeni bir kullanıcı kaydı oluşturur. E-posta veritabanında benzersizdir ve API yanıtlarında listelenmez.

Header: `Content-Type: application/json`

Request body:

```json
{
  "name": "Deniz Yılmaz",
  "email": "deniz@example.com"
}
```

`name` 1–100 karakter, `email` geçerli ve en fazla 255 karakter olmalıdır. Başındaki ve sonundaki boşluklar temizlenir, e-posta küçük harfe dönüştürülür. Bilinmeyen alanlar reddedilir.

Başarılı yanıt `201 Created` döndürür:

```json
{
  "success": true,
  "data": {
    "id": "58b14bd9-0354-4755-a912-ec86ed4a5b88",
    "name": "Deniz Yılmaz"
  }
}
```

Olası hatalar: `400 VALIDATION_ERROR`, `409 EMAIL_EXISTS`.

## 8. Project Endpoints

### 8.1. List Projects

#### GET /api/v1/projects

Mevcut projeleri listeler.

Response: `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "id": "10000000-0000-4000-8000-000000000001",
      "name": "TaskFlow Demo",
      "description": "Task and project management platform",
      "ownerId": "5c09ea21-4863-475b-8b13-77d739b33ae1"
    }
  ]
}
```

### 8.2. Get Project by ID

#### GET /api/v1/projects/:id

Proje detaylarını ve proje sahibinin bilgilerini getirir.

Response: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "10000000-0000-4000-8000-000000000001",
    "name": "TaskFlow Demo",
    "description": "Task and project management platform",
    "ownerId": "5c09ea21-4863-475b-8b13-77d739b33ae1",
    "createdAt": "2026-12-10T21:05:12.341Z",
    "updatedAt": "2026-12-10T21:05:12.341Z",
    "owner": {
      "id": "5c09ea21-4863-475b-8b13-77d739b33ae1",
      "name": "Emir"
    }
  }
}
```

### 8.3. List Project Members

#### GET /api/v1/projects/:id/members

Projeye bağlı kullanıcıları, üyelik rollerini ve katılım tarihlerini getirir.

Response: `200 OK`

```json
{
  "success": true,
  "data": [
    {
      "role": "member",
      "joinedAt": "2026-12-10T21:05:12.341Z",
      "user": {
        "id": "58b14bd9-0354-4755-a912-ec86ed4a5b88",
        "name": "Ahmet"
      }
    },
    {
      "role": "owner",
      "joinedAt": "2026-12-10T21:05:12.341Z",
      "user": {
        "id": "5c09ea21-4863-475b-8b13-77d739b33ae1",
        "name": "Emir"
      }
    },
    {
      "role": "admin",
      "joinedAt": "2026-12-10T21:05:12.341Z",
      "user": {
        "id": "9ba434d3-dc48-4bff-bd7e-d4b314266e2d",
        "name": "Büşra"
      }
    }
  ]
}
```

Proje detayları ve üye listeleme endpoint'lerinde oluşabilecek hatalar:

- 400 INVALID_ID
- 404 PROJECT_NOT_FOUND

### 8.4. Create Project

#### POST /api/v1/projects

Proje oluşturur ve seçilen kullanıcıyı aynı transaction içinde `owner` rolüyle projeye ekler.

Request body:

```json
{
  "name": "Web sitesi yenileme",
  "description": "Yeni ürün sitesinin hazırlanması",
  "ownerId": "5c09ea21-4863-475b-8b13-77d739b33ae1"
}
```

`name` 1–150 karakter, `description` isteğe bağlı ve en fazla 5000 karakter, `ownerId` geçerli UUID olmalıdır. Açıklama boşsa `null` olarak kaydedilir. Bilinmeyen alanlar reddedilir.

Başarılı yanıt `201 Created` ve oluşturulan projenin `id`, `name`, `description` ve `ownerId` alanlarını döndürür.

Olası hatalar: `400 VALIDATION_ERROR`, `404 USER_NOT_FOUND`.

### 8.5. Add Project Member

#### POST /api/v1/projects/:id/members

Mevcut kullanıcıyı projeye `admin` veya `member` rolüyle ekler. Projenin sahibi eklenirse rol `owner` olarak korunur.

Request body:

```json
{
  "userId": "58b14bd9-0354-4755-a912-ec86ed4a5b88",
  "role": "member"
}
```

Başarılı yanıt `201 Created` ile rolü, katılım zamanını ve üye bilgisini döndürür.

Olası hatalar: `400 INVALID_ID`, `400 VALIDATION_ERROR`, `404 PROJECT_NOT_FOUND`, `404 USER_NOT_FOUND`, `409 MEMBER_EXISTS`.

Bu endpoint'ler mevcut sürümde rol tabanlı yetkilendirme uygulamaz. API'de kimlik doğrulama da bulunmamaktadır.

## 9. Error Codes

Aşağıdaki tablo temel hata kodlarını içermektedir.

| HTTP Status | Error Code        | Açıklama                     |
| ----------- | ----------------- | ---------------------------- |
| 400         | VALIDATION_ERROR  | Request şeması doğrulanamadı |
| 400         | INVALID_ID        | Geçersiz UUID değeri         |
| 400         | INVALID_JSON      | Geçersiz JSON body           |
| 404         | TASK_NOT_FOUND    | Görev bulunamadı             |
| 404         | USER_NOT_FOUND    | Kullanıcı bulunamadı         |
| 404         | PROJECT_NOT_FOUND | Proje bulunamadı             |
| 409         | EMAIL_EXISTS      | E-posta adresi kullanımda    |
| 409         | MEMBER_EXISTS     | Kullanıcı zaten proje üyesi  |
| 404         | NOT_FOUND         | Endpoint bulunamadı          |

### Geçersiz UUID

```json
{
  "success": false,
  "error": {
    "code": "INVALID_ID",
    "message": "Invalid task ID"
  }
}
```

### Boş Güncelleme İsteği

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "body: At least one field must be provided"
  }
}
```

Validation mesajları geçersiz alanlara göre dinamik olarak oluşturulmaktadır.

Beklenmeyen sunucu hatalarında dahili uygulama detayları istemciye gönderilmez.

## 10. CORS Configuration

Yerel frontend geliştirme ortamı için aşağıdaki origin değerlerine izin verilmektedir:

- <http://localhost:5173>
- <http://127.0.0.1:5173>

İzin verilen origin değerleri `CORS_ORIGINS` environment değişkeni üzerinden yapılandırılmaktadır.

Desteklenen HTTP metotları:

- GET
- HEAD
- POST
- PATCH
- DELETE
- OPTIONS

Preflight cache süresi 600 saniyedir. İzin verilen request header `Content-Type` olup credentials desteği etkin değildir.

CORS bir authentication veya authorization mekanizması değildir.

## 11. API Testing

Postman Collection manuel doğrulama ve endpoint gösterimi için korunmaktadır. Otomatik entegrasyon testleri Node.js'in yerleşik `node:test`, `node:assert/strict` ve native `fetch()` özellikleri kullanılarak çalıştırılır.

- [TaskFlow Postman Collection](postman/Taskflow-API.postman_collection.json)
- [Native API entegrasyon test raporu (TAP)](tests/integration-results.tap)

API ve PostgreSQL çalışır durumda olmalı, demo seed verileri yüklenmiş olmalıdır. Testler ayrılmış yerel geliştirme veya test veri tabanında çalıştırılmalıdır; sıralama ve üyelik testleri üç başlangıç görevi ve üç demo üyeyi bekler.

Root dizininden:

```bash
npm run typecheck:tests -w @taskflow/api
npm run test:api
```

| Test grubu          | Senaryo |
| ------------------- | ------: |
| Tasks               |      11 |
| Users               |       2 |
| Projects            |       3 |
| Validation & Errors |       6 |
| System              |       2 |
| **Toplam**          |  **24** |

### Son doğrulanan API test sonuçları (12 Aralık 2026)

| Metrik                                   |     Sonuç |
| ---------------------------------------- | --------: |
| Ana test dahil toplam                    |        25 |
| Başarılı test                            |        25 |
| Başarısız test                           |         0 |
| Atlanan / iptal edilen test              |         0 |
| Docker API çalıştırmasının toplam süresi | 627,53 ms |

Testler yerel API ve Docker API ortamlarında başarıyla doğrulanmıştır. Kullanıcı kimlikleri dinamik olarak çözülür. CRUD ve boş güncelleme testlerinde oluşturulan geçici görevlerin kaydedilmiş kimlikleri temizleme aşamasında kullanılır. Zorla sonlandırma veya ağ hatası halinde geçici kayıt kalabilir.

Bağımlılık denetimlerinde yerel monorepo için 12 Aralık 2026 tarihinde sıfır bilinen npm güvenlik açığı raporlanmıştır. [Tam audit](tests/security-audit.json) ve [production audit](tests/production-security-audit.json) raporları test sonuçlarından ayrı değerlendirilmelidir.

## 12. API Sınırlamaları

Mevcut API sürümünde aşağıdaki özellikler bulunmamaktadır:

- Kimlik doğrulama ve yetkilendirme.
- Kullanıcı güncelleme ve silme endpoint'leri.
- Proje güncelleme ve silme endpoint'leri.
- Proje üyeliğini silme veya rolünü değiştirme endpoint'leri.
- Rate limiting.
- Soft delete.

Görevler için tam CRUD desteği bulunmaktadır. Kullanıcı oluşturma ve listeleme, ayrıca proje oluşturma, listeleme ve üye ekleme desteği vardır. Kullanıcı ve proje güncelleme/silme işlemleri mevcut değildir.

API yerel geliştirme ve eğitim amaçlı tasarlanmıştır. Kimlik doğrulama ve yetkilendirme eklenmeden herkese açık production ortamına sunulması önerilmez.
