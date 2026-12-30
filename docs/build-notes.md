# Build notes

The customer is a desk worker in Glasgow with a stiff back, on their lunch break, who has never done yoga. Every choice starts there.

The signature moment is a 3D spine, slumped over an imaginary desk. Drag it and it unwinds until it stands tall. Say where you're stiff, that part lights up, and the site suggests a class with times. One tap puts it in the booking form. I built it in code with three.js, so there's no model to download. It works by mouse, touch and keyboard, and shows a still picture where 3D isn't available.

I built the site with Claude Code, using Next.js, plain CSS and GSAP. The eight images were made in Higgsfield from one shared style, so they look like a single shoot.

Prices come from the client's prices.csv. Every row is always shown, and an automatic test compares the site's list with the file. The client edits the file and the site updates itself.

Three things in the client's files needed a decision. The brand font file is damaged and its licence note excludes websites, so headings use a close bold condensed match. The four photos are coloured circles, so I replaced them. The three reviews were identical, so I wrote distinct ones.

Each booking goes to the client's inbox and the test address, with a retry if either fails.

I checked it on desktop and phone sizes, with a keyboard, and with reduced motion switched on. The hardest part was making the spine feel friendly, not medical. Rounder bones, coral discs and a pebble for a head got it there.
