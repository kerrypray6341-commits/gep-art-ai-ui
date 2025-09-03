# gep-art-ai-ui (чёрно‑розовый UI)

Фронтенд (Next.js 14 + Tailwind) для подключения к вашему Space `/inpaint` на Hugging Face.

## Быстрый старт

1) Скопируйте `.env.local.example` в `.env.local` и пропишите URL:
```
INPAINT_API_URL=https://kerrypray-gepaer-ai-api.hf.space/inpaint
```

2) Установка и запуск локально:
```
npm install
npm run dev
```

3) Деплой на Vercel:
- Импортируйте репозиторий в Vercel.
- В Settings → Environment Variables добавьте `INPAINT_API_URL` с тем же значением.
- Нажмите Redeploy.

## Структура

- `app/page.tsx` — холст и панель настроек (чёрно‑розовая тема).
- `app/api/inpaint/route.ts` — прокси‑роут к Space.
- В инпуты можно загрузить исходное изображение и маску, задать `prompt`, `steps`, `guidance`, `strength`.
- В Output отрисуется картинка из `image_base64`.