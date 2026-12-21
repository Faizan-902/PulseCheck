import React from 'react';

export function Brand({ href, onClick }) {
  return (
    <a className="brand" href={href} onClick={onClick}>
      <img className="brand-mark" src="/pulsecheck-icon.svg" alt="" width="34" height="34" />
      <span>PulseCheck</span>
    </a>
  );
}
