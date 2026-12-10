import { motion } from 'framer-motion';

export default function ProgressTracker({ percent, label }) {
  return (
    <div className="progress">
      <div className="progress-track" role="progressbar" aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100" aria-label={label || 'Progress'}>
        <motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${percent}%` }} transition={{ duration: 0.7, ease: 'easeOut' }} />
      </div>
      {label && <span className="progress-label">{label}</span>}
    </div>
  );
}
