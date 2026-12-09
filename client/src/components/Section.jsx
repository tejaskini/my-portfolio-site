import { motion } from 'framer-motion';

export default function Section({ id, title, eyebrow, subtitle, children }) {
  return (
    <section id={id} className="scroll-mt-24 py-20">
      {title && (
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          {eyebrow && <p className="mb-2 font-mono text-sm tracking-widest text-violet-500 uppercase">{eyebrow}</p>}
          <h2 className="text-4xl font-bold tracking-tight md:text-5xl">{title}</h2>
          <motion.div
            className="mt-4 h-1 w-24 origin-left rounded-full bg-gradient-to-r from-indigo-500 to-fuchsia-500"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          />
          {subtitle && <p className="mt-4 text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
        </motion.div>
      )}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.6, delay: 0.1 }}
      >
        {children}
      </motion.div>
    </section>
  );
}
