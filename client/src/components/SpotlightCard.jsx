import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

// Glass card with a cursor spotlight; `tilt` adds a 3D tilt toward the cursor.
export default function SpotlightCard({ children, className = '', tilt = false, ...rest }) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const spring = { stiffness: 200, damping: 20 };
  const rotateX = useSpring(useTransform(my, [0, 1], [7, -7]), spring);
  const rotateY = useSpring(useTransform(mx, [0, 1], [-7, 7]), spring);

  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    e.currentTarget.style.setProperty('--x', `${x}px`);
    e.currentTarget.style.setProperty('--y', `${y}px`);
    mx.set(x / r.width);
    my.set(y / r.height);
  };
  const leave = () => { mx.set(0.5); my.set(0.5); };

  return (
    <motion.div
      onMouseMove={move}
      onMouseLeave={leave}
      style={tilt ? { rotateX, rotateY, transformPerspective: 1000 } : undefined}
      className={`card spotlight ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
