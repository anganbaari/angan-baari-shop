This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deployment

**Production** is the OVH VPS at <https://shop.anganbaari.com>. The app is built with `NEXT_PUBLIC_API_BASE_URL=https://anganbaari.com/api/v1` and run by systemd (`anganbaari-shop.service`).

**Vercel is a fallback only and is to be retired.** Do not treat it as production.

### Deploy steps on the VPS

```bash
git pull
npm ci
NEXT_PUBLIC_API_BASE_URL=https://anganbaari.com/api/v1 npm run build
sudo systemctl restart anganbaari-shop
```

`NEXT_PUBLIC_API_BASE_URL` is inlined at build time, so it must be set for `npm run build`; changing it later requires a rebuild.
