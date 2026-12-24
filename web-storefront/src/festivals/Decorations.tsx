import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useState,
  type CSSProperties,
} from 'react';
import { RotateCcw, X } from 'lucide-react';
import { calendar, type Config, type Festival } from './calendar';
import './effects.css';
const SantaFlight = lazy(() => import('./SantaFlight'));
const FestivalScene = lazy(() => import('./FestivalScene'));

const gold = ['#ffd268', '#ff9051', '#fff2ba', '#ff6577'];
const candy = ['#ff4f94', '#23e5c1', '#ffcd45', '#799bff', '#be80ff'];
const palettes: Record<string, string[]> = {
  snow: ['#fff', '#bce9ff', '#f0fbff'],
  tricolour: ['#ff923c', '#fff', '#42cc72'],
  moon: ['#ffe297', '#a8fee7', '#ffdc66'],
  petals: ['#ff9fbb', '#ffdfbc', '#ff6989'],
  feather: ['#45d8cb', '#76baee', '#a8d56b'],
  stars: ['#cba7ff', '#8fdcff', '#fff'],
  kites: candy,
  colours: candy,
  dandiya: candy,
  fireworks: candy,
};

function Motif({ kind }: { kind: string }) {
  switch (kind) {
    case 'snow':
      return (
        <g stroke="currentColor" fill="none" strokeWidth="1.7">
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <path
              key={a}
              transform={'rotate(' + a + ' 16 16)'}
              d="M16 16V1M11 6l5 5 5-5"
            />
          ))}
        </g>
      );
    case 'kites':
      return (
        <>
          <path d="M16 1 30 13 16 25 2 13Z" />
          <path d="M16 1V25M2 13Q16 5 30 13" stroke="#fff" fill="none" />
          <path d="m16 24-6 6h12z" />
        </>
      );
    case 'diya':
      return (
        <>
          <path fill="#ffac28" d="M16 0Q4 16 16 18Q26 16 16 0" />
          <path fill="#ff602b" d="M1 17Q16 23 31 17Q16 44 1 17" />
          <path
            fill="none"
            stroke="#ffe086"
            strokeWidth="2"
            d="M1 17Q16 23 31 17"
          />
        </>
      );
    case 'moon':
      return (
        <>
          <path d="M22 2A14 14 0 1 0 30 22A13 13 0 0 1 22 2" />
          <path d="m24 5 2 5 5 1-5 2-2 5-2-5-5-2 5-1z" />
        </>
      );
    case 'feather':
      return (
        <>
          <path d="M4 29Q-1 2 28 2Q33 27 4 29" fill="#28bf8c" />
          <circle cx="18" cy="13" r="8" fill="#ffca54" />
          <circle cx="18" cy="13" r="6" fill="#124a94" />
          <path d="M1 32 13 18" stroke="#ffd878" strokeWidth="2" />
        </>
      );
    case 'dandiya':
      return (
        <g>
          {[-40, 40].map((a, i) => (
            <g key={a} transform={'rotate(' + a + ' 16 16)'}>
              <rect
                x="14"
                y="0"
                width="4"
                height="32"
                rx="2"
                fill={i ? '#ff508e' : '#ffc654'}
              />
              <path
                stroke="white"
                strokeDasharray="3 4"
                strokeWidth="4"
                d="M16 2v24"
              />
            </g>
          ))}
        </g>
      );
    case 'marigold':
    case 'rakhi':
    case 'petals':
      return (
        <>
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse
              key={i}
              transform={'rotate(' + i * 45 + ' 16 16)'}
              cx="16"
              cy="8"
              rx="4"
              ry="7"
            />
          ))}
          <circle cx="16" cy="16" r="5" fill="#ffe794" />
        </>
      );
    case 'colours':
      return (
        <>
          <circle cx="14" cy="16" r="11" />
          <circle cx="27" cy="6" r="4" />
          <circle cx="25" cy="26" r="3" />
        </>
      );
    case 'tricolour':
      return (
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          d="M1 22Q8 6 16 16T31 9"
        />
      );
    default:
      return <path d="M16 0Q17 15 32 16Q17 17 16 32Q15 17 0 16Q15 15 16 0" />;
  }
}

export default function Decorations({
  id,
  intensity,
  close,
  preview = false,
  onReplay,
}: {
  id: Festival;
  intensity: Config['intensity'];
  close: () => void;
  preview?: boolean;
  onReplay?: () => void;
}) {
  const { name, effect } = calendar[id];
  const palette = palettes[effect] || gold;
  const lights = ['diya', 'snow', 'dandiya', 'rakhi'].includes(effect);
  const bursts = ['diya', 'fireworks', 'colours'].includes(effect);
  const [paused, pause] = useState(document.hidden);
  const [trip, replay] = useState(1);
  const [finished, finish] = useState(false);
  const done = useCallback(() => finish(true), []);
  useEffect(() => {
    const onChange = () => pause(document.hidden);
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);
  return (
    <div
      className={
        'fx ' + (preview ? 'fx-preview ' : '') + (paused ? 'fx-paused' : '')
      }
      data-festival={id}
      data-intensity={intensity}
      style={{ '--fx': palette[0] } as CSSProperties}
    >
      <div className="fx-sky" aria-hidden="true">
        {!finished && (
          <Suspense fallback={null}>
            {id === 'christmas' ? (
              <SantaFlight key={trip} done={done} />
            ) : (
              <FestivalScene
                key={trip}
                id={id}
                intensity={intensity}
                done={done}
              />
            )}
          </Suspense>
        )}
        {lights && (
          <div className="fx-wire">
            {Array.from({ length: 26 }, (_, i) => (
              <i
                key={i}
                style={{
                  color: (effect === 'snow'
                    ? ['#e24545', '#ffc47a', '#4acd86']
                    : palette)[i % (effect === 'snow' ? 3 : palette.length)],
                  animationDelay: -i * 0.37 + 's',
                }}
              />
            ))}
          </div>
        )}
        {bursts &&
          [0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="fx-burst"
              style={{
                left: i % 2 ? '93%' : '7%',
                top: [19, 36, 73, 83][i] + '%',
                color: palette[i % palette.length],
                animationDelay: -i * 1.35 + 's',
              }}
            />
          ))}
        {Array.from({ length: intensity === 'light' ? 20 : 38 }, (_, i) => {
          const edge = i % 2 ? 100 - ((i * 13) % 17) : (i * 11) % 17;
          const small = effect === 'snow' || i % 3 !== 0;
          return (
            <svg
              key={i}
              viewBox="0 0 32 32"
              className={'fx-flake ' + (effect === 'kites' ? 'fx-rise' : '')}
              style={{
                left:
                  (effect === 'snow' && i % 3 === 0 ? (i * 37) % 100 : edge) +
                  '%',
                width: small ? 5 + (i % 8) : 22 + (i % 13),
                color: palette[i % palette.length],
                animationDuration: 10 + (i % 9) + 's',
                animationDelay: -((i * 0.618) % 1) * (10 + (i % 9)) + 's',
              }}
            >
              <Motif kind={small && effect !== 'snow' ? 'stars' : effect} />
            </svg>
          );
        })}
      </div>
      <div className="fx-greeting">
        <svg aria-hidden="true" viewBox="0 0 32 32">
          <Motif kind={effect} />
        </svg>
        {preview ? 'Preview · ' : ''}
        {id === 'christmas'
          ? 'Merry Christmas'
          : id === 'bestu'
            ? 'સાલ મુબારક'
            : id === 'eid' || id === 'bakrid'
              ? 'Eid Mubarak'
              : name + ' · PrimeX PC'}
        <button
          className={id === 'christmas' ? 'santa-replay' : 'festival-replay'}
          type="button"
          aria-label={id === 'christmas' ? 'Replay Santa' : 'Replay ' + name}
          onClick={() => {
            finish(false);
            replay((n) => n + 1);
            onReplay?.();
          }}
        >
          <RotateCcw size={13} /> {id === 'christmas' ? 'Santa' : 'Replay'}
        </button>
        <button
          type="button"
          onClick={close}
          aria-label={preview ? 'Close preview' : 'Hide festival effects'}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
