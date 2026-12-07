import { BOOKING_STATUS_META } from '../../utils/formatters';

const StatusBadge = ({ status }) => {
  const meta = BOOKING_STATUS_META[status] || {
    label: status || 'Unknown',
    badgeClass: 'bg-slate-100 text-slate-700 border border-slate-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
};

export default StatusBadge;
