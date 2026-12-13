import React from 'react';
export function CareSyncLogo({ size = 40, variant = 'lockup' }: {
    size?: number;
    variant?: 'lockup' | 'mark' | 'powered';
}) { return <span className={'caresync-logo ' + variant}><svg width={size} height={size} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round" aria-hidden="true"><path d="M14 4h12v10h10v12H26v10H14V26H4V14h10z"/></svg>{variant !== 'mark' && <span>{variant === 'powered' ? <small>Powered by CareSync</small> : <span className="wordmark">CareSync<small>One platform, many hospitals</small></span>}</span>}</span>; }
