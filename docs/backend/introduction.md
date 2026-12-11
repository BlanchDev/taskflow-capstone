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

| Teknoloji      | Kullanım Amacı                                      |
| -------------- | --------------------------------------------------- |
| Node.js        | JavaScript çalışma ortamı                           |
| TypeScript     | Statik tip kontrolü                                 |
| Express.js 5   | REST API geliştirme                                 |
| PostgreSQL 17  | İlişkisel veri tabanı                               |
| Drizzle ORM    | Veri tabanı işlemleri ve şema yönetimi              |
| Zod            | Veri doğrulama                                      |
| TSX            | TypeScript kodlarının çalıştırılması                |
| npm Workspaces | Monorepo paket yönetimi                             |
| Biome          | Kod biçimlendirme ve statik analiz                  |
| Docker         | Container tabanlı çalışma ortamı                    |
| Docker Compose | Servis organizasyonu                                |
| Postman        | API testleri                                        |
| Node.js Test Runner | Otomatik API entegrasyon testleri |
| React ve Vite | Geliştirilmekte olan frontend altyapısı |
| SCSS Modules | Tema ve bileşen stilleri |
| Git & GitHub   | Versiyon kontrolü                                   |

## 5. Yazılım Mimarisi

Proje, monorepo yapısı kullanılarak geliştirilmiştir. Backend (`@taskflow/api`), frontend (`@taskflow/web`), veri tabanı (`@taskflow/database`) ve ortak API tipleri (`@taskflow/shared`) dört bağımsız workspace olarak organize edilmiştir. Frontend ve API testleri ortak HTTP veri sözleşmelerinden yararlanır.

Backend içerisinde router, middleware, controller ve service katmanları birbirinden ayrılmıştır. Bu yaklaşım sayesinde her katman kendi sorumluluğuna odaklanmakta ve kodun sürdürülebilirliği artırılmaktadır.

## 6. Test ve Kalite Güvencesi

REST API, Postman ile manuel doğrulama ve Node.js'in yerleşik test runner altyapısıyla otomatik entegrasyon testleri kullanılarak test edilmiştir. Native testler `node:test`, `node:assert/strict` ve `fetch()` üzerine kuruludur.

| Metrik | Sonuç |
| --- | ---: |
| Test senaryosu | 24 |
| Ana test dahil toplam | 25 |
| Başarılı test | 25 |
| Başarısız test | 0 |
| Atlanan / iptal edilen test | 0 |
| Test başarı oranı | %100 |

Testler CRUD işlemlerini, veri doğrulamayı, filtrelemeyi, sayfalamayı, veri tabanı ilişkilerini, istatistik hesaplamalarını ve hata senaryolarını kapsamaktadır. Yerel ve Docker API ortamlarında 12 Aralık 2026 tarihinde başarıyla çalıştırılmıştır.

Bağımlılık iyileştirmeleri kapsamında eski esbuild sürümü düzeltilmiş ve Newman otomatik test bağımlılığı kaldırılmıştır. Yerel monorepo `npm audit` ve `npm audit --omit=dev` denetimleri aynı tarihte sıfır bilinen npm güvenlik açığı raporlamıştır. Bu sonuç tüm uygulamanın güvenli olduğunu garanti etmez. Postman Collection teslim ve manuel doğrulama için korunmaktadır.

Ayrıntılı test ve güvenlik raporları [yazılım mimarisi](architecture.md) belgesinde listelenmiştir.

## 7. Kapsam ve Sınırlamalar

Mevcut backend sürümü görev yönetimi ve ilişkili veri işlemlerine odaklanmaktadır. Kimlik doğrulama, yetkilendirme ve kullanıcı kayıt işlemleri mevcut sürümün kapsamı dışındadır. API eğitim ve yerel geliştirme amaçlıdır. React frontend için tasarım sistemi, ortak tipler ve HTTP istemcisi oluşturulmuştur; CRUD ekranları ve canlı dağıtım henüz tamamlanmamıştır.

## 8. Sonuç

TaskFlow projesi kapsamında modüler, test edilebilir ve container tabanlı çalışabilen bir REST API geliştirilmiştir.

Proje boyunca modern backend geliştirme teknikleri, ilişkisel veri tabanı tasarımı, yazılım mimarisi, versiyon kontrolü ve otomatik test süreçleri uygulamalı olarak deneyimlenmiştir.
