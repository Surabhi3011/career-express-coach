import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { finder } from '../data/home';
import { stations, tall, wide, type Layout } from '../data/map';
import { offers } from '../data/offers';
import { questions } from '../data/quiz';
import { fitCamera, type Camera, type Pad, type View } from '../lib/camera';
import { formatMoney } from '../lib/money';
import { scoreQuiz, type Answers, type RouteResult } from '../lib/quiz';
import { buildRoute } from '../lib/route';
import { withBase } from '../lib/withBase';
import { Network, Station } from './NetworkMap';
import styles from './RouteFinder.module.css';

gsap.registerPlugin(useGSAP);

const DRAW_FROM = 0.35;
const DRAW_FOR = 1.8;
/** On a phone the route is shown through a window this tall, in map units. */
const WINDOW = 540;
const STILL: Camera = { x: 0, y: 0, scale: 1 };

const phonePad: Pad = { left: 95, right: 135, top: 62, bottom: 45 };
const widePad: Pad = { left: 60, right: 120, top: 40, bottom: 60 };
/** The part of the wide map below the words. */
const lowBand: View = { x: 0, y: 435, width: wide.width, height: wide.height - 435 };

function cameras(result: RouteResult, layout: Layout): { start: Camera; end: Camera } {
  const points = result.stations.map((id) => layout.places[id]);
  const here = layout.places.here;
  if (layout.id === 'tall') {
    const view = { x: 0, y: 0, width: tall.width, height: WINDOW };
    return { start: { x: 200 - here.x * 1.2, y: 14, scale: 1.2 }, end: fitCamera(points, view, phonePad, 1.15) };
  }
  // Only move in when the route is short enough to gain from it. The rest already fills the map.
  const closer = fitCamera(points, lowBand, widePad, 1.4);
  const low = points.every((p) => p.y >= lowBand.y) && closer.scale > 1.05;
  return {
    // Closer in, with "You are here" staying where it is.
    start: { x: here.x * -0.4, y: here.y * -0.4, scale: 1.4 },
    end: low ? closer : STILL,
  };
}

const move = ({ x, y, scale }: Camera) => ({ x, y, scale, transformOrigin: '0 0', svgOrigin: '0 0' });

interface RideProps {
  layout: Layout;
  result: RouteResult | null;
  whole: boolean;
}

/** The map behind the questions, and the route once there is one. */
function Ride({ layout, result, whole }: RideProps) {
  const route = result && buildRoute(result.primary, layout);
  const windowed = layout.id === 'tall' && result && !whole;
  const labelScale = result && !whole ? Math.min(1.3, Math.max(1, 1 / cameras(result, layout).end.scale)) : 1;
  return (
    <svg
      className={`map ${layout.id} ${styles.ride}`}
      data-has-route={result !== null}
      viewBox={`0 0 ${layout.width} ${windowed ? WINDOW : layout.height}`}
      aria-hidden="true"
    >
      <g data-camera={layout.id}>
        <g className={styles.network} data-dim={!whole}>
          <Network layout={layout} links={false} />
        </g>
        {!route && <Station id="here" layout={layout} />}
        {route && (
          <g data-ride={layout.id}>
            {route.passes.map((id) => <circle key={id} cx={layout.places[id].x} cy={layout.places[id].y} r="19" fill="var(--white)" />)}
            <path data-run d={route.d} pathLength={1} fill="none" stroke="var(--white)" strokeWidth="22" strokeDasharray="1 1" strokeLinejoin="round" />
            <path data-run d={route.d} pathLength={1} fill="none" stroke={route.color} strokeWidth="14" strokeDasharray="1 1" strokeLinejoin="round" />
            {route.stops.map(({ id, at }) => (
              <g key={id} data-stop={at}>
                <Station id={id} layout={layout} labelScale={labelScale} color={route.color} />
              </g>
            ))}
            <g data-train opacity="0">
              <rect x="-21" y="-9" width="42" height="18" rx="9" fill="var(--ink)" />
              <rect x="6" y="-4" width="9" height="8" rx="2" fill="var(--amber)" />
            </g>
          </g>
        )}
      </g>
    </svg>
  );
}

export default function RouteFinder() {
  const [answers, setAnswers] = useState<Partial<Answers>>({});
  const [step, setStep] = useState(0);
  const [riding, setRiding] = useState(false);
  const [whole, setWhole] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const ride = useRef<gsap.core.Timeline | null>(null);

  const question = questions[step];
  const result = question ? null : scoreQuiz(answers as Answers);
  const offer = result && offers[result.primary];
  const alternative = result?.alternative ? offers[result.alternative] : null;

  // Move focus with the visitor, and bring the start of the ride into view.
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    const top = root.current?.getBoundingClientRect().top ?? 0;
    if (top < 0 || !question) root.current?.scrollIntoView({ block: 'start' });
  }, [step, question]);

  useGSAP(
    () => {
      if (!result) return;
      const timeline = gsap.timeline({ onComplete: () => setRiding(false) });
      ride.current = timeline;

      for (const layout of [wide, tall]) {
        const { start, end } = cameras(result, layout);
        const scope = root.current?.querySelector(`[data-ride="${layout.id}"]`);
        const runs = scope?.querySelectorAll<SVGPathElement>('[data-run]');
        const train = scope?.querySelector('[data-train]');
        const track = runs?.[1];
        if (!scope || !runs || !train || !track) continue;

        const length = track.getTotalLength();
        const stops = [...scope.querySelectorAll<SVGGElement>('[data-stop]')];
        const place = { at: 0 };
        // The line, the train and the stops all follow one position, so they cannot drift apart.
        const drive = () => {
          for (const run of runs) run.style.strokeDashoffset = String(1 - place.at);
          for (const stop of stops) stop.style.opacity = place.at >= Number(stop.dataset['stop']) - 0.005 ? '1' : '0';
          const tip = track.getPointAtLength(length * place.at);
          const behind = track.getPointAtLength(Math.max(0, length * place.at - 6));
          const angle = (Math.atan2(tip.y - behind.y, tip.x - behind.x) * 180) / Math.PI;
          train.setAttribute('transform', `translate(${tip.x} ${tip.y}) rotate(${angle})`);
        };

        drive();
        const ease = 'power1.inOut';
        timeline
          .fromTo(`[data-camera="${layout.id}"]`, move(start), { ...move(end), duration: DRAW_FOR, ease }, DRAW_FROM)
          .to(place, { at: 1, duration: DRAW_FOR, ease, onUpdate: drive }, DRAW_FROM)
          .set(train, { opacity: 1 }, DRAW_FROM)
          .to(train, { opacity: 0, duration: 0.2 }, DRAW_FROM + DRAW_FOR);
      }
      timeline.fromTo('[data-offer]', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' }, DRAW_FROM + DRAW_FOR);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) timeline.progress(1);
    },
    { dependencies: [result?.primary], scope: root, revertOnUpdate: true },
  );

  const see = (next: boolean) => {
    setWhole(next);
    if (!result) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    for (const layout of [wide, tall]) {
      const to = next ? STILL : cameras(result, layout).end;
      gsap.to(`[data-camera="${layout.id}"]`, { ...move(to), duration: still ? 0 : 0.6, ease: 'power2.inOut' });
    }
  };

  const choose = (choice: string) => {
    if (!question) return;
    moved.current = true;
    setAnswers({ ...answers, [question.id]: choice });
    if (step === questions.length - 1) setRiding(true);
    setStep(step + 1);
  };

  const restart = () => {
    setAnswers({});
    setWhole(false);
    setStep(0);
  };

  return (
    <div ref={root} className={`stage ${styles.finder}`}>
      <Ride layout={tall} result={result} whole={whole} />
      <Ride layout={wide} result={result} whole={whole} />

      <div className={styles.words}>
        {question ? (
          <>
            <h2>{finder.title}</h2>
            <ol className={styles.progress} aria-label={`Question ${step + 1} of ${questions.length}`}>
              {questions.map((q, i) => <li key={q.id} data-state={i < step ? 'done' : i === step ? 'now' : 'next'} />)}
            </ol>
            <h3 ref={heading} tabIndex={-1} id="question">{question.title}</h3>
            <ul className={styles.choices} aria-labelledby="question">
              {question.choices.map((c) => (
                <li key={c.id}>
                  <button type="button" aria-pressed={answers[question.id] === c.id} onClick={() => choose(c.id)}>{c.label}</button>
                </li>
              ))}
            </ul>
            <div className={styles.foot}>
              {step > 0 && <button type="button" className={styles.link} onClick={() => { moved.current = true; setStep(step - 1); }}>{finder.back}</button>}
              <p>{finder.privacy}</p>
            </div>
          </>
        ) : (
          result && offer && (
            <>
              <div className={styles.top}>
                <h2 ref={heading} tabIndex={-1}>{finder.resultTitle}</h2>
                {riding && <button type="button" className={styles.link} onClick={() => ride.current?.progress(1)}>{finder.skip}</button>}
              </div>
              <div data-offer data-line={offer.line} className={styles.offer}>
                <div className={styles.name}>
                  {offer.line && <span className="letter">{offer.line}</span>}
                  <h3>{offer.name}</h3>
                </div>
                <p className={styles.meta}><strong>{formatMoney(offer.priceCents)}</strong> {offer.format}</p>
                <ul className={styles.reasons}>
                  {result.reasons.map((reason) => <li key={reason}>{reason}</li>)}
                </ul>
                <p className={styles.stops}>Stops: {result.stations.slice(1).map((id) => stations[id].label).join(', ')}.</p>
                <div className={styles.actions}>
                  <a className="button" href={withBase(`/#offer-${offer.id}`)}>{finder.open}</a>
                  <button type="button" className="button plain" onClick={() => see(!whole)}>{whole ? finder.route : finder.network}</button>
                </div>
                {alternative && (
                  <p>{finder.cheaper} <a href={withBase(`/#offer-${alternative.id}`)}>{alternative.name}</a>, {formatMoney(alternative.priceCents).toLowerCase()}.</p>
                )}
                <button type="button" className={styles.link} onClick={restart}>{finder.restart}</button>
              </div>
            </>
          )
        )}
      </div>

      <p className="visually-hidden" role="status">
        {result && offer && `Your route goes to ${offer.name}, ${formatMoney(offer.priceCents)}. ${result.reasons.join(' ')}`}
      </p>
    </div>
  );
}
