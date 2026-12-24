import { useEffect, useRef } from 'react';
import type { Festival, Config } from './calendar';

type Occasion = Exclude<Festival, 'christmas'>;
type Paint = string | CanvasGradient;
const gold = '#ffd564',
  cream = '#fff3ce',
  ruby = '#e52d50',
  mint = '#25d7b2',
  navy = '#19234c',
  orange = '#ff8626';
const colours = [ruby, gold, mint, '#b880ff', '#ff71b2', '#54bcff', orange];
const flag = ['#ff952b', '#fff', '#19b96a'];
const { sin, cos, PI } = Math,
  tau = 2 * PI;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const loop = (count: number, draw: (i: number) => void) => {
  for (let i = 0; i < count; i++) draw(i);
};

// Scene coordinates are centred on an 800 × 440 transparent stage.
function studio(c: CanvasRenderingContext2D, light: boolean) {
  const paths = new Map<string, Path2D>();
  function at(x: number, y: number, fn: () => void, angle = 0, scale = 1) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);
    fn();
    c.restore();
  }
  function fade(alpha: number, fn: () => void) {
    if (alpha <= 0) return;
    c.save();
    c.globalAlpha *= clamp(alpha);
    fn();
    c.restore();
  }
  function paint(p: Path2D | undefined, fill?: Paint, stroke?: Paint, w = 2) {
    if (fill) {
      c.fillStyle = fill;
      p ? c.fill(p) : c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = w;
      p ? c.stroke(p) : c.stroke();
    }
  }
  function path(d: string, fill?: Paint, stroke?: Paint, w = 2) {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    paint(paths.get(d), fill, stroke, w);
  }
  function line(
    x: number,
    y: number,
    x2: number,
    y2: number,
    stroke: Paint,
    w = 3,
  ) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x2, y2);
    paint(undefined, undefined, stroke, w);
  }
  function oval(
    x: number,
    y: number,
    r: number,
    fill: Paint,
    h = r,
    stroke?: Paint,
    w = 2,
  ) {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, tau);
    paint(undefined, fill, stroke, w);
  }
  function gradient(y: number, bottom: number, a: string, b: string) {
    const g = c.createLinearGradient(0, y, 0, bottom);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  function glow(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'transparent');
    oval(x, y, r, g);
  }
  function text(s: string, y: number, size: number, color: Paint) {
    c.textAlign = 'center';
    c.font = '900 ' + size + 'px "Nirmala UI", system-ui, sans-serif';
    c.lineWidth = 6;
    c.strokeStyle = '#2a112e';
    c.strokeText(s, 0, y);
    c.fillStyle = color;
    c.fillText(s, 0, y);
  }
  function star(x: number, y: number, r: number, color: Paint) {
    at(
      x,
      y,
      () =>
        path('M0 -1 Q.1 -.1 1 0 Q.1 .1 0 1 Q-.1 .1 -1 0 Q-.1 -.1 0 -1', color),
      0,
      r,
    );
  }
  function ring(n: number, r: number, fn: (i: number) => void, spin = 0) {
    loop(n, (i) =>
      at(0, 0, () => at(0, -r, () => fn(i)), spin + (tau * i) / n),
    );
  }
  function flower(size: number, color: string, phase = 0) {
    ring(
      10,
      size * 0.57,
      () => oval(0, 0, size * 0.23, color, size * 0.47),
      phase,
    );
    oval(0, 0, size * 0.35, gold);
    oval(0, 0, size * 0.18, orange);
  }
  function shower(t: number, palette: string[]) {
    loop(light ? 40 : 75, (i) => {
      const u = (t * (0.18 + (i % 4) * 0.018) + i * 0.647) % 1;
      at(
        310 * sin(i * 78) + 30 * sin(i + t * 2),
        u * 490 - 240,
        () =>
          oval(0, 0, 3 + 2 * sin(i + t * 5), palette[i % palette.length], 9),
        t * 2 + i,
      );
    });
  }
  function burst(x: number, y: number, t: number, color: string, r = 125) {
    if (t < 0 || t > 1.65) return;
    const u = t / 1.65;
    glow(x, y, 90 * (1 - u), color + '44');
    fade(1 - u * u, () =>
      loop(light ? 32 : 56, (i) => {
        const a = i * 2.4,
          d = r * (1 - (1 - u) ** 3) * (0.58 + 0.42 * sin(i * 41) ** 2),
          dx = d * cos(a),
          dy = d * sin(a);
        const h = y + 72 * u * u;
        line(
          x + dx * 0.82,
          h + dy * 0.82,
          x + dx,
          h + dy,
          i % 4 ? color : cream,
          2.8,
        );
        oval(x + dx, h + dy, 2.6, cream);
      }),
    );
  }
  function diya(t: number) {
    path('M-56 0 Q0 102 56 0Z', gradient(0, 47, orange, '#a31538'), gold, 3);
    oval(0, 0, 56, '#9b2b21', 12, gold, 4);
    oval(0, 1, 42, '#ff982d', 6);
    loop(5, (i) => oval((i - 2) * 14, 27 - 2 * (i - 2) ** 2, 3, cream));
    const s = ease(t * 2);
    if (s > 0)
      at(
        0,
        0,
        () => {
          glow(0, -29, 95, '#ff9a00bc');
          path(
            'M0 0Q-31 -12 4 -66Q-2 -44 13 -30Q25 -6 0 0',
            gradient(-62, 0, orange, gold),
          );
          oval(0, -14, 7, '#fffde2', 15);
        },
        sin(t * 10) * 0.1,
        s,
      );
  }
  function mandala(t: number, n: number) {
    loop(5, (j) => {
      const r = 143 - j * 27;
      const a = ease((t - j * 0.32) * 1.4);
      if (!a) return;
      at(
        0,
        0,
        () => {
          oval(0, 0, r, '#3f124e', r, gold, 2);
          ring(
            n * 2,
            r - 14,
            (i) =>
              oval(
                0,
                0,
                Math.min(11, r * 0.14),
                i % 2 ? colours[j] : colours[j + 2],
                14,
              ),
            t * 0.14 * (j % 2 ? -1 : 1),
          );
          ring(n * 2, r, () => oval(0, 0, 2.8, cream), t * 0.14);
        },
        0,
        a,
      );
    });
  }
  function chakra(r: number, spin: number) {
    oval(0, 0, r, '#fff', r, '#193da0', r * 0.08);
    ring(24, 0, () => line(0, 0, 0, -r, '#193da0', r * 0.035), spin);
    oval(0, 0, r * 0.16, '#193da0');
  }
  function fireworks(t: number, year: boolean) {
    loop(9, (i) => {
      const u = t - i * 0.78 - 0.1,
        x = [-222, 173, -80, 248, 0][i % 5],
        y = -90 + 42 * (i % 3);
      if (u >= 0 && u < 1) {
        const h = 172 - (172 - y) * (1 - (1 - u) ** 2);
        line(x, h, x, h + 45 * (1 - u), gold, 4);
        star(x, h, 14, cream);
        glow(x, h, 32, '#ffaa48cc');
      }
      burst(x, y, u - 1, colours[i % 7]);
    });
    if (year) {
      if (t < 3)
        at(
          0,
          0,
          () => text(String(3 - Math.floor(t)), 44, 144, gold),
          0,
          1 - 0.35 * (t % 1),
        );
      else {
        shower(t, colours);
        at(
          0,
          0,
          () => {
            text('Happy', -18, 47, cream);
            text('New Year!', 60, 73, gold);
          },
          0,
          ease((t - 3) * 3),
        );
      }
    } else
      loop(5, (i) =>
        at(
          (i - 2) * 113,
          85 + 22 * Math.abs(i - 2),
          () => diya(t - 0.5 - i * 0.45),
          0,
          i === 2 ? 1.35 : 0.88,
        ),
      );
  }
  function jets(t: number) {
    const x = -500 + 180 * t;
    flag.forEach((color, i) => {
      at(
        x - 88 * Math.abs(i - 1),
        85 * (i - 1) + 36 * sin(t),
        () => {
          const smoke = c.createLinearGradient(-625, 0, -45, 0);
          smoke.addColorStop(0, 'transparent');
          smoke.addColorStop(1, color);
          path('M-55 -6 Q-320 -22 -650 -34 V34 Q-310 20 -55 6Z', smoke);
          path(
            'M88 0Q57 -13 9 -11L-42 -54H-58L-35 -10L-62 -9L-81 -29H-90L-81 0L-90 29H-81L-62 9L-35 10L-58 54H-42L9 11Q57 13 88 0',
            gradient(-50, 42, '#fff', '#557798'),
            cream,
            2,
          );
          oval(36, 0, 21, navy, 6);
          line(24, -2, 41, -2, '#96e3ff', 2);
          for (const y of [-20, 20]) {
            oval(-24, y, 7, orange);
            oval(-24, y, 5, 'white');
            oval(-24, y, 3, 'green');
          }
          star(-84, 0, 12, gold);
        },
        0.15 * cos(t),
      );
    });
    if (t > 4.7)
      at(
        0,
        0,
        () => {
          chakra(88, t * 0.4);
          text('Jai Hind', 149, 48, cream);
        },
        0,
        ease(t - 4.7),
      );
  }
  function republic(t: number) {
    line(-166, 170, -166, -174, gold, 8);
    oval(-166, -179, 11, gold);
    at(-161, 40 - 175 * ease(t * 0.45), () => {
      flag.forEach((color, i) => {
        c.beginPath();
        for (let j = 0; j <= 64; j++)
          c.lineTo(j * 5, 56 * i + (14 * sin(j * 0.095 - t * 2) * j) / 64);
        for (let j = 64; j >= 0; j--)
          c.lineTo(
            j * 5,
            56 * (i + 1) + (14 * sin(j * 0.095 - t * 2) * j) / 64,
          );
        paint(undefined, color);
      });
      at(160, 84 + 7 * sin(3.04 - t * 2), () => chakra(25, 0));
    });
    fade(t - 2, () => {
      shower(t, flag);
      text('Republic Day', 140, 44, cream);
    });
  }
  function kites(t: number) {
    loop(2, (i) => {
      const sign = i ? 1 : -1,
        cut = i ? ease((t - 4) / 3) : 0;
      const x =
        sign * (228 - 192 * ease(t / 3) + 143 * ease((t - 3) / 2)) +
        36 * sin(3 * t + i);
      const y =
        -67 + sign * 47 * sin(t * 1.9) + 360 * cut - (i ? 0 : 44 * ease(t - 4));
      line(-sign * 244, 228, x, (y + 70) * (1 - cut) + 228 * cut, cream, 2);
      at(
        x,
        y,
        () => {
          path('M0 -87L76 0L0 88L-76 0Z', i ? ruby : mint, cream, 3);
          path('M0 -87L76 0H0L-76 0L0 88Z', i ? gold : '#2463cd');
          path('M0 -87V88M-76 0Q0 -87 76 0', undefined, cream, 2);
          path('M0 83L-25 109H25Z', orange);
          star(0, -20, 19, cream);
        },
        sign * 0.28 + 0.25 * sin(t * 3) + cut * 6,
      );
    });
    burst(0, -32, t - 3.65, gold, 75);
    fade(t - 4.3, () => text('કાઈ પો છે!', 115, 55, gold));
  }
  function holi(t: number) {
    for (const side of [-1, 1]) {
      const col = side === 1 ? mint : '#ff4196';
      at(
        side * (420 - 175 * ease(t)),
        95,
        () => {
          c.scale(-side, 1);
          line(-83 + 23 * sin(7 * t), 0, 0, 0, cream, 12);
          line(-84 + 23 * sin(7 * t), -20, -84 + 23 * sin(7 * t), 20, gold, 13);
          path('M-44 -22H53L93 0L53 22H-44Z', col, gold, 4);
          for (const x of [-38, -6, 25, 53]) line(x, -20, x, 20, gold, 5);
        },
        side * 0.58,
      );
      if (t > 1)
        loop(60, (i) => {
          const u = (t * 1.1 + i * 0.618) % 1;
          oval(
            side * (170 - 260 * u),
            49 - 330 * u + 212 * u * u + 50 * sin(i * 3) * u,
            3 + u * 11,
            i % 4 ? col : gold,
          );
        });
    }
    if (t > 1.7) {
      loop(15, (i) =>
        oval(
          118 * cos(i * 2.4),
          -62 + 53 * sin(i * 2.4),
          48 + 9 * sin(t * 4 + i),
          colours[i % 7],
        ),
      );
      text('HOLI', -32, 84, cream);
    }
  }
  function moon() {
    glow(0, 0, 151, '#ffe89d64');
    path(
      'M45 -94A104 104 0 1 0 99 38A90 90 0 0 1 45 -94',
      gradient(-90, 100, cream, '#efac34'),
      cream,
      2,
    );
    star(48, -30, 27, gold);
  }
  function lantern(t: number) {
    line(0, -320, 0, -60, gold, 2);
    path(
      'M-31 -36L0 -66L31 -36V32L0 60L-31 32Z',
      gradient(-30, 32, '#27dcbc', '#105578'),
      gold,
      4,
    );
    path('M-31 -36H31M-31 32H31M-12 -35V31M12 -35V31', undefined, gold, 3);
    glow(0, 0, 62, '#ffb738bd');
    star(0, 0, 20 + sin(t * 3) * 4, cream);
    oval(0, 64, 6, gold);
  }
  function eid(t: number, arch: boolean) {
    const rise = ease(t * 0.46);
    at(0, 190 - rise * (arch ? 278 : 205), moon, -0.15, arch ? 0.65 : 1);
    if (arch)
      at(0, 280 - 220 * rise, () => {
        for (const s of [-1, 1])
          at(s * 149, 0, () => {
            path(
              'M-15 75V-62L-25 -68L0 -128L25 -68L15 -62V75Z',
              gradient(-90, 60, mint, navy),
              gold,
              3,
            );
            line(-20, -42, 20, -42, gold);
          });
        path(
          'M-130 76V20H-87C-114 -56 -27 -53 0 -106C27 -53 114 -56 87 20H130V76Z',
          gradient(-94, 80, '#1cac9e', '#182152'),
          gold,
          4,
        );
        loop(5, (i) =>
          at(i * 45 - 90, 40, () => path('M-11 29V0Q0 -23 11 0V29Z', gold)),
        );
      });
    for (const side of [-1, 1])
      at(
        side * 226,
        195 - (234 + side * 39) * rise,
        () => lantern(t),
        sin(t * 2 + side) * 0.17,
      );
    fade(t - 1.3, () => text('Eid Mubarak', 176, 49, gold));
  }
  function lotus(t: number) {
    for (const i of [-4, 4, -3, 3, -2, 2, -1, 1, 0])
      at(
        0,
        12,
        () => {
          path(
            'M0 0Q-64 -49 0 -119Q64 -49 0 0',
            gradient(-115, 0, '#fff5cf', '#ed2874'),
            cream,
            2,
          );
          line(0, -13, 0, -95, '#ffffff88', 1.5);
        },
        i * 0.32 * ease(t * 0.58),
        0.85 + 0.09 * cos(t + i),
      );
  }
  function bow(t: number) {
    const release = ease((t - 2.4) * 2);
    at(-100, 0, () => {
      path(
        'M-40 -139C-48 -84 52 -76 52 0C52 76 -48 84 -40 139',
        undefined,
        gold,
        12,
      );
      const x = -42 - 95 * ease(t * 0.6) * (1 - release);
      line(-40, -139, x, 0, cream, 2);
      line(-40, 139, x, 0, cream, 2);
      if (t < 2.9) at(x + 450 * release, 0, arrow);
    });
    burst(189, 0, t - 2.84, gold);
    fade(t - 3, () => at(112, 36, () => lotus(t - 3), 0, 0.86));
    text('Ram Navami', 179, 42, cream);
  }
  function arrow() {
    line(0, 0, 210, 0, gold, 7);
    path('M198 -19L246 0L198 19L207 0Z', cream);
    path('M0 0L-16 -17H23L40 0L23 17H-16Z', ruby, gold);
  }
  function ravana(t: number) {
    const hit = ease((t - 2.8) * 0.4);
    fade(1 - hit, () =>
      at(
        0,
        0,
        () => {
          path('M-54 -4L-86 107H86L54 -4Z', ruby, gold, 7);
          ring(8, 0, () => line(0, 0, 0, 29, gold, 5));
          loop(10, (i) =>
            at((i - 4.5) * 53, -69 + Math.abs(i - 4.5) * 4, () => {
              oval(0, 0, 26, '#ef9457', 31, navy, 3);
              path(
                'M-22 -18L-26 -55L-11 -44L0 -67L11 -44L26 -55L22 -18Z',
                gold,
                orange,
                3,
              );
              oval(0, -34, 6, ruby);
              line(-17, -7, -5, -3, navy, 4);
              line(17, -7, 5, -3, navy, 4);
              path('M0 9Q-15 19 -22 6Q-20 23 0 15Q20 23 22 6Q15 19 0 9', navy);
            }),
          );
        },
        hit * 0.28,
        1 - hit * 0.6,
      ),
    );
    if (t < 2.85) at(-620 + 392 * ease(t / 2.8), 44, arrow);
    if (t > 2.8) {
      loop(24, (i) =>
        at(
          -246 + i * 21,
          134,
          () =>
            path(
              'M0 0Q-65 -53 6 -156Q13 -72 30 -57Q58 -5 0 0',
              gradient(-143, 0, i % 2 ? orange : ruby, gold),
            ),
          sin(i + t * 5) * 0.16,
          (0.64 + 0.38 * sin(i + 6 * t)) * ease(t - 2.8),
        ),
      );
      loop(6, (i) =>
        burst(175 * cos(i * 4), -76, t - 2.8 - i * 0.74, colours[i]),
      );
      fade(t - 4.4, () => text('Happy Dussehra', -51, 52, cream));
    }
  }
  function ganesh(t: number) {
    shower(t, [orange, '#ff709f', gold]);
    at(410 * (1 - ease(t / 2)), sin(3 * t) * 7, () => {
      mandala(t, 10);
      oval(0, 68, 83, ruby, 65, gold, 4);
      for (const s of [-1, 1]) {
        at(
          s * 84,
          -25,
          () => {
            oval(0, 0, 54, '#ff9a70', 65, gold, 4);
            oval(0, 0, 39, '#df5361', 45);
          },
          s * 0.48,
        );
        oval(s * 68, 104, 57, orange, 28, gold, 4);
      }
      oval(0, -32, 78, '#ffbb8e', 83, gold, 3);
      for (const s of [-1, 1]) {
        path(
          s < 0 ? 'M-56 0Q-77 41 -35 61L-24 7Z' : 'M56 0Q77 41 35 61L24 7Z',
          cream,
        );
        oval(34 * s, -29, 7, navy, 10);
        oval(34 * s + 1, -32, 2.5, 'white');
      }
      path(
        'M-68 -70L-55 -128L-29 -113L0 -172L29 -113L55 -128L68 -70Z',
        gradient(-160, -70, gold, orange),
        cream,
        4,
      );
      oval(0, -104, 13, ruby, 18, gold, 4);
      line(0, -58, 0, -38, ruby, 6);
      at(
        0,
        -7,
        () => {
          path(
            'M-28 0Q-30 118 48 97Q89 81 62 46Q58 85 24 63Q16 51 28 0',
            '#ffb888',
            '#f48359',
            3,
          );
          loop(3, (i) => line(-10, 20 + i * 10, 6, 18 + i * 10, '#df754e', 3));
        },
        sin(t * 3) * 0.11,
      );
      for (const s of [-1, 1]) at(s * 184, 108, () => diya(t - 1), 0, 0.82);
    });
  }
  function shiva(t: number) {
    at(0, 210 * (1 - ease(t / 1.6)), () => {
      at(-64, -33, moon, -0.73, 1.2);
      line(0, -68, 0, 129, gold, 13);
      path(
        'M0 -188L-16 -121L-6 -130V-69Q-47 -67 -55 -109L-42 -103L-68 -163Q-87 -57 -6 -48H6Q87 -57 68 -163L42 -103L55 -109Q47 -67 6 -69V-130L16 -121Z',
        gold,
        cream,
        3,
      );
      at(
        0,
        29,
        () => {
          path('M-57 -36L57 36V-36L-57 36Z', ruby, gold, 4);
          for (const s of [-1, 1]) {
            oval(57 * s, 0, 9, cream, 36, gold, 3);
            line(0, 0, s * 41, -41, gold);
            oval(s * 41, -41, 6, orange);
          }
        },
        0.45 * sin(7 * t),
      );
    });
    text('મહાશિવરાત્રી', 181, 43, cream);
  }
  function handi(t: number) {
    const broken = clamp((t - 3) * 0.65);
    line(-350, -171, 0, -78, gold, 4);
    line(0, -78, 350, -171, gold, 4);
    loop(21, (i) =>
      at((i - 10) * 30, -76 - 8 * Math.abs(i - 10), () =>
        flower(14, i % 2 ? orange : gold),
      ),
    );
    if (t < 3)
      at(
        0,
        -60,
        () => {
          path(
            'M-49 0H49V27C139 58 70 154 0 154C-70 154 -139 58 -49 27Z',
            gradient(0, 144, orange, '#ae342f'),
            gold,
            4,
          );
          oval(0, 0, 55, cream, 14, gold, 5);
          path(
            'M-84 60L-56 84L-28 60L0 84L28 60L56 84L84 60',
            undefined,
            cream,
            6,
          );
          line(-66, 108, 66, 108, gold, 9);
        },
        0.21 * sin(t * 4),
      );
    if (t < 3.2)
      at(
        -256,
        204,
        () => {
          line(0, 0, 317, 0, orange, 15);
          loop(7, (i) => line(38 + i * 32, -6, 38 + i * 32, 6, mint, 8));
        },
        -0.06 - 0.55 * ease((t - 1.8) / 1.2),
      );
    if (t >= 3) {
      loop(44, (i) =>
        oval(
          202 * broken * sin(i * 4),
          10 - 184 * broken * cos(i) + 350 * broken ** 2,
          4 + (i % 8),
          i % 4 ? cream : orange,
          13,
        ),
      );
      burst(0, 15, t - 3, cream);
      fade(t - 3.65, () =>
        at(0, 0, () => {
          at(
            -33,
            9,
            () => {
              line(-123, 0, 160, 0, gold, 22);
              loop(7, (i) => oval(i * 26 - 92, 0, 5, navy));
            },
            -0.27,
          );
          at(
            116,
            -44,
            () => {
              oval(0, -61, 38, mint, 71);
              oval(0, -72, 28, gold, 41);
              oval(0, -71, 21, '#0e80d2', 29);
              oval(0, -63, 13, navy, 16);
            },
            0.58,
          );
          text('Janmashtami', 114, 45, cream);
        }),
      );
    }
  }
  function dance(t: number, garba: boolean) {
    if (garba) at(0, 127, () => diya(t), 0, 0.8);
    else
      at(
        0,
        0,
        () => {
          mandala(t, 8);
          oval(0, 0, 154, '#291331de', 42, gold, 2);
          text('જય ગુજરાત', 15, 50, cream);
        },
        0,
        0.86,
      );
    for (const side of [-1, 1]) {
      const step = sin(5 * t),
        near = step * 0.5 + 0.5;
      at(
        side * ((garba ? 147 : 234) + 360 * (1 - ease(t / 1.5)) - near * 31),
        15 - Math.abs(step) * 17,
        () => {
          c.scale(-side, 1);
          const cloth = side === 1 ? ruby : mint;
          for (const s of [-1, 1]) {
            line(0, 49, s * 29 + step * 25, 118, '#ffb281', 15);
            line(
              s * 29 + step * 25,
              118,
              s * 29 + step * 25 + 13,
              118,
              ruby,
              12,
            );
          }
          at(
            0,
            0,
            () => {
              path(
                'M-26 -46H26L21 0Q31 33 80 73Q0 118 -80 73Q-31 33 -21 0Z',
                cloth,
                gold,
                4,
              );
              path('M-63 64Q0 98 63 64M-21 0H21', undefined, gold, 8);
              loop(7, (i) =>
                oval((i - 3) * 14, 54 - 1.2 * (i - 3) ** 2, 4, cream),
              );
              oval(-9, -80, 41, '#301c35', 43);
              oval(-41, -78, 17, '#301c35');
              oval(3, -73, 33, '#f5a979', 34);
              path('M-32 -78Q-17 -144 33 -91Q8 -102 -32 -78', '#301c35');
              oval(20, -76, 3, navy, 4);
              oval(-3, -76, 3, navy, 4);
              oval(9, -86, 3, ruby);
              path('M3 -61Q9 -54 16 -62', undefined, navy, 3);
              at(-32, -74, () => flower(14, gold));
              for (const s of [-1, 1]) {
                const x = 46 + 19 * near + s * 14,
                  y = -4 - 29 * near + s * 12;
                line(18 * s, -37, x, y, '#ffb27d', 13);
                at(
                  x,
                  y,
                  () => {
                    line(0, 9, 0, -103, side === 1 ? mint : ruby, 10);
                    loop(5, (j) => line(0, -22 * j, 0, -22 * j - 6, gold, 10));
                  },
                  0.18 + near * 0.84 + s * 0.23,
                );
              }
            },
            step * 0.11,
          );
        },
      );
    }
    if (garba && t > 1.4)
      fade(clamp(sin(5 * t) * 5 - 3), () => star(0, -84, 28, gold));
    if (!garba) shower(t, flag);
  }
  function rakhi(t: number) {
    const open = ease(t / 1.65);
    for (const s of [-1, 1]) {
      at(0, 0, () => {
        c.scale(s, 1);
        for (let j = -1; j <= 1; j++) {
          c.beginPath();
          c.moveTo(0, 0);
          for (let i = 0; i < 330 * open; i += 4)
            c.lineTo(i, 12 * sin(i / 44 + t * 2) + 7 * j);
          paint(undefined, undefined, j ? ruby : gold, 6);
        }
        at(330 * open, 12 * sin(7.5 + t * 2), () => flower(24, orange, t));
      });
    }
    at(
      0,
      0,
      () => {
        mandala(t + 0.4, 9);
        star(0, 0, 24, cream);
      },
      t * 0.2,
      0.74,
    );
    fade(t - 1.3, () => text('Raksha Bandhan', 166, 42, cream));
  }
  function plate(t: number) {
    at(0, 380 * (1 - ease(t * 0.68)), () => {
      oval(0, 37, 218, '#914016', 97, gold, 6);
      oval(0, 19, 218, gold, 94, cream, 4);
      oval(0, 19, 196, '#d07c26', 77, ruby, 4);
      loop(20, (i) =>
        oval(207 * cos((i * tau) / 20), 19 + 85 * sin((i * tau) / 20), 5, ruby),
      );
      at(-95, 16, () => diya(t - 1));
      for (const x of [26, 68, 110]) {
        oval(x, 21, 25, orange, 24, gold, 3);
        oval(x - 5, 15, 7, cream, 4);
      }
      oval(0, 62, 42, ruby, 17, gold, 5);
      loop(4, (i) =>
        at(-145 + i * 68, 74, () => flower(17, i % 2 ? orange : cream, t)),
      );
    });
    const u = ease((t - 1.8) / 1.2);
    at(0, 61 - 161 * u, () => oval(0, 0, 10, ruby, 9 + 22 * u, gold, 2));
    fade(t - 2.8, () => text('Bhai Dooj', -153, 44, cream));
  }
  function onam(t: number) {
    at(0, -56, () => mandala(t, 12), 0, 0.87);
    const x = 600 - 1200 * ease(t / 8);
    at(x, 84 + 7 * sin(t * 4), () => {
      loop(9, (i) => {
        const n = i * 42 - 158;
        oval(n, -32, 13, '#ac5c35');
        line(n, -18, n, 8, cream, 20);
        at(
          n,
          -9,
          () => {
            line(0, -17, 0, 64, gold, 5);
            oval(0, 65, 8, orange, 17);
          },
          0.65 * sin(t * 6),
        );
      });
      path(
        'M-270 -94Q-190 50 267 -26Q192 69 -191 28Q-246 20 -270 -94',
        navy,
        gold,
        6,
      );
      loop(15, (i) => oval(i * 28 - 182, 11, 6, i % 2 ? gold : ruby));
    });
    loop(4, (j) =>
      loop(12, (i) =>
        at(i * 52 - 305 + 14 * sin(t + j), 135 + j * 14, () =>
          path('M-26 0Q0 17 26 0', undefined, j % 2 ? mint : '#2299dd', 5),
        ),
      ),
    );
  }
  function easter(t: number) {
    loop(3, (i) =>
      at(
        (i - 1) * 134,
        68 - 38 * Math.abs(sin(3 * t + i)),
        () => {
          const color = colours[2 + i];
          if (i === 1 && t > 2)
            at(
              0,
              32 - ease(t - 2) * 116,
              () => {
                for (const x of [-21, 21]) {
                  oval(x, -57, 16, cream, 48);
                  oval(x, -57, 8, '#ff95b7', 36);
                }
                oval(0, 0, 52, cream, 48);
                for (const x of [-19, 19]) oval(x, -7, 5, navy, 7);
                oval(0, 6, 7, ruby, 5);
                path('M-14 15Q-7 24 0 15Q7 24 14 15', undefined, navy, 2);
              },
              0.1 * sin(t * 5),
            );
          if (i !== 1 || t < 2) path('M-58 10C-54 -125 54 -125 58 10Z', color);
          path('M-58 -10L-30 5L0 -12L29 4L58 -10C63 85 -63 85 -58 -10', color);
          path('M-52 16L-26 31L0 16L26 31L52 16', undefined, gold, 7);
        },
        i === 1 ? 0 : 0.16 * sin(t * 5 + i),
      ),
    );
    if (t > 2) shower(t, colours);
  }
  function scene(id: Occasion, t: number) {
    c.clearRect(-400, -220, 800, 440);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const alpha = ease(t / 0.6) * ease((9 - t) / 0.85);
    fade(alpha, () => {
      glow(0, 0, 310, '#140d32eb');
      switch (id) {
        case 'newyear':
          return fireworks(t, true);
        case 'diwali':
          return fireworks(t, false);
        case 'holi':
          return holi(t);
        case 'uttarayan':
          return kites(t);
        case 'republic':
          return republic(t);
        case 'independence':
          return jets(t);
        case 'gujarat':
          return dance(t, false);
        case 'navratri':
          return dance(t, true);
        case 'ganesh':
          return ganesh(t);
        case 'ram':
          return bow(t);
        case 'dussehra':
          return ravana(t);
        case 'shivratri':
          return shiva(t);
        case 'eid':
          return eid(t, false);
        case 'bakrid':
          return eid(t, true);
        case 'janmashtami':
          return handi(t);
        case 'rakhi':
          return rakhi(t);
        case 'bhaidooj':
          return plate(t);
        case 'onam':
          return onam(t);
        case 'easter':
          return easter(t);
        case 'mahavir':
          shower(t, ['#ffa7c3', cream]);
          at(0, 56, () => lotus(t), 0, 1.42);
          fade(t - 1.4, () => {
            glow(0, -108, 84, '#ffad39bc');
            text('અહિંસા', -91, 49, cream);
            text('Mahavir Jayanti', 144, 39, gold);
          });
          return;
        case 'bestu':
          at(0, -20, () => mandala(t, 10), t * 0.12, 0.94);
          for (const s of [-1, 1]) at(204 * s, 69, () => diya(t - 1.6));
          fade(t - 1.6, () => text('સાલ મુબારક', 174, 52, cream));
      }
    });
  }
  return scene;
}

export default function FestivalScene({
  id,
  intensity,
  done,
}: {
  id: Occasion;
  intensity: Config['intensity'];
  done: () => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current,
      c = canvas?.getContext('2d');
    if (!canvas || !c) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const render = studio(c, intensity === 'light');
    let frame = 0,
      elapsed = 0,
      last = 0;
    function tick(now: number) {
      if (!last) last = now;
      if (now - last >= 1000 / (intensity === 'light' ? 30 : 50)) {
        elapsed += (now - last) / 1000;
        last = now;
        if (elapsed >= 9) {
          done();
          return;
        }
        render(id, elapsed);
      }
      frame = requestAnimationFrame(tick);
    }
    function resume() {
      cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden && !motion.matches)
        frame = requestAnimationFrame(tick);
    }
    c.setTransform(1.5, 0, 0, 1.5, 600, 330);
    resume();
    document.addEventListener('visibilitychange', resume);
    motion.addEventListener('change', resume);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange', resume);
      motion.removeEventListener('change', resume);
    };
  }, [id, intensity, done]);
  return (
    <canvas className="festival-scene" ref={ref} width="1200" height="660" />
  );
}
