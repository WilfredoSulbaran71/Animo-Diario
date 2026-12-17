
import { motion, useReducedMotion } from 'motion/react';

export function WelcomeMotif() {
  const reduceMotion = useReducedMotion();

  const skyColors = [
    '#E9EAF1',
    '#F0E9EF',
    '#F4EBEA',
    '#F7EFE7',
    '#FAF5EC',
  ];

  const sunTransition = {
    duration: 3.4,
    delay: 0.2,
    ease: [0.22, 1, 0.36, 1] as const,
  };

  return (
    <motion.div
      className="welcome-sunrise"
      initial={
        reduceMotion
          ? false
          : { backgroundColor: skyColors[0] }
      }
      animate={{
        backgroundColor: reduceMotion
          ? skyColors[4]
          : skyColors,
      }}
      transition={{
        duration: reduceMotion ? 0 : 3.6,
        times: [0, 0.3, 0.55, 0.8, 1],
        ease: 'linear',
      }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 800 600"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Luz ambiental muy tenue */}
          <radialGradient id="sunrise-glow">
            <stop offset="0%" stopColor="#FFF9E9" stopOpacity="0.48" />
            <stop offset="55%" stopColor="#FFF8EC" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#FFF8EC" stopOpacity="0" />
          </radialGradient>

          {/* Sol en tonos crema */}
          <linearGradient id="sunrise-sun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF9E8" />
            <stop offset="100%" stopColor="#F4E4C5" />
          </linearGradient>

          {/* Colinas en tonos naturales desaturados */}
          <linearGradient id="sunrise-hills" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DCE2D6" />
            <stop offset="100%" stopColor="#CDD8C8" />
          </linearGradient>
        </defs>

        {/* Resplandor que acompaña al sol */}
        <motion.circle
          cx="400"
          r="190"
          fill="url(#sunrise-glow)"
          initial={reduceMotion ? false : { cy: 480 }}
          animate={{ cy: 285 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : sunTransition
          }
        />

        {/* Sol: asciende lentamente desde el horizonte */}
        <motion.circle
          cx="400"
          r="76"
          fill="url(#sunrise-sun)"
          initial={reduceMotion ? false : { cy: 480 }}
          animate={{ cy: 285 }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : sunTransition
          }
        />

        {/* Colinas lejanas */}
        <path
          d="
            M0 382
            C110 354 205 368 310 382
            C420 398 510 354 620 365
            C700 373 755 358 800 350
            V600 H0 Z
          "
          fill="#E8DCD7"
          fillOpacity="0.75"
        />

        {/* Colina intermedia */}
        <path
          d="
            M0 425
            C120 390 220 408 320 422
            C430 438 530 395 635 405
            C710 413 760 395 800 390
            V600 H0 Z
          "
          fill="#E5DED2"
        />

        {/* Primer plano */}
        <path
          d="
            M0 470
            C115 432 210 451 315 465
            C420 480 530 443 635 451
            C710 457 765 442 800 438
            V600 H0 Z
          "
          fill="url(#sunrise-hills)"
        />

        {/* Base del paisaje */}
        <path
          d="
            M0 520
            C130 485 225 505 340 518
            C460 533 565 492 680 500
            C735 504 775 490 800 486
            V600 H0 Z
          "
          fill="#D5DFD0"
          fillOpacity="0.7"
        />
      </svg>
    </motion.div>
  );
}
