# The 7 decisions

## 1. Framework: Next.js 16 with TypeScript

- **Also looked at:** Astro, and plain HTML with Vite.
- **Why:** the page is built ahead of time, so it loads fast and Google can read all of it. The booking form needs a small piece of server code to keep the email key private, and Next.js includes that.
- **Pros:** page, form and privacy page in one project. Prices are read from the CSV when the site is built.
- **Cons:** sends more JavaScript than Astro would for a single page.

## 2. Styling: plain CSS with brand variables

- **Also looked at:** Tailwind CSS, CSS Modules.
- **Why:** one page with one strong look. All colours and fonts are set once at the top of `app/globals.css`.
- **Pros:** no extra tools, small, easy to change the brand colours.
- **Cons:** one long file, so it relies on clear section comments.
- **Heading font:** the client asked for Harbour Display. The supplied file is damaged and no browser can open it, and its licence note covers print but not websites. Headings use Sofia Sans Extra Condensed, a bold condensed match. Swapping it later is a change in `app/layout.tsx`.
- **Colour:** button text uses a deeper navy (#06263A) on coral, because the brand navy on coral falls just short of the 4.5:1 contrast guideline for small text.

## 3. Animation library: GSAP with ScrollTrigger

- **Also looked at:** Motion (Framer Motion), CSS only.
- **Why:** sections and their contents arrive one after another as you scroll, and two photos drift gently.
- **Pros:** smooth, and has a built-in way to give calmer motion to people who ask for it.
- **Cons:** an extra download, so it loads after the page is already readable.
- **Reduced motion:** sections only fade, photos stay still, and the spine moves straight to its position without swaying or breathing.

## 4. 3D library: three.js

- **Also looked at:** React Three Fiber, Spline, an AI hero video.
- **Signature moment:** a 3D spine that unwinds from a desk slump to standing tall. Visitors drag it or use the slider, then choose where they're stiff. That part lights up, a matching class appears, and "Try it free" puts it in the booking form.
- **Why:** the customer is a desk worker with a stiff back. This shows them their problem and leads straight to a booking.
- **Pros:** real 3D made in code, so there is no model file to download. Works with mouse, touch and keyboard. Pauses when off screen.
- **Cons:** three.js is a large library, so it loads separately after the page. Devices without 3D support see a still picture, and the controls still work.

## 5. Image and video generation: Higgsfield

- **Also looked at:** ElevenLabs image generation, stock photos. No video was made, because the 3D spine is the signature moment.
- **Why:** eight images from one shared description (sandstone Glasgow studio, soft daylight, navy, coral and light wood) look like a single photo shoot.
- **Models:** Seedream 5.5 for the class photos, Nano Banana 3 for the teacher, kit and doorway. Higgsfield chose them automatically.
- **Pros:** matches the brand colours, and shows ordinary people of different ages and sizes.
- **Cons:** they aren't the real studio or teacher, so a real client should replace them with photos of their own.
- **Client's photos:** the four supplied files are coloured circles, not photographs, so they aren't used.

## 6. Hosting: Vercel

- **Also looked at:** Netlify, Cloudflare Pages.
- **Why:** made by the Next.js team, and it republishes the site whenever a file changes on GitHub. That is how the client updates prices.
- **Pros:** free secure address, fast in the UK, easy to undo a bad change.
- **Cons:** a real business would need the paid plan.

## 7. Forms: own booking form, with Resend for email

- **Also looked at:** Formspree, Web3Forms.
- **Why:** each lead has to reach two places, the client's inbox and the test address. Our own code sends both and tries again if one fails.
- **Pros:** the form remembers the class you picked, explains mistakes in plain English, has a hidden trap for bots, and avoids sending the same email twice.
- **Cons:** one more account to look after. Until a domain is verified, Resend only delivers to its account owner's inbox.
