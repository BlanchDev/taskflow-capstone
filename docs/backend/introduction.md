# TaskFlow — Proje Tanıtımı

## 1. Proje Hakkında

TaskFlow, proje ve görev yönetimi süreçlerini kolaylaştırmak amacıyla geliştirilen bir yazılım uygulamasıdır. Kullanıcıların projelere ait görevleri oluşturmasına, ekip üyelerine atamasına, önceliklerini belirlemesine ve tamamlanma durumlarını takip etmesine olanak sağlar.

Projenin backend bileşeni, REST API mimarisi üzerine inşa edilmiştir.

## 2. Projenin Amacı

Projenin temel amacı, görev yönetimi ihtiyaçlarını karşılayan, sürdürülebilir, modüler ve test edilebilir bir backend sistemi geliştirmektir.

Geliştirme sürecinde kod kalitesi, veri bütünlüğü, hata yönetimi, katmanlı mimari ve otomatik test süreçleri ön planda tutulmuştur.

## 3. Sistem Özellikleri

- Görev oluşturma, listeleme, görüntüleme, güncelleme ve silme.
- Kullanıcıların ve projelerin görüntülenmesi.
- Proje üyeliği ve rol yönetimine yönelik veri modeli.
- Ekip üyelerine görev atama.
- Görev durumu ve önceliği belirleme.
- Filtreleme, arama, sıralama ve sayfalama.
- Görev istatistikleri ve tamamlanma oranı hesaplama.
- Merkezi veri doğrulama ve hata yönetimi.
- HTTP isteklerinin loglanması.
- Sistem ve veri tabanı sağlık kontrolü.
- Kontrollü uygulama kapatma mekanizması.

## 4. Kullanılan Teknolojiler

| Teknoloji           | Kullanım Amacı                          |
| ------------------- | --------------------------------------- |
| Node.js             | JavaScript çalışma ortamı               |
| TypeScript          | Statik tip kontrolü                     |
| Express.js 5        | REST API geliştirme                     |
| PostgreSQL 17       | İlişkisel veri tabanı                   |
| Drizzle ORM         | Veri tabanı işlemleri ve şema yönetimi  |
| Zod                 | Veri doğrulama                          |
| TSX                 | TypeScript kodlarının çalıştırılması    |
| npm Workspaces      | Monorepo paket yönetimi                 |
| Biome               | Kod biçimlendirme ve statik analiz      |
| Docker              | Container tabanlı çalışma ortamı        |
| Docker Compose      | Servis organizasyonu                    |
| Postman             | API testleri                            |
| Node.js Test Runner | Otomatik API entegrasyon testleri       |
| React ve Vite       | Görev, proje, ekip ve ayarlar arayüzü   |
| SCSS Modules        | Tema ve bileşen stilleri                |
| Git & GitHub        | Versiyon kontrolü                       |

## 5. Yazılım Mimarisi

Proje, monorepo yapısı kullanılarak geliştirilmiştir. Backend (`@taskflow/api`), frontend (`@taskflow/web`), veri tabanı (`@taskflow/database`) ve ortak API tipleri (`@taskflow/shared`) dört bağımsız workspace olarak organize edilmiştir. Frontend ve API testleri ortak HTTP veri sözleşmelerinden yararlanır.

Backend içerisinde router, middleware, controller ve service katmanları birbirinden ayrılmıştır. Frontend, sayfaları ve tekrar kullanılabilir bileşenleri feature bazlı API, sorgu ve mutasyon katmanlarıyla birleştirir. Bu yaklaşım katmanların kendi sorumluluğuna odaklanmasını sağlar.

## 6. Test ve Kalite Güvencesi

REST API, Postman ile manuel doğrulama ve Node.js'in yerleşik test runner altyapısıyla otomatik entegrasyon testleri kullanılarak test edilmiştir. Native testler `node:test`, `node:assert/strict` ve `fetch()` üzerine kuruludur.

| Metrik                      | Sonuç |
| --------------------------- | ----: |
| Test senaryosu              |    24 |
| Ana test dahil toplam       |    25 |
| Başarılı test               |    25 |
| Başarısız test              |     0 |
| Atlanan / iptal edilen test |     0 |
| Test başarı oranı           |  %100 |

Otomatik entegrasyon testleri görev CRUD işlemlerini, mevcut kullanıcı ve proje okuma endpoint'lerini, veri doğrulamayı, filtrelemeyi, sayfalamayı, veri tabanı ilişkilerini, istatistik hesaplamalarını ve hata senaryolarını kapsamaktadır. Yeni kullanıcı/proje oluşturma ve proje üyesi ekleme endpoint'leri bu test paketine henüz eklenmemiştir. Testler yerel ve Docker API ortamlarında 12 Aralık 2026 tarihinde başarıyla çalıştırılmıştır.

Bağımlılık iyileştirmeleri kapsamında eski esbuild sürümü düzeltilmiş ve Newman otomatik test bağımlılığı kaldırılmıştır. Yerel monorepo `npm audit` ve `npm audit --omit=dev` denetimleri aynı tarihte sıfır bilinen npm güvenlik açığı raporlamıştır. Bu sonuç tüm uygulamanın güvenli olduğunu garanti etmez. Postman Collection teslim ve manuel doğrulama için korunmaktadır.

Ayrıntılı test ve güvenlik raporları [yazılım mimarisi](architecture.md) belgesinde listelenmiştir.

## 7. Kapsam ve Sınırlamalar

Mevcut sürüm görev CRUD işlemlerinin yanında kullanıcı ve proje oluşturmayı, proje üyelerini listelemeyi ve projeye rolüyle üye eklemeyi destekler. Kullanıcı/proje silme ve güncelleme, kimlik doğrulama ve yetkilendirme yoktur. Frontend görev CRUD akışlarını, proje ve ekip görünümlerini, proje ve kullanıcı oluşturmayı, tema seçimini içerir. Canlı dağıtım henüz yapılmamıştır. API eğitim ve yerel geliştirme amaçlıdır.

## 8. Sonuç

TaskFlow projesi kapsamında modüler bir REST API, PostgreSQL veri katmanı ve API ile paylaşılan tipleri kullanan React arayüzü geliştirilmiştir.

Proje boyunca modern backend geliştirme teknikleri, ilişkisel veri tabanı tasarımı, yazılım mimarisi, versiyon kontrolü ve otomatik test süreçleri uygulamalı olarak deneyimlenmiştir.
