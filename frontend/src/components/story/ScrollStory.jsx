import React, { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import hero from '@/assets/figma/hero-cinematic.webp';
import seeds from '@/assets/figma/seed-cinematic.webp';
import ghani from '@/assets/figma/ghani-cinematic.webp';
import press from '@/assets/figma/press-cinematic.webp';
import bottle from '@/assets/figma/bottle-cinematic.webp';

const chapters = [
  { label: 'Introduction', eyebrow: 'Cold-pressed · Wood-pressed · Adur, Karnataka', title: 'Pressed slow.', accent: 'Poured golden.', description: 'Traditional groundnut, coconut, sesame and mustard oils, extracted in a wooden ghani in Adur.', image: hero, position: '70% center' },
  { label: 'The seed', eyebrow: '01 / The seed', title: 'From the earth.', accent: 'Handpicked.', description: 'Groundnuts, sesame, mustard and sun-dried copra begin each batch. Cleaned, dried and carefully selected.', image: seeds, position: '75% center', facts: 'Handpicked · Sun-dried · Unrefined' },
  { label: 'The ghani', eyebrow: '02 / The ghani', title: 'Time is the', accent: 'ingredient.', description: 'A traditional wooden ghani crushes seeds slowly, keeping extraction temperatures below 45°C.', image: ghani, position: '25% center', reverse: true, facts: 'Low temperature · Wooden ghani' },
  { label: 'The press', eyebrow: '03 / The slow press', title: 'A golden', accent: 'trickle.', description: 'Freshly pressed oil rests for 48 hours so fine sediment settles naturally.', image: press, position: "78% center", facts: '48 hours · Naturally settled' },
  { label: 'The bottle', eyebrow: '04 / The bottle', title: 'Straight from', accent: 'our mill.', description: 'Filtered and bottled in small batches at our Adur unit. Discover the oils made for your everyday cooking.', image: bottle, position: "22% center", reverse: true, facts: 'Small batch · 1 litre' },
];

function Scene({ chapter, index, progress, active, staticMode, onExploreShop, onNext }) {
  const center = index / (chapters.length - 1);
  const opacity = useTransform(progress, [center - .17, center - .08, center + .17, center + .19], [0, 1, 1, 0]);
  const scale = useTransform(progress, [center - .18, center + .18], [1.04, 1.2]);
  const cameraX = useTransform(progress, [center - .18, center + .18], ['-2%', '2%']);
  const tilt = useTransform(progress, [center - .18, center + .18], [-3, 3]);
  const copyOpacity = useTransform(progress, [center - .13, center - .09, center + .09, center + .13], [0, 1, 1, 0]);
  const copyY = useTransform(progress, [center - .18, center, center + .18], [28, 0, -28]);
  const Title = index === 0 ? 'h1' : 'h2';
  return (
    <motion.article
      className={'psk-film-scene' + (chapter.reverse ? ' psk-film-reverse' : '') + (active ? ' psk-film-active' : '')}
      style={staticMode ? undefined : { opacity }}
      aria-hidden={!staticMode && !active}
      inert={!staticMode && !active}
    >
      <motion.div className="psk-film-art" aria-hidden="true" style={staticMode ? undefined : { scale, x: cameraX, rotateY: tilt }}>
        <img src={chapter.image} alt="" style={{ objectPosition: chapter.position }} fetchPriority={index === 0 ? 'high' : 'auto'} />
      </motion.div>
      <div className="psk-film-shade" aria-hidden="true" />
      <motion.div className="psk-film-copy" style={staticMode ? undefined : { y: copyY, opacity: copyOpacity }}>
        <p className="psk-film-eyebrow">{chapter.eyebrow}</p>
        <Title className="font-story-display">{chapter.title}<br /><em>{chapter.accent}</em></Title>
        <p className="psk-film-description">{chapter.description}</p>
        {chapter.facts && <p className="psk-film-facts">{chapter.facts}</p>}
        {(index === 0 || index === chapters.length - 1) && <div className="psk-film-actions">
          <button type="button" onClick={onExploreShop}>Explore the oils</button>
          {index === 0 && <button type="button" onClick={onNext}>Watch the process ↓</button>}
        </div>}
      </motion.div>
    </motion.article>
  );
}

export function ScrollStory({ onExploreShop }) {
  const stage = useRef(null);
  const reduced = useReducedMotion();
  const [optIn, setOptIn] = useState(false);
  const staticMode = reduced && !optIn;
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start start', 'end end'] });
  const progress = useSpring(scrollYProgress, { stiffness: 125, damping: 30, mass: .25 });
  const [active, setActive] = useState(0);
  useMotionValueEvent(progress, 'change', value => {
    setActive(Math.max(0, Math.min(chapters.length - 1, Math.round(value * (chapters.length - 1)))));
  });
  const goTo = index => {
    if (staticMode) {
      stage.current?.querySelectorAll('article')[index]?.scrollIntoView();
      return;
    }
    const element = stage.current;
    if (element) window.scrollTo({ top: window.scrollY + element.getBoundingClientRect().top + (element.offsetHeight - window.innerHeight) * index / (chapters.length - 1), behavior: reduced ? 'instant' : 'smooth' });
  };
  return (
    <section ref={stage} className={'psk-film' + (staticMode ? ' psk-film-static' : '')} aria-label="The Parvati Shankar oil-making story">
      <div id="the-process" className="psk-film-anchor" />
      <div className="psk-film-screen">
        {chapters.map((chapter, index) => <Scene key={chapter.label} chapter={chapter} index={index} active={active === index} progress={progress} staticMode={staticMode} onExploreShop={onExploreShop} onNext={() => goTo(1)} />)}
        <nav className="psk-film-nav" aria-label="Oil-making chapters">
          {chapters.map((chapter, index) => <button key={chapter.label} type="button" aria-label={chapter.label} aria-current={active === index ? 'step' : undefined} onClick={() => goTo(index)}><span>{String(index + 1).padStart(2, '0')}</span><span>{chapter.label}</span></button>)}
          <button type="button" onClick={onExploreShop}>Shop ↗</button>
          <motion.div className="psk-film-progress" style={{ scaleX: progress }} aria-hidden="true" />
        </nav>
        {reduced && <button className="psk-film-motion" type="button" onClick={() => { setOptIn(!optIn); stage.current?.scrollIntoView(); }}>{staticMode ? 'Enable cinematic story' : 'Use still scenes'}</button>}
      </div>
    </section>
  );
}
