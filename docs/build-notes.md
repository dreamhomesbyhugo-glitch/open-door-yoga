# Build notes

The customer is a desk worker in Glasgow with a stiff back, on their lunch break, who has never done yoga. Every choice starts there.

The page opens with the problem (desk pain), the solution (small yoga classes) and the benefit (relief, with personal help).

The signature moment is an anatomical 3D body, tied to the offer. Its sore spots pulse. Click where it hurts and that area glows while the body moves into a stretch. The next click takes you to the matching class. There, a before-and-after slider turns the red ache into green relief. Both work by mouse, touch and keyboard, with a still picture where 3D isn't available.

I built the site with Claude Code, using Next.js, plain CSS and GSAP. The photos and the 3D body were made in Higgsfield, and the photos share one style.

Prices come from the client's prices.csv. Every row is always shown, and an automatic test compares the site's list with the file. The client edits the file and the site updates itself.

The brand font file is damaged and its licence note excludes websites, so headings use a close bold condensed match. The four photos are coloured circles, so I replaced them. The three reviews were identical, so I wrote distinct ones.

Each price links to the form, with the free first class and that plan already ticked, but no price. Each booking goes to the client's inbox and the test address, with a retry if either fails.

I checked it on desktop and phone sizes, with a keyboard, and with reduced motion switched on. The hardest part was the 3D. My first version, an abstract spine, was too basic, so I replaced it with a full figure people can recognise their own aches in.
