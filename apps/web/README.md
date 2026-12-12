# TaskFlow Web

TaskFlow'un React, TypeScript ve Vite ile geliştirilmiş frontend uygulamasıdır. Görev, proje ve çalışma alanı üyelerini yönetmek için API ile iletişim kurar.

## Geliştirme

Önce monorepo kök dizininde bağımlılıkları yükleyin ve frontend ortam dosyasını oluşturun:

```sh
npm ci
cp apps/web/.env.example apps/web/.env.local
npm run dev -w @taskflow/web
```

Vite geliştirme sunucusu varsayılan olarak `http://localhost:5173` adresinde açılır. API adresi `apps/web/.env.local` içindeki `VITE_API_URL` ayarından okunur. Gerekli API ve PostgreSQL yapılandırması için ana [proje README'sine](../../README.md) bakın.

Üretim build'ini oluşturmak ve TypeScript tiplerini kontrol etmek için:

```sh
npm run build -w @taskflow/web
npm run typecheck -w @taskflow/web
```

## Uygulama Yapısı

- `src/app`: Uygulama sağlayıcıları ve TanStack Query istemcisi.
- `src/components`: Ortak arayüz bileşenleri ve formlar.
- `src/features`: API istemcileri, sorgular, cache anahtarları ve mutasyonlar.
- `src/hooks`: Paylaşılan React hook'ları.
- `src/layouts`: Uygulama çatısı ve gezinme düzeni.
- `src/pages`: Dashboard, görevler, projeler, ekip ve ayarlar sayfaları.
- `src/styles`: SCSS tema tokenları ve genel stiller.
- `src/types`: Frontend'e özgü tipler.

Frontend görev oluşturma, listeleme, düzenleme ve silme akışlarını; proje ve kullanıcı oluşturmayı; proje üyelerini rolleriyle görüntüleme ve projeye üye eklemeyi destekler. API'nin sunmadığı kullanıcı/proje düzenleme veya silme akışları arayüzde bulunmaz.

## Docker ile Sunucuya Alma

Web için multi-stage Docker build'i production dosyalarını Nginx container'ına kopyalar. Nginx, istemci tarafı sayfa yönlendirmeleri için SPA fallback uygular ve `/api/` isteklerini Compose ağındaki API servisine proxy eder. Root dizindeki `docker compose up -d --build --wait` komutu PostgreSQL, API ve web servislerini başlatır. Web servisi host üzerinde `127.0.0.1:8080` portunu kullanır; sunucunun HTTPS reverse proxy'sini bu adrese yönlendirin.
