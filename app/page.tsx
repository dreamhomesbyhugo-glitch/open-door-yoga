import Image from "next/image";
import { BodyExplorer } from "@/components/BodyExplorer";
import { ClassCards } from "@/components/ClassCards";
import { BookingForm } from "@/components/BookingForm";
import { SelectLink } from "@/components/SelectLink";
import { DAYS, SESSIONS, classById } from "@/content/classes";
import { formatPrice, getPrices } from "@/lib/prices";
import { structuredData } from "@/lib/structured-data";

const REVIEWS = [
  { quote: "I sit at a screen for nine hours. This is the only thing in my calendar my back thanks me for.", who: "Chloe D.", what: "Desk Back Rescue, Mondays" },
  { quote: "I was sure I'd be the stiffest person in the room. I was. Nobody cared, and I went back the next week.", who: "Rachel M.", what: "First Steps, Saturdays" },
  { quote: "Out of the office at ten past twelve, back at my desk by quarter past one, and I can turn my head again.", who: "Nadia C.", what: "Neck & Shoulder Reset, Tuesdays" },
];

const QUESTIONS = [
  { q: "I can't touch my toes. Is that a problem?", a: "No. Most people who walk in can't. Every move has an easier version, and Isla shows you that one first." },
  { q: "Will I have to get changed?", a: "Only if you want to. Plenty of people come in work trousers and a T-shirt. There's a changing room and a shower if you'd like them." },
  { q: "Will I be back at my desk on time?", a: "Lunch classes start at 12:15 and finish at 13:00 sharp." },
  { q: "I have a bad back. Should I come?", a: "Everyday stiffness is what these classes are for. If you have an injury or you're being treated for something, check with your GP or physio first, then tell us on the form." },
];

export default function Home() {
  const prices = getPrices();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData()).replace(/</g, "\\u003c") }} />

      <div className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1>Undo your desk pain with yoga.</h1>
            <p className="hero-sub">Sitting long hours locks up your neck, back or hips. Our classes loosen them.</p>
            <p className="lead">
              Slow, beginner-friendly yoga in Glasgow city centre. Maximum 8 people per class, so Isla knows where you&apos;re stiff
              and helps you personally, and you go back to work feeling relief.
            </p>
            <div className="actions">
              <a href="#timetable" className="btn btn-ghost">Check Our Weekly Schedule</a>
            </div>
            <ul className="facts">
              <li>Maximum <strong>8</strong> people per class</li>
              <li><strong>45</strong> minutes at lunch</li>
              <li><strong>0</strong> experience needed</li>
            </ul>
          </div>
          <SelectLink freeOnly className="book-bar">
            <span>Book My First FREE Class</span>
            <svg viewBox="0 0 48 24" aria-hidden="true"><path d="M2 12h42M34 2l10 10-10 10" fill="none" stroke="currentColor" strokeWidth="4" /></svg>
          </SelectLink>
          <BodyExplorer />
        </div>
      </div>

      <section id="classes" className="section wrap">
        <div className="section-head" data-reveal>
          <h2>Four classes. All of them start easy.</h2>
          <p>Slide each picture from before to after, then pick the class for where it hurts.</p>
        </div>
        <ClassCards />
      </section>

      <section id="timetable" className="section timetable-band">
        <div className="wrap">
          <div className="section-head" data-reveal>
            <h2>This week, and every week</h2>
            <p>Choose a time and we&apos;ll put it straight into the booking form.</p>
          </div>
          <div className="timetable" data-reveal-group>
            {DAYS.map((day) => (
              <div key={day} className="day">
                <h3>{day}</h3>
                <ul>
                  {SESSIONS.filter((s) => s.day === day).map((s) => {
                    const c = classById(s.classId);
                    return (
                      <li key={s.id}>
                        <SelectLink sessionId={s.id} className="slot" label={`Book ${c?.name}, ${day} ${s.time}, ${s.minutes} minutes`}>
                          <span className="slot-time">{s.time}</span>
                          <span className="slot-name">{c?.name}</span>
                          <span className="slot-length">{s.minutes} min</span>
                        </SelectLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="free" className="offer">
        <div className="wrap offer-grid">
          <p className="offer-zero" aria-hidden="true" data-reveal>£0</p>
          <div data-reveal>
            <h2>Your first class is free. That&apos;s the whole offer.</h2>
            <ol className="steps">
              <li><strong>Pick a class.</strong> Any one on the timetable.</li>
              <li><strong>Turn up as you are.</strong> We lend you a mat and show you where to stand.</li>
              <li><strong>Decide afterwards.</strong> If it isn&apos;t for you, you owe us nothing.</li>
            </ol>
            <SelectLink freeOnly className="btn btn-navy">Book my first FREE class</SelectLink>
          </div>
        </div>
      </section>

      <section id="prices" className="section wrap">
        <div className="section-head" data-reveal>
          <h2>After that, choose the best plan that fits your needs</h2>
          <p>No joining fee and no contract. Whichever you choose, your first class is free.</p>
        </div>
        <ul className="prices" data-reveal-group>
          {prices.map((p) => (
            <li key={p.item} data-price-item={p.item} className={p.popular ? "popular" : undefined}>
              <div>
                {p.popular && <p className="popular-tag">Most popular</p>}
                <h3>{p.name}</h3>
                {p.detail && <p className="price-detail">{p.detail}</p>}
                <SelectLink plan={p.item} className={p.popular ? "btn btn-accent btn-small" : "text-link"} label={`Try your first class FREE, then consider ${p.name}`}>
                  Try your first class FREE
                </SelectLink>
              </div>
              <p className="price">{formatPrice(p.pence)}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="bring" className="section bring">
        <div className="wrap bring-grid">
          <div className="bring-photo" data-reveal>
            <Image src="/images/bring.jpg" alt="A rolled navy mat, water bottle, socks, jumper and small towel laid out on a wooden floor" width={1800} height={1200} sizes="(min-width: 960px) 50vw, 100vw" />
          </div>
          <div data-reveal>
            <h2>What to bring</h2>
            <ul className="bring-list">
              <li><strong>Clothes you can bend in.</strong> A T-shirt and loose trousers will do.</li>
              <li><strong>Water.</strong> There&apos;s a tap if you forget your bottle.</li>
              <li><strong>Warm socks and a jumper.</strong> For the lying-down part at the end.</li>
            </ul>
            <p className="bring-note">Leave the mat at home. Mats, blocks, blankets and cushions are all here for you to use.</p>
          </div>
        </div>
        <div className="wrap questions" data-reveal>
          <h2>First-day nerves</h2>
          <div>
            {QUESTIONS.map(({ q, a }) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="teacher" className="teacher">
        <div className="wrap teacher-grid">
          <div className="teacher-photo" data-reveal>
            <Image src="/images/teacher.jpg" alt="Isla Rennie, smiling, sitting on a wooden bench in the studio" width={1440} height={1800} sizes="(min-width: 960px) 40vw, 100vw" />
          </div>
          <div data-reveal>
            <h2>Isla had a desk job too</h2>
            <p>
              Isla Rennie spent eleven years in an insurance office on St Vincent Street. By thirty-four she couldn&apos;t tie
              her shoes without sitting down. A colleague dragged her to a yoga class, she hid at the back, and it helped.
            </p>
            <p>
              She trained as a teacher, then opened this studio in 2017 for people who feel the way she did that day. Maximum
              8 people per class means she can see everyone, and she&apos;ll never ask you to do something she hasn&apos;t shown you first.
            </p>
            <ul className="credentials">
              <li>500-hour qualified teacher</li>
              <li>Extra training in back care</li>
              <li>First aid trained and fully insured</li>
            </ul>
          </div>
        </div>
      </section>

      <div className="studio">
        <Image src="/images/studio.jpg" alt="Six people in everyday clothes sitting in a circle on navy mats, chatting before class" width={1600} height={1067} sizes="100vw" data-drift />
      </div>

      <section className="section wrap reviews" aria-label="What people say" data-reveal-group>
        {REVIEWS.map((r) => (
          <figure key={r.who}>
            <blockquote>{r.quote}</blockquote>
            <figcaption><strong>{r.who}</strong> {r.what}</figcaption>
          </figure>
        ))}
      </section>

      <section id="book" className="book">
        <div className="book-photo" aria-hidden="true">
          <Image src="/images/door.jpg" alt="" fill sizes="100vw" data-drift />
        </div>
        <div className="wrap book-grid">
          <div className="book-copy">
            <h2>The door&apos;s open.</h2>
            <p>Tell us which class you fancy. Isla reads every booking herself and replies within one working day.</p>
          </div>
          <BookingForm plans={prices.map(({ item, name, detail }) => ({ item, name, detail }))} />
        </div>
      </section>
    </>
  );
}
