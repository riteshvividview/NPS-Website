import Breadcrumb from '../shared/Breadcrumb';
import SceneMotion from '../shared/SceneMotion';
import type {EditorialHeroProps} from '../shared/EditorialHero';
import BentoMotion from './BentoMotion';
import HangingMedals from './HangingMedals';
import styles from './Hero.module.css';

// Each tile: big figure (count-up when numeric), line, detail, icon, tone, grid area.
const tiles:{fig:string;count?:number;suffix?:string;line:string;detail:string;icon:string;tone:string;area:string;depth:number}[]=[
  {fig:'Gold',line:'World Kickboxing Championship',detail:'Junior category · Cairo, for India',icon:'fa-solid fa-hand-fist',tone:'green',area:'gold',depth:-.06},
  {fig:'13',count:13,suffix:'th',line:'in the world',detail:'ILSO Olympiad · 1.2 lakh students, 70 countries',icon:'fa-solid fa-flask',tone:'sun',area:'rank',depth:.05},
  {fig:'1st',count:1,suffix:'st',line:'in India',detail:'Writers’ challenge with Ruskin Bond',icon:'fa-solid fa-feather',tone:'clay',area:'first',depth:-.03},
  {fig:'Distinction',line:'Trinity College London',detail:'Electronic keyboard',icon:'fa-solid fa-music',tone:'cream',area:'dist',depth:.04},
  {fig:'5',count:5,line:'stories in print',detail:'Published in “Out of the Cocoon”',icon:'fa-solid fa-book-open',tone:'mint',area:'books',depth:-.05},
  {fig:'Laser 4.7',line:'Under-18 sailing',detail:'Yachting Association of India · Hussain Sagar',icon:'fa-solid fa-sailboat',tone:'sky',area:'sail',depth:.03},
];

export default function Hero({breadcrumb,headline,tagline}:Omit<EditorialHeroProps,'kind'>){return <><section className={styles.hero} data-stage>
  <BentoMotion/>
  {/* SceneMotion animates [data-medal]; this hero has no medal, so give it an inert target. */}
  <span data-medal hidden/>
  <Breadcrumb items={breadcrumb} className={styles.breadcrumb}/>
  <div className={styles.bento}>
    <div className={`${styles.tile} ${styles.head}`}>
      <span className={styles.kicker}>YOUNG ACHIEVERS · MANY TALENTS. ONE NIRAJ.</span>
      <h1 className={styles.title} aria-label={headline}>There is more than one way to <em>shine.</em></h1>
      <p className={styles.tagline}>{tagline}</p>
      <a className={styles.link} href="#page-collection">Find your inspiration <span>&darr;</span></a>
    </div>
    {tiles.map((t,i)=><article key={t.area} className={`${styles.tile} ${styles[t.tone]}`} style={{gridArea:t.area,['--i' as string]:i,['--depth' as string]:t.depth}} data-bento-tile>
      <span className={styles.icon} aria-hidden="true"><i className={t.icon}/></span>
      <strong className={styles.fig}>{t.count!==undefined?<><span data-count={t.count}>{t.count}</span>{t.suffix&&<sup>{t.suffix}</sup>}</>:t.fig}</strong>
      <span className={styles.line}>{t.line}</span>
      <small className={styles.detail}>{t.detail}</small>
    </article>)}
  </div>
  <HangingMedals/>
</section><SceneMotion scene="achievers"/></>}
