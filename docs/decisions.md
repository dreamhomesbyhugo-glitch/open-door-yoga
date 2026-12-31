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
- **Reduced motion:** sections only fade, photos stay still, and the 3D body goes straight to its position without swaying.

## 4. 3D library: three.js

- **Also looked at:** React Three Fiber, Spline, an AI hero video.
- **Signature moment:** a real 3D element, tied to the offer. It is an anatomical model of the human body with the spine, bones and muscles showing. Its sore spots pulse in coral. Click where it hurts and that area glows, and the body turns and moves into a stretch for it. The next click takes you to the matching class, already picked out, and one more puts it in the booking form.
- **Why:** the customer sits at a desk and aches. They point at the pain, see it, and are led to the class that helps.
- **What changed:** the first version was an abstract spine made in code. The client found it too basic, so it was replaced with a full anatomical figure.
- **Second interactive piece:** each of the four classes has a before-and-after slider. Slide right and the red ache turns into a green, moving, smiling "after". When the 3D body sends you to a class, its slider plays by itself. The slider is our own code, built on a standard range input, so it works by touch, mouse and keyboard.
- **Pros:** real 3D that can be turned by hand. Works with mouse, touch and keyboard, and pauses when off screen.
- **Cons:** the library and the model are a large download, so they load after the page and only when that area is on screen. Devices without 3D support see a still picture, and the buttons still lead to a class.

## 5. Image and video generation: Higgsfield

- **Also looked at:** ElevenLabs image generation, stock photos. No video was made, because the 3D body is the signature moment.
- **Why:** twelve images from one shared description (sandstone Glasgow studio, soft daylight, navy, coral and light wood) look like a single photo shoot.
- **Models:** Nano Banana 3 for the class pairs, teacher, kit and doorway, and Seedream 5.5 for the group photo. Higgsfield chose them automatically.
- **Before and after:** each "before" was made by editing its "after", so the person, room and framing match and the slider blends cleanly. Two "before" faces were redone because they still looked like they were smiling.
- **3D body:** three matching views of an anatomical model (back, front and side) were made as images first, then turned into a 3D model with a skeleton. The poses, the pain glow and the link to each class are our own code.
- **Pros:** matches the brand colours, and shows ordinary people of different ages and sizes.
- **Cons:** they aren't the real studio or teacher, so a real client should replace them with photos of their own.
- **Client's photos:** the four supplied files are coloured circles, not photographs, so they aren't used.

## 6. Hosting: Vercel

- **Also looked at:** Netlify, Cloudflare Pages.
- **Why:** made by the Next.js team, and it republishes the site whenever a file changes on GitHub. That is how the client updates prices.
- **Pros:** free secure address, fast in the UK, easy to undo a bad change.
- **Cons:** a real business would need the paid plan.
- **Address:** the free one, opendooryogaglasgow.vercel.app. The client could buy opendooryogaglasgow.com, which was available on 30 December 2026 for $11.90 a year. The handover guide explains how to connect it.

## 7. Forms: own booking form, with Resend for email

- **Also looked at:** Formspree, Web3Forms.
- **Why:** each lead has to reach two places, the client's inbox and the test address. Our own code sends both and tries again if one fails.
- **Pros:** the form remembers the class you picked, explains mistakes in plain English, has a hidden trap for bots, and avoids sending the same email twice.
- **Cons:** one more account to look after. Until a domain is verified, Resend only delivers to its account owner's inbox.
