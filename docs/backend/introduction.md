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
| Newman         | Otomatik API testlerinin terminalden çalıştırılması |
| Git & GitHub   | Versiyon kontrolü                                   |

## 5. Yazılım Mimarisi

Proje, monorepo yapısı kullanılarak geliştirilmiştir. Backend uygulaması ve veri tabanı katmanı bağımsız workspace paketleri olarak organize edilmiştir.

Backend içerisinde router, middleware, controller ve service katmanları birbirinden ayrılmıştır. Bu yaklaşım sayesinde her katman kendi sorumluluğuna odaklanmakta ve kodun sürdürülebilirliği artırılmaktadır.

## 6. Test ve Kalite Güvencesi

REST API, Postman ve Newman kullanılarak test edilmiştir.

| Metrik                 | Sonuç |
| ---------------------- | ----: |
| HTTP test isteği       |    24 |
| Otomatik test kontrolü |    56 |
| Başarılı test          |    56 |
| Başarısız test         |     0 |
| Test başarı oranı      |  %100 |

Testler; CRUD işlemlerini, veri doğrulamayı, filtrelemeyi, sayfalamayı, veri tabanı ilişkilerini, istatistik hesaplamalarını ve hata senaryolarını kapsamaktadır.

## 7. Kapsam ve Sınırlamalar

Mevcut backend sürümü görev yönetimi ve ilişkili veri işlemlerine odaklanmaktadır. Kimlik doğrulama, yetkilendirme ve kullanıcı kayıt işlemleri mevcut sürümün kapsamı dışındadır.

## 8. Sonuç

TaskFlow projesi kapsamında modüler, test edilebilir ve container tabanlı çalışabilen bir REST API geliştirilmiştir.

Proje boyunca modern backend geliştirme teknikleri, ilişkisel veri tabanı tasarımı, yazılım mimarisi, versiyon kontrolü ve otomatik test süreçleri uygulamalı olarak deneyimlenmiştir.
