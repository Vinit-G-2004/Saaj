# Saaj Resort website

This is a static, single-scroll 3D website built with Three.js and GSAP. There is no build step.

## Before you deploy: add your contact details
Open `js/main.js`. The first block is `CONFIG`:

```js
whatsapp: '919876543210',          // digits only, with 91
whatsappDisplay: '+91 98765 43210',
phone: '919876543210',
phoneDisplay: '+91 98765 43210',
email: 'your@email.com'
```

Room prices, the 360° tour links and the thali menu are in the same file (`ROOMS`, `TOUR_RESORT`, `TOUR_VILLA`, `DISHES`).

## Deploy on Vercel
1. Go to vercel.com → **Add New → Project**.
2. Either push this folder to GitHub and import the repo, or drag and drop the folder with the Vercel CLI: `npx vercel --prod`.
3. Framework preset: **Other**. Leave the build command and output directory empty.
4. Add your domain under Project → Settings → Domains.

## Preview locally
`npx serve .` then open the URL it prints.

## Structure
- `index.html`: page content
- `css/style.css`: design
- `js/scene.js`: 3D beach scene (the sky moves from morning to night as you scroll)
- `js/main.js`: details, rooms, forms and animations
- `img/`: optimised resort photos (WebP)
