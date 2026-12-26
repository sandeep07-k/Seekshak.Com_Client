import { STATUS_STYLES } from '../utils/format';

export const StatusBadge = ({ status, label }) => {
  const key = String(status || 'none').toLowerCase();
  const style = STATUS_STYLES[key] || STATUS_STYLES.none;
  const text = label || key.replace(/_/g, ' ');
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${style}`}
    >
      {text}
    </span>
  );
};
