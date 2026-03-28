import React from 'react';

const STATUS_MAP = {
  scheduled:  { cls: 'chip chip-neutral', label: 'Scheduled' },
  confirmed:  { cls: 'chip chip-success', label: 'Confirmed' },
  completed:  { cls: 'chip chip-success', label: 'Completed' },
  cancelled:  { cls: 'chip chip-grey',    label: 'Cancelled'  },
  'no-show':  { cls: 'chip chip-danger',  label: 'No-show'   },
  paused:     { cls: 'chip chip-warning', label: 'Paused'    },
  active:     { cls: 'chip chip-neutral', label: 'Active'    },
};

export default function StatusChip({ status }) {
  const s = STATUS_MAP[status] || { cls: 'chip chip-grey', label: status };
  return <span className={s.cls}>{s.label}</span>;
}
