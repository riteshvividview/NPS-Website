import Image from "next/image";
import { FlightScene, EducatorScene } from "./LearningScenes";
import PhotoBoard, { type BoardPhoto } from "../shared/PhotoBoard";
import ParallaxRunner from "../shared/ParallaxRunner";
import IscHeroArt from "./IscHeroArt";
import isc from "./IscHero.module.css";
import ProgramMotion from "./ProgramMotion";
import ProgramArt from "./ProgramArt";
import { Ending, List, applicationUrl } from "./ProgramPages";
import CareerEnquiry from "./CareerEnquiry";
import IscExplorer from "./IscExplorer";
import TransportExplorer from "./TransportExplorer";
import { NextProgram } from "./LearningTools";
import s from "./Programs.module.css";
import HeroScene from "../shared/HeroScene";
import career from "./CareerHero.module.css";

function Portrait({ src, name, role, w, h }: { src: string; name: string; role: string; w: number; h: number }) {
  return (
    <figure className={s.portrait}>
      {/* Frame takes the photo's own ratio, so the whole photo fills it. */}
      <span style={{ aspectRatio: `${w} / ${h}` }} data-tilt>
        <Image src={src} alt={name} width={w} height={h} sizes="220px" />
      </span>
      <figcaption>
        <strong>{name}</strong>
        <small>{role}</small>
      </figcaption>
    </figure>
  );
}

/** Drifting shapes behind each column's portraits: a soft blob, a dotted
 *  ring, a sparkle and a little paper plane, each on its own parallax speed. */
function PortraitDecor({ variant }: { variant: 0 | 1 | 2 }) {
  return (
    <div className={`${s.decor} ${s[`decor${variant}`]}`} aria-hidden>
      <span className={s.decorBlob} data-parallax="-0.08" />
      <svg className={s.decorRing} data-parallax="0.12" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="44" />
      </svg>
      <svg className={s.decorSpark} data-parallax="-0.2" viewBox="0 0 40 40">
        <path d="M20 2v36M2 20h36M8 8l24 24M32 8 8 32" />
      </svg>
      <svg className={s.decorPlane} data-parallax="0.22" viewBox="0 0 60 40">
        <path d="M2 20 58 2 40 38 30 24zM30 24 58 2" />
        <path className={s.decorTrail} d="M2 20C-14 26-20 36-34 34" />
      </svg>
    </div>
  );
}

const iscPhotos: BoardPhoto[] = [
  { src: "/page-images/isc/school-affiliations-and-accreditations-img1.webp", alt: "Senior students discussing work around a library table", caption: "Study circles in the library", tag: "LIBRARY", width: 1200, height: 800 },
  { src: "/page-images/isc/school-affiliations-and-accreditations-img2.webp", alt: "A smiling senior student holding a notebook", caption: "Ready for the next question", tag: "CONFIDENCE", width: 1200, height: 800 },
  { src: "/page-images/isc/school-affiliations-and-accreditations-img3.webp", alt: "Three senior students reading together outdoors", caption: "Notes, shared under the trees", tag: "TOGETHER", width: 1200, height: 800 },
  { src: "/page-images/isc/school-affiliations-and-accreditations-img4.webp", alt: "Senior students standing in a line on the school court", caption: "The senior batch", tag: "CLASS OF NIRAJ", width: 1200, height: 800 },
  { src: "/page-images/isc/school-affiliations-and-accreditations-img5.webp", alt: "Two senior students smiling with their books", caption: "Books in hand, futures in view", tag: "AMBITION", width: 1200, height: 800 },
];

// Icon paths are drawn on a 40×40 grid, stroked only.
const iscFaculty: [string, string, number, string][] = [
  ["CH. Santhosh", "Organic Chemistry", 15, "M15 6h10M17 6v10L8 32a3 3 0 0 0 3 4h18a3 3 0 0 0 3-4l-9-16V6M12 26h16"],
  ["Surabhi Gouthami", "Biology", 14, "M20 36V18M20 18c0-8 6-12 13-12 0 8-5 12-13 12zM20 24c0-6-5-9-11-9 0 6 4 9 11 9z"],
  ["Vishwanath Ashok Bastawade", "Mathematics", 10, "M6 10h12M12 4v12M23 10h11M7 28l9 9M16 28l-9 9M23 30h11M28.5 25v.1M28.5 35v.1"],
  ["Harika Sanikomu", "Home Science", 7, "M6 20 20 8l14 12M10 17v17h20V17M17 34v-9h6v9"],
  ["Srinath Radhakrishnan", "Mass Media Communication", 4, "M8 16h16l8-6v20l-8-6H8zM12 24l3 10"],
];

export function IscPage() {
  return (
    <main className={`${s.page} ${s.dark}`}>
      <ProgramMotion kind="isc" />
      <section className={`${s.hero} ${isc.hero}`} data-program-stage>
        <div className={isc.backdrop} aria-hidden>
          <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
            <circle cx="1060" cy="460" r="420" />
            <circle cx="1060" cy="460" r="560" strokeDasharray="2 10" />
            <circle cx="1060" cy="460" r="720" />
          </svg>
          {[8, 22, 37, 51, 64, 78, 90].map((left, i) => (
            <i
              key={left}
              className={isc.dust}
              style={{ left: `${left}%`, bottom: `${(i * 13) % 30}%`, animationDelay: `${i * -2}s` }}
            />
          ))}
        </div>
        <div className={`${s.heroCopy} ${isc.copy}`} data-hero-copy>
          <span className={s.eyebrow}>ISC / CLASSES XI & XII</span>
          <h1>
            Your world.
            <br />
            <em>Wider open.</em>
          </h1>
          <p>
            Two formative years. A deeper understanding of your subjects. More
            clarity about the possibilities ahead.
          </p>
          <div className={s.heroFoot}>
            <a className={s.button} href="#pathways">
              Explore your pathways &darr;
            </a>
            <small>THE NEXT CHAPTER AT NIRAJ</small>
          </div>
          <div className={isc.chips}>
            {["CISCE · SINCE 1986", "6 SUBJECT STREAMS", "6 OPTIONALS", "ENGLISH MEDIUM"].map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
        </div>
        <IscHeroArt />
      </section>
      <section className={`${s.section} ${s.intro}`}>
        <div>
          <span className={s.eyebrow}>A FOUNDATION FOR WHAT COMES NEXT</span>
          <h2 data-enter>
            Go deeper.
            <br />
            Look further.
          </h2>
        </div>
        <div>
          <p>
            Established in 1986, Niraj Public School offers ICSE and ISC
            education affiliated to CISCE. The senior school combines a
            comprehensive curriculum, practical learning and individual
            attention with a warm, familiar environment.
          </p>
          <p>
            English-medium learning, a broad choice of subjects and a balance of
            theory and application prepare students to pursue further study with
            confidence.
          </p>
        </div>
      </section>
      <section id="pathways" className={`${s.section} ${s.lightSection}`}>
        <span className={s.eyebrow}>THE SUBJECT ATLAS</span>
        <h2>
          Start with curiosity.
          <br />
          Find a direction.
        </h2>
        <IscExplorer />
      </section>
      <section className={`${s.section} ${s.lightSection}`}>
        <span className={s.eyebrow}>ROOM TO SPECIALISE</span>
        <h2 data-enter>Add another perspective.</h2>
        <p>
          Optional subjects open further areas of study and exploration. Discuss
          the available combinations with the senior school team.
        </p>
        <div className={s.activityGrid}>
          {[
            ["Computer Science", "Software, IT and data"],
            ["Home Science", "Nutrition and community science"],
            [
              "Mass Media & Communication",
              "Journalism, advertising and public relations",
            ],
            ["Psychology", "Counselling, human resources and research"],
            ["Business Studies", "Management and entrepreneurship"],
            ["Political Science", "Public affairs, policy and governance"],
          ].map((x) => (
            <div key={x[0]} data-enter>
              <strong>{x[0]}</strong>
              <p>{x[1]}</p>
            </div>
          ))}
        </div>
      </section>
      <section className={s.section}>
        <span className={s.eyebrow}>WHY ISC AT NIRAJ?</span>
        <h2 data-enter>
          Ambition needs
          <br />
          the right environment.
        </h2>
        <List
          items={[
            "Comprehensive curriculum and deep subject knowledge",
            "Strong English-language communication",
            "Balanced theoretical and practical learning",
            "Hands-on projects and analytical thinking",
            "Preparation for competitive examinations",
            "Flexible subject choices and global perspective",
            "Academic learning alongside holistic development",
            "Recognised pathways to higher education",
          ]}
        />
      </section>
      <PhotoBoard
        tone="dark"
        variant="mosaic"
        accent="#e5bd66"
        eyebrow="SENIOR SCHOOL, IN FOCUS"
        title={
          <>
            Two years that
            <br />
            feel like their own.
          </>
        }
        photos={iscPhotos}
      />
      <section className={`${s.section} ${s.lightSection}`}>
        <span className={s.eyebrow}>PEOPLE WHO KNOW YOUR POTENTIAL</span>
        <h2>Guidance, close at hand.</h2>
        <ParallaxRunner />
        <div className={`${s.subjectColumns} ${s.guidanceColumns}`}>
          <div data-enter>
            <div className={s.portraits}>
              <PortraitDecor variant={0} />
              <svg className={s.founderSeal} viewBox="0 0 120 120" aria-hidden>
                <defs>
                  <path id="seal-ring" d="M60 60m-42 0a42 42 0 1 1 84 0a42 42 0 1 1-84 0" />
                </defs>
                <circle cx="60" cy="60" r="54" />
                <circle cx="60" cy="60" r="33" />
                <text>
                  <textPath href="#seal-ring">
                    NIRAJ PUBLIC SCHOOL · SINCE 1986 ·
                  </textPath>
                </text>
                <text x="60" y="66" textAnchor="middle" className={s.sealYear}>
                  1986
                </text>
              </svg>
            </div>
            <h3>A founding commitment</h3>
            <p>
              Founder Principal Dr. Mrs. B. Jyothi Reddy’s dedication to
              education continues to shape the school’s ethos.
            </p>
          </div>
          <div data-enter>
            <div className={s.portraits}>
              <PortraitDecor variant={1} />
              <Portrait src="/page-images/isc/jivitesh-reddy-isc-management.webp" name="B. Jivitesh Reddy" role="Director" w={336} h={433} />
              <Portrait src="/page-images/isc/sangeetha-isc-management.webp" name="Ms. Sangeetha Raghuram" role="General Secretary" w={169} h={173} />
            </div>
            <h3>Experienced leadership</h3>
            <p>
              Director B. Jivitesh Reddy and General Secretary Sangeetha
              Raghuram guide the Niraj Educational Society’s vision.
            </p>
          </div>
          <div data-enter>
            <div className={s.portraits}>
              <PortraitDecor variant={2} />
              <Portrait src="/page-images/isc/dr-mrs-lakshmi-krishnan-isc-management.webp" name="Dr. Mrs. Lakshmi Krishnan" role="Vice Principal" w={400} h={399} />
            </div>
            <h3>Senior school expertise</h3>
            <p>
              Dr. Mrs. Lakshmi Krishnan, Vice Principal — Senior School, holds
              M.Sc., M.Phil., Ph.D. and B.Ed. qualifications and brings 29 years
              of teaching experience.
            </p>
          </div>
        </div>
        <div className={s.galleryNote} />
        <span className={s.eyebrow}>THE SENIOR SCHOOL FACULTY</span>
        <ul className={s.facultyGrid}>
          {iscFaculty.map(([name, subject, years, icon]) => (
            <li key={name} data-enter>
              <svg viewBox="0 0 40 40" aria-hidden>
                <path d={icon} />
              </svg>
              <b>
                {years}
                <small>YRS</small>
              </b>
              <strong>{name}</strong>
              <span>{subject}</span>
            </li>
          ))}
        </ul>
        <div className={s.galleryNote} />
        <div className={s.intro}>
          <h2>
            Space to focus.
            <br />
            Support to flourish.
          </h2>
          <div>
            <p>
              Experienced faculty, friendly one-to-one interactions and
              soundproof classrooms with modern infrastructure support focused
              learning. A wide range of subjects helps students choose a
              direction that reflects their interests.
            </p>
            <p>
              Student satisfaction and continuity are central to the
              senior-school experience: familiar support, new challenges and
              room to become more independent.
            </p>
          </div>
        </div>
      </section>
      <FlightScene />
      <Ending
        next="/nps-programs/high-school"
        label="Explore the ICSE foundation"
      />
    </main>
  );
}

const roles = [
  {
    name: "Pre-Primary",
    requirement: "Qualified, experienced educators. PPTC is mandatory.",
    subjects: ["Mother Teacher"],
  },
  {
    name: "Primary · I–V",
    requirement: "B.Ed. is mandatory.",
    subjects: ["English", "Hindi", "Maths", "Social", "Science", "Computers"],
  },
  {
    name: "High School · VI–X",
    requirement: "B.Ed. and ICSE teaching experience are mandatory.",
    subjects: [
      "English",
      "Hindi",
      "Maths",
      "History & Civics",
      "Geography",
      "Home Science",
      "Physics",
      "Biology",
    ],
  },
  {
    name: "Extra-curricular",
    requirement:
      "Bring your expertise in movement, creativity and practical learning.",
    subjects: [
      "Yoga",
      "Art & Craft",
      "Physical Education (PET)",
      "SUPW",
      "Dance",
    ],
  },
];
export function CareersPage() {
  return (
    <main className={s.page}>
      <ProgramMotion kind="careers" />
      <section
        className={`${s.hero} ${s.careerHero} ${career.hero}`}
        data-program-stage
        data-light
      >
        <HeroScene kind="careers" />
        <div className={s.heroCopy} data-hero-copy>
          <span className={s.eyebrow}>CAREERS / TEACH AT NIRAJ</span>
          <h1>
            Bring your purpose.
            <br />
            <em>Make a difference.</em>
          </h1>
          <p>
            For educators who see a classroom full of possibilities. Explore
            teaching opportunities at Niraj Public School, Hyderabad.
          </p>
          <div className={s.heroFoot}>
            <a className={s.button} href="#opportunities">
              Find your place &darr;
            </a>
          </div>
        </div>
        <ProgramArt kind="career" />
      </section>
      <section className={`${s.section} ${s.intro}`}>
        <div>
          <span className={s.eyebrow}>THE WORK THAT MATTERS</span>
          <h2 data-enter>
            Help a child
            <br />
            see what is possible.
          </h2>
        </div>
        <div>
          <p>
            We welcome qualified, experienced teachers who bring subject
            knowledge, care and enthusiasm to their work. From a child’s first
            classroom to the ICSE years, every educator has a part in shaping
            confidence and curiosity.
          </p>
          <p>
            Browse the teaching areas below, then introduce yourself to our
            team. Please include your qualifications, relevant experience and
            resume.
          </p>
        </div>
      </section>
      <section
        id="opportunities"
        className={s.section}
        style={{ background: "#ebe3d2" }}
      >
        <span className={s.eyebrow}>TEACHING OPPORTUNITIES</span>
        <h2>
          Where do you
          <br />
          make your mark?
        </h2>
        {roles.map((r) => (
          <article className={s.roleCard} key={r.name} data-enter>
            <div>
              <h3>{r.name}</h3>
              <p>{r.requirement}</p>
            </div>
            <ul>
              {r.subjects.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>
      <EducatorScene />
      <section id="enquiry" className={s.section}>
        <span className={s.eyebrow}>YOUR NEXT STEP</span>
        <h2 data-enter>
          A conversation
          <br />
          could be the beginning.
        </h2>
        <CareerEnquiry />
      </section>
      <section
        className={`${s.section} ${s.intro}`}
        style={{ background: "#e3e9df" }}
      >
        <div>
          <span className={s.eyebrow}>CONNECT WITH THE SCHOOL</span>
          <h2>
            We are here
            <br />
            in Ameerpet.
          </h2>
          <div className={s.contact}>
            <a href="tel:+914023413543">+91 40 2341 3543</a>
            <a
              href="https://wa.me/919347407101"
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp your resume ↗
            </a>
            <a href="mailto:hrm@nirajpublicschool.com">
              hrm@nirajpublicschool.com
            </a>
            <a href="mailto:career@nirajpublicschool.com">
              career@nirajpublicschool.com
            </a>
          </div>
        </div>
        <div>
          <p>
            Saadat Manzil, 6-3-864, Ameerpet,
            <br />
            Hyderabad 500016, Telangana, India.
          </p>
          <p className={s.caption}>MONDAY TO SATURDAY / 8:00 AM–4:00 PM</p>
          <iframe
            className={s.map}
            title="Niraj Public School location in Ameerpet, Hyderabad"
            src="https://maps.google.com/maps?q=Niraj%20Public%20School%206-3-864%20Ameerpet%20Hyderabad&t=&z=15&ie=UTF8&iwloc=&output=embed"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
          <a
            className={s.button}
            href="https://www.google.com/maps/search/?api=1&query=Niraj+Public+School+Ameerpet+Hyderabad"
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in Google Maps ↗
          </a>
        </div>
      </section>
      <aside className={s.cta}>
        <h2>
          Get to know the people
          <br />
          behind the purpose.
        </h2>
        <NextProgram
          href="/the-people/school-leadership"
          label="School Leadership"
        />
      </aside>
    </main>
  );
}

export function RoutesPage() {
  return (
    <main className={s.page}>
      <ProgramMotion kind="routes" />
      <section
        className={`${s.hero} ${s.routeHero}`}
        data-program-stage
        data-light
      >
        <div className={s.heroCopy} data-hero-copy>
          <span className={s.eyebrow}>SCHOOL TRANSPORT / HYDERABAD</span>
          <h1>
            Closer to home.
            <br />
            <em>On the way to possibility.</em>
          </h1>
          <p>
            Find your neighbourhood, explore the school bus routes and speak
            with our team about your child’s journey.
          </p>
          <div className={s.heroFoot}>
            <a className={`${s.button} ${s.solid}`} href="#route-guide">
              Find your route &darr;
            </a>
            <small>THE NIRAJ SCHOOL RUN</small>
          </div>
        </div>
        <ProgramArt kind="bus" />
      </section>
      <section id="route-guide" className={s.section}>
        <span className={s.eyebrow}>THE ROUTE FINDER</span>
        <h2 data-enter>
          Every journey
          <br />
          starts with a stop.
        </h2>
        <TransportExplorer />
      </section>
      <section className={`${s.section} ${s.band}`}>
        <span className={s.eyebrow}>LET’S PLAN THE SCHOOL RUN</span>
        <h2>
          Found your area?
          <br />
          Let’s talk details.
        </h2>
        <p>
          Contact the school to confirm current route availability, pickup
          points and timings. The stop guide helps you explore coverage; the
          transport team can help with the details of your child’s journey.
        </p>
        <div className={s.heroFoot}>
          <a className={s.button} href="tel:+914023413543">
            Call +91 40 2341 3543 ↗
          </a>
        </div>
      </section>
      <aside className={s.cta}>
        <h2>
          A new school day
          <br />
          starts here.
        </h2>
        <a className={`${s.button} ${s.solid}`} href={applicationUrl}>
          Explore admissions ↗
        </a>
      </aside>
    </main>
  );
}
