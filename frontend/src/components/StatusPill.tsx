import { Status } from '../types/index';
import { STATUS_LABELS } from '../utils/labels';

const StatusPill: React.FC<{ status: Status }> = ({ status }) => (
  <span className={`status-pill ${status}`} data-testid={`status-${status}`}>
    {STATUS_LABELS[status]}
  </span>
);

export default StatusPill;
