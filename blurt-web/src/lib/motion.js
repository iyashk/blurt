// Locked-in motion curve: weighted, smooth, zero jitter (5B Fluid & Ambient + 3D Depth)
export const EASE_WEIGHTED = [0.22, 1, 0.36, 1];

export const SPRING_TACTILE = {
  type: 'spring',
  stiffness: 340,
  damping: 30,
  mass: 0.85,
};

export const SPRING_TILT = {
  stiffness: 160,
  damping: 22,
  mass: 0.5,
};

export const REVEAL_VIEWPORT = {
  once: true,
  amount: 0.18,
};

export const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay,
      ease: EASE_WEIGHTED,
    },
  }),
};
