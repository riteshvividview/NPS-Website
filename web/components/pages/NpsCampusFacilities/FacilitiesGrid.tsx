"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import FacilityArtwork from "./FacilityArtwork";
import type { NpsCampusFacilitiesContent } from "@/content/pages/npsCampusFacilities";
import styles from "./FacilitiesGrid.module.css";
const subtitles:Record<string,string>={Lunch:'Nourish the day.',Classrooms:'Make room for ideas.',Sports:'Find your next move.',Excursions:'Let the world teach.',Library:'A thousand new worlds.',Labs:'Ask. Test. Discover.',Carpentry:'Make something real.'};
const choices=[['Make something','Carpentry'],['Solve a mystery','Labs'],['Get lost in a story','Library'],['Get moving','Sports']];
export default function FacilitiesGrid({content}:{content:NpsCampusFacilitiesContent['facilities']}){
 const root=useRef<HTMLElement>(null);const [choice,setChoice]=useState<string|null>(null);
 // Cursor-follow photo (fine pointers only): eases towards the mouse, tilts with horizontal speed.
 const follower=useRef<HTMLDivElement>(null);const [hovered,setHovered]=useState<number|null>(null);
 const pos=useRef({x:0,y:0,tx:0,ty:0,raf:0});
 useEffect(()=>{const el=follower.current;if(!el)return;const p=pos.current;const tick=()=>{const dx=p.tx-p.x;p.x+=dx*.16;p.y+=(p.ty-p.y)*.16;el.style.transform=`translate(${p.x}px,${p.y}px) translate(28px,-55%) rotate(${Math.max(-12,Math.min(12,dx*.08))}deg)`;p.raf=requestAnimationFrame(tick)};p.raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(p.raf)},[]);
 const fine=()=>typeof window!=='undefined'&&window.matchMedia('(hover:hover) and (pointer:fine)').matches;
 const enter=(i:number)=>(e:React.PointerEvent)=>{if(!fine())return;const p=pos.current;if(hovered===null){p.x=p.tx=e.clientX;p.y=p.ty=e.clientY}setHovered(i)};
 const move=(e:React.PointerEvent)=>{pos.current.tx=e.clientX;pos.current.ty=e.clientY};
 useEffect(()=>{gsap.registerPlugin(ScrollTrigger);const mm=gsap.matchMedia();mm.add('(min-width:900px) and (prefers-reduced-motion:no-preference)',()=>{const cards=gsap.utils.toArray<HTMLElement>('[data-campus-chapter]',root.current!);cards.forEach((card,i)=>{const next=cards[i+1];if(next)gsap.to(card.querySelector('[data-chapter-inner]'),{scale:.94,opacity:.35,ease:'none',scrollTrigger:{trigger:next,start:'top bottom',end:'top 110px',scrub:true}});gsap.fromTo(card.querySelector('svg'),{rotate:-12,y:35},{rotate:8,y:-25,ease:'none',scrollTrigger:{trigger:card,start:'top bottom',end:'bottom top',scrub:1}});});},root);return()=>mm.revert();},[]);
 return <section ref={root} className={styles.section} id="page-collection">
  <div className={styles.intro}><p>{content.eyebrow} / 07 SPACES</p><h2>Learning doesn&apos;t<br/>stay in <em>one room.</em></h2><span>Scroll through a day of possibilities.</span></div>
  <div className={styles.chapters}>{content.items.map((item,i)=><article onPointerEnter={enter(i)} onPointerMove={move} onPointerLeave={()=>setHovered(null)} className={styles.chapter} data-campus-chapter data-tone={item.tone} id={'facility-'+item.title.toLowerCase()} key={item.title}><div className={styles.chapterInner} data-chapter-inner><div className={styles.copy}><span className={styles.number}>{String(i+1).padStart(2,'0')} / 07</span><p className={styles.label}>{item.title}</p><h3>{subtitles[item.title]}</h3><p className={styles.description}>{item.description}</p><a href={i<6?'#facility-'+content.items[i+1].title.toLowerCase():'#campus-discovery'}>{i<6?'Next: '+content.items[i+1].title:'Find your corner'} <span>&rarr;</span></a></div><div className={styles.scene}><div className={styles.circle}/><div className={styles.art}><FacilityArtwork title={item.title}/></div>{item.photo&&<figure className={styles.snap}><span><Image src={item.photo.src} alt={item.photo.alt} width={item.photo.width} height={item.photo.height} sizes="(max-width:899px) 40vw, 20vw"/></span><figcaption>{item.photo.caption}</figcaption></figure>}<span className={styles.sceneLabel}>NIRAJ / {item.title.toUpperCase()}</span></div></div></article>)}</div>
  <div ref={follower} className={`${styles.follower} ${hovered!==null?styles.followerOn:''}`} aria-hidden>{content.items.map((item,i)=>item.photo&&<figure key={item.title} className={i===hovered?styles.followActive:undefined}><span><Image src={item.photo.src} alt="" width={item.photo.width} height={item.photo.height} sizes="300px"/></span><figcaption>{item.photo.caption}</figcaption></figure>)}</div>
  <div className={styles.discovery} id="campus-discovery"><p>A LITTLE CURIOSITY TEST</p><h2>Where will yours<br/>take you?</h2><span>Pick what sounds like your kind of afternoon.</span><div className={styles.choices}>{choices.map(([label,title])=><button aria-pressed={choice===title} key={title} onClick={()=>setChoice(title)}>{label} <span>&rarr;</span></button>)}</div><div className={styles.answer} aria-live="polite">{choice?<><span>Your corner of campus</span><a href={'#facility-'+choice.toLowerCase()}>{choice} &rarr;</a><p>{subtitles[choice]}</p></>:<p>Every interest has somewhere to grow.</p>}</div></div>
 </section>;
}
