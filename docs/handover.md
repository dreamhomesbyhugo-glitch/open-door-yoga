# Looking after your website

For Open Door Yoga. You don't need to be technical for any of this.

## Changing a price

1. Open `content/prices.csv` on GitHub and click the pencil.
2. Change the number. Keep the first line as it is, and don't type a £ sign.
3. Click **Commit changes**. The website updates itself in about two minutes.

To add a price, add a line such as `Gift voucher,20.00`. It appears under that name. To remove one, delete its line.

If a line has a mistake in it, the update stops and your current site stays as it was.

Your file calls the prices "Item 1" to "Item 6". The names people see are in `lib/prices.ts`:

| In the file | On the website |
| --- | --- |
| Item 1 | Four-class pass |
| Item 2 | Single class |
| Item 3 | Back-care workshop |
| Item 4 | One-to-one hour |
| Item 5 | Monthly unlimited |
| Item 6 | Desk-mate pass |

The "Most popular" tag follows `popular: true` in the same file. Move those words to another line to highlight a different price.

## Changing anything else

| To change | Open |
| --- | --- |
| Class names, days and times | `content/classes.ts` |
| Which class each sore spot leads to | `content/classes.ts`, under `ZONES` |
| Address, phone, email, opening hours, areas | `content/site.ts` (this also updates what Google reads) |
| Headlines, your story, reviews, questions | `app/page.tsx` |
| Privacy page | `app/privacy/page.tsx` |
| Photos | `public/images` (upload a new one with the same name) |
| Before and after pictures | `public/images`, in pairs such as `back-before.jpg` and `back-after.jpg`. Keep the person in the same spot in both |

## Where bookings go

Each booking is emailed to your inbox, with the free first class they chose and any plan they ticked under "May consider this plan". Press **Reply** to answer the person directly. A copy also goes to the test address used for the course.

If bookings stop arriving, check your spam folder first. Then look in Vercel under **Logs** for "Lead delivery", which says what went wrong.

## Settings kept in Vercel

These are under **Settings**, then **Environment Variables**. Never put them in a file on GitHub.

| Name | What it is |
| --- | --- |
| `RESEND_API_KEY` | Lets the site send email |
| `LEAD_INBOX_EMAIL` | The inbox bookings go to |
| `LEAD_FROM_EMAIL` | Optional. The sender, once you have your own domain |
| `LEAD_CAPTURE_URL` | Optional. Replaces the test address |
| `NEXT_PUBLIC_SITE_URL` | The website's address |

Resend's free test sender only delivers to the email address that owns the Resend account. To use another inbox, verify your own domain in Resend, then set `LEAD_FROM_EMAIL`.

## Your web address

The site is at **https://opendooryogaglasgow.vercel.app**. The `.vercel.app` ending comes with the free hosting.

If you'd like your own address, **opendooryogaglasgow.com** was available on 30 December 2026 for $11.90 a year through Vercel. To use it:

1. Buy it at vercel.com/domains, signed in to the account that hosts the site.
2. In Vercel, open the project, then **Settings**, then **Domains**, and add it.
3. Set `NEXT_PUBLIC_SITE_URL` to `https://opendooryogaglasgow.com` and redeploy, so Google reads the new address.

The current address keeps working.

## Undoing a mistake

In Vercel, open **Deployments**, find the last good one, and choose **Instant Rollback**.

## Accounts you need

GitHub (the files), Vercel (hosting), Resend (email) and Higgsfield (only for making new images).
