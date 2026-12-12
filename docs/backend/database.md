# TaskFlow — Veri Tabanı Tasarımı

## 1. Genel Bakış

TaskFlow, ilişkisel veri tabanı yönetim sistemi olarak PostgreSQL 17 kullanmaktadır. Veri tabanı işlemleri Drizzle ORM aracılığıyla gerçekleştirilmektedir.

Veri tabanı katmanı, `@taskflow/database` isimli bağımsız bir workspace paketi olarak organize edilmiştir.

Tasarımın temel hedefleri:

- Veri bütünlüğünün korunması.
- İlişkisel veri modelleme.
- Veri tekrarının azaltılması.
- Tip güvenli veri tabanı erişimi.
- Sorgu performansının desteklenmesi.
- Sürdürülebilir şema ve migration yönetimi.

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ PROJECTS : owns
    USERS ||--o{ PROJECT_MEMBERS : joins
    PROJECTS ||--o{ PROJECT_MEMBERS : contains
    PROJECTS ||--o{ TASKS : contains
    USERS ||--o{ TASKS : creates
    USERS o|--o{ TASKS : assigned_to

    USERS {
        uuid id PK
        varchar name
        varchar email UK
        timestamptz created_at
        timestamptz updated_at
    }

    PROJECTS {
        uuid id PK
        varchar name
        text description
        uuid owner_id FK
        timestamptz created_at
        timestamptz updated_at
    }

    PROJECT_MEMBERS {
        uuid project_id PK, FK
        uuid user_id PK, FK
        enum role
        timestamptz joined_at
    }

    TASKS {
        uuid id PK
        uuid project_id FK
        uuid assignee_id FK
        uuid created_by_id FK
        varchar title
        text description
        enum status
        enum priority
        timestamptz due_date
        timestamptz created_at
        timestamptz updated_at
    }
```

## 3. Veri Tabanı Tabloları

### 3.1. Users

Sistemdeki kullanıcı bilgilerini saklar.

| Kolon      | Veri Tipi    | Kısıtlamalar            |
| ---------- | ------------ | ----------------------- |
| id         | UUID         | Primary Key             |
| name       | VARCHAR(100) | NOT NULL                |
| email      | VARCHAR(255) | NOT NULL, UNIQUE        |
| created_at | TIMESTAMPTZ  | NOT NULL, DEFAULT NOW() |
| updated_at | TIMESTAMPTZ  | NOT NULL, DEFAULT NOW() |

Kullanıcılar proje sahibi, proje üyesi, görev oluşturucusu veya görev sorumlusu olabilir.

Kullanıcı oluşturma endpoint'i `name` ve benzersiz `email` alanlarını ister. Kullanıcı listeleme ve detay yanıtlarında e-posta istemciye gönderilmez.

Email adresleri mevcut kullanıcı API endpoint'lerinde istemciye gönderilmez.

### 3.2. Projects

Sistemde oluşturulan projeleri temsil eder.

| Kolon       | Veri Tipi    | Kısıtlamalar            |
| ----------- | ------------ | ----------------------- |
| id          | UUID         | Primary Key             |
| name        | VARCHAR(150) | NOT NULL                |
| description | TEXT         | NULL                    |
| owner_id    | UUID         | Foreign Key, NOT NULL   |
| created_at  | TIMESTAMPTZ  | NOT NULL, DEFAULT NOW() |
| updated_at  | TIMESTAMPTZ  | NOT NULL, DEFAULT NOW() |

Her proje bir kullanıcıya aittir. Bir proje birden fazla görev ve proje üyesi içerebilir.

Proje oluşturulurken sahibi `project_members` tablosuna `owner` rolüyle aynı transaction içinde eklenir.

### 3.3. Project Members

Kullanıcılar ile projeler arasındaki many-to-many ilişkiyi yönetir.

| Kolon      | Veri Tipi   | Kısıtlamalar             |
| ---------- | ----------- | ------------------------ |
| project_id | UUID        | Primary Key, Foreign Key |
| user_id    | UUID        | Primary Key, Foreign Key |
| role       | ENUM        | NOT NULL                 |
| joined_at  | TIMESTAMPTZ | NOT NULL, DEFAULT NOW()  |

`project_id` ve `user_id` kolonları birlikte composite primary key oluşturmaktadır.

Bu yapı sayesinde aynı kullanıcı aynı projeye birden fazla kez üye olarak eklenemez.

API, mevcut üyeyi tekrar ekleme isteğine `MEMBER_EXISTS` hatası döndürür. Proje sahibinin rolü `owner` olarak korunur. `admin` ve `member` rolleri üyelik oluşturma isteğinde seçilebilir.

### 3.4. Tasks

Projelere ait görevleri ve görevlerin yönetim bilgilerini saklar.

| Kolon         | Veri Tipi    | Kısıtlamalar              |
| ------------- | ------------ | ------------------------- |
| id            | UUID         | Primary Key               |
| project_id    | UUID         | Foreign Key, NOT NULL     |
| assignee_id   | UUID         | Foreign Key, NULL         |
| created_by_id | UUID         | Foreign Key, NOT NULL     |
| title         | VARCHAR(200) | NOT NULL                  |
| description   | TEXT         | NULL                      |
| status        | ENUM         | NOT NULL, DEFAULT pending |
| priority      | ENUM         | NOT NULL, DEFAULT medium  |
| due_date      | TIMESTAMPTZ  | NULL                      |
| created_at    | TIMESTAMPTZ  | NOT NULL, DEFAULT NOW()   |
| updated_at    | TIMESTAMPTZ  | NOT NULL, DEFAULT NOW()   |

Her görev bir projeye bağlıdır ve bir kullanıcı tarafından oluşturulur.

Görevlerin bir kullanıcıya atanması zorunlu değildir. Atanmamış görevler için `assignee_id` alanı NULL olabilir.

## 4. Enum Tanımları

PostgreSQL enum veri tipleri, belirli kolonlarda yalnızca izin verilen değerlerin kullanılmasını sağlar.

### 4.1. Project Member Role

| Değer  | Açıklama         |
| ------ | ---------------- |
| owner  | Proje sahibi     |
| admin  | Proje yöneticisi |
| member | Proje üyesi      |

Roller mevcut sürümde veri modeli seviyesinde tanımlanmıştır. Rol tabanlı yetkilendirme henüz uygulanmamıştır.

### 4.2. Task Status

| Değer       | Açıklama         |
| ----------- | ---------------- |
| pending     | Bekleyen görev   |
| in_progress | Devam eden görev |
| completed   | Tamamlanan görev |

Varsayılan değer: `pending`.

### 4.3. Task Priority

| Değer  | Açıklama       |
| ------ | -------------- |
| low    | Düşük öncelik  |
| medium | Orta öncelik   |
| high   | Yüksek öncelik |

Varsayılan değer: `medium`.

## 5. Veri Tabanı İlişkileri

| Kaynak   | Hedef               | İlişki       |
| -------- | ------------------- | ------------ |
| Users    | Projects            | One-to-Many  |
| Users    | Project Members     | One-to-Many  |
| Projects | Project Members     | One-to-Many  |
| Users    | Projects (üyelik)   | Many-to-Many |
| Projects | Tasks               | One-to-Many  |
| Users    | Tasks (oluşturulan) | One-to-Many  |
| Users    | Tasks (atanan)      | One-to-Many  |

Kullanıcılar ve projeler arasındaki many-to-many ilişki, `project_members` ara tablosu üzerinden kurulmaktadır.

Görev oluşturucusu ve görev sorumlusu aynı kullanıcı tablosuna referans vermektedir. Drizzle ORM içerisinde bu ilişkiler farklı ilişki isimleriyle tanımlanmıştır.

## 6. Foreign Key ve Silme Stratejileri

| Foreign Key                | Referans    | ON DELETE |
| -------------------------- | ----------- | --------- |
| projects.owner_id          | users.id    | RESTRICT  |
| project_members.project_id | projects.id | CASCADE   |
| project_members.user_id    | users.id    | CASCADE   |
| tasks.project_id           | projects.id | CASCADE   |
| tasks.assignee_id          | users.id    | SET NULL  |
| tasks.created_by_id        | users.id    | RESTRICT  |

### RESTRICT

Referans verilen kaydın silinmesini engeller.

Proje sahibi veya görev oluşturucusu olan kullanıcıların silinmesi, ilişkili kayıtlar bulunduğu sürece engellenmektedir.

### CASCADE

Üst kayıt silindiğinde ilişkili alt kayıtların da otomatik olarak silinmesini sağlar.

Bir proje silindiğinde ilgili görevler ve proje üyelikleri de silinir.

### SET NULL

Referans verilen kayıt silindiğinde foreign key değerini NULL olarak günceller.

Görev sorumlusu olan bir kullanıcı silindiğinde, diğer foreign key kısıtlamaları silmeye izin veriyorsa görev korunur ve görev ataması kaldırılır.

Bu stratejiler veri tabanı seviyesinde tanımlanmıştır. Mevcut REST API içerisinde kullanıcı ve proje silme endpoint'leri bulunmamaktadır.

## 7. Index Stratejisi

İlişkisel sorguların ve foreign key tabanlı filtrelerin performansını desteklemek amacıyla indexler tanımlanmıştır.

| Tablo           | Index Kolonu   |
| --------------- | -------------- |
| users           | email — unique |
| projects        | owner_id       |
| project_members | user_id        |
| tasks           | project_id     |
| tasks           | assignee_id    |
| tasks           | created_by_id  |

Primary key ve unique constraint tanımları da PostgreSQL tarafından ilgili index yapılarıyla desteklenmektedir.

`project_members` tablosundaki composite primary key, proje ve kullanıcı kombinasyonunun benzersizliğini sağlamaktadır.

Indexlerin performans etkisi veri miktarına ve sorgu yapısına bağlıdır. Mevcut sürümde kapsamlı veri tabanı performans benchmark çalışması yapılmamıştır.

## 8. Veri Bütünlüğü ve İş Kuralları

Veri bütünlüğü hem veri tabanı hem uygulama seviyesinde korunmaktadır.

### Veri tabanı seviyesinde

- Primary key kısıtlamaları.
- Foreign key kısıtlamaları.
- Unique constraint tanımları.
- NOT NULL kısıtlamaları.
- Enum veri tipleri.
- Composite primary key.

### Uygulama seviyesinde

- Görev oluşturulmadan önce ilgili projenin varlığının kontrol edilmesi.
- Görev oluşturucusunun ilgili projenin üyesi olduğunun doğrulanması.
- Görev sorumlusunun ilgili projenin üyesi olduğunun doğrulanması.
- Görev güncellenirken yeni görev sorumlusunun kontrol edilmesi.
- Zod üzerinden HTTP isteklerinin doğrulanması.

Görev oluşturma ve güncelleme işlemlerinde transaction kullanılarak ilgili kontroller ve veri değişiklikleri birlikte yönetilmektedir.

Proje üyeliği kuralları mevcut tasarımda service katmanı tarafından uygulanmaktadır.

## 9. Connection Pool Yönetimi

PostgreSQL bağlantıları `pg` paketi üzerinden oluşturulan connection pool ile yönetilmektedir.

| Parametre           |     Değer |
| ------------------- | --------: |
| Maximum connections |        10 |
| Idle timeout        | 30.000 ms |
| Connection timeout  |  5.000 ms |

Connection pool kullanımı, her HTTP isteğinde yeni bir bağımsız veri tabanı bağlantısı oluşturma ihtiyacını azaltmaktadır.

Uygulama kapanırken `pool.end()` çağrılarak bağlantı havuzu kontrollü şekilde kapatılmaktadır.

## 10. Migration Yönetimi

Veri tabanı şeması TypeScript dosyaları içerisinde tanımlanmaktadır. Drizzle Kit kullanılarak migration dosyaları oluşturulmakta ve PostgreSQL üzerinde uygulanmaktadır.

### Migration oluşturma

```bash
npm run db:generate -w @taskflow/database
```

### Migration uygulama

```bash
npm run db:migrate -w @taskflow/database
```

### Veri tabanı bağlantısını test etme

```bash
npm run db:test -w @taskflow/database
```

### Drizzle Studio

```bash
npm run db:studio -w @taskflow/database
```

Migration dosyaları `packages/database/migrations` dizininde saklanmaktadır.

Migration işlemleri mevcut sürümde API başlangıcında otomatik olarak çalıştırılmamaktadır.

Migration geçmişini kontrol etmek için:

```bash
npm exec -w @taskflow/database -- drizzle-kit check
```

Drizzle Kit'in eski transitif esbuild bağımlılığı root `package.json` içerisinde `0.25.12` sürümüne override edilmiştir. Temiz kurulum sonrasında migration kontrolü ve migration üretim komutu başarıyla doğrulanmıştır. Override ve deprecated loader paketleri sonraki Drizzle Kit güncellemelerinde yeniden değerlendirilmelidir.

## 11. Seed Data

Geliştirme ve otomatik test süreçlerinde kullanılmak üzere başlangıç verileri oluşturulmuştur.

### Kullanıcılar

| Kullanıcı | Proje Rolü |
| --------- | ---------- |
| Emir      | owner      |
| Büşra     | admin      |
| Ahmet     | member     |

### Proje

TaskFlow Demo

### Görevler

| Görev              | Sorumlu | Durum       | Öncelik |
| ------------------ | ------- | ----------- | ------- |
| Develop REST API   | Ahmet   | pending     | high    |
| Design dashboard   | Büşra   | in_progress | medium  |
| Configure database | Emir    | completed   | low     |

Seed verilerinin oluşturulması:

```bash
npm run db:seed -w @taskflow/database
```

Seed işlemi tekrar çalıştırılabilir şekilde tasarlanmıştır. Postman Collection ve native Node.js API entegrasyon testlerinin bir bölümü bu başlangıç verilerini temel alır.

Demo proje kimliği `10000000-0000-4000-8000-000000000001` olarak sabittir. Kullanıcı UUID'leri veri tabanı ilk kez seed edildiğinde üretilir ve farklı kurulumlarda değişebilir. Testler proje üyeleri endpoint'i üzerinden owner ve member kimliklerini dinamik olarak çözümler; frontend de kullanıcı kimliklerini sabit kodlamamalıdır.

Seed işlemi veri tabanını sıfırlamaz. Mevcut veriler üzerinde tekrar çalıştırılması, değiştirilmiş demo görevlerinin otomatik olarak eski haline dönmesini garanti etmez. Native testlerin sıralama ve üyelik kontrolleri üç demo görevini ve üç demo üyeyi bekler. Testler yalnızca bu koşulları sağlayan yerel geliştirme veya ayrılmış test veri tabanında çalıştırılmalıdır.

Otomatik CRUD ve boş güncelleme testleri kendi geçici görevlerini oluşturur. Kaydedilmiş görev kimlikleri test sonrasında temizlenir; işlem zorla durdurulursa veya ağ hatası oluşursa geçici kayıt kalabilir.

## 12. Docker ve Veri Kalıcılığı

PostgreSQL, Docker Compose içerisinde bağımsız bir servis olarak çalışmaktadır.

Veri tabanı dosyaları `postgres_data` isimli Docker volume içerisinde saklanmaktadır.

```mermaid
flowchart TD
    API["Express API"]
    ORM["Drizzle ORM"]
    Pool["PostgreSQL Connection Pool"]
    DB[("PostgreSQL 17")]
    Volume[("postgres_data")]

    API --> ORM
    ORM --> Pool
    Pool --> DB
    DB --- Volume
```

API container'ı PostgreSQL servisine Docker ağı üzerinden `postgres:5432` adresiyle erişmektedir.

Yerel geliştirme araçları ise `localhost:5432` adresini kullanmaktadır.

Yerel araçlar root `.env` dosyasındaki `DATABASE_URL` değişkenini kullanır. Docker Compose, `DATABASE_URL_DOCKER` değerini API container'ına `DATABASE_URL` olarak aktarır. Gerçek bağlantı şifreleri Git deposuna dahil edilmemelidir.

`docker compose down` varsayılan olarak named volume'u korur. `docker compose down -v` ise volume'u ve içindeki verileri silebilir; test çalıştırmak veya bağımlılık güncellemek için kullanılmamalıdır.

## 13. Sonuç

TaskFlow veri tabanı tasarımı dört temel tablo, ilişkisel veri modeli, foreign key kısıtlamaları, enum tanımları ve index yapılarından oluşmaktadır.

Drizzle ORM, migration yönetimi, connection pooling ve Docker volume kullanımı sayesinde modüler ve sürdürülebilir bir veri tabanı altyapısı oluşturulmuştur.
