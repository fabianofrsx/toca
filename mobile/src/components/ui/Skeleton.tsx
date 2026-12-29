import React from 'react';

export interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  radius?: string;
  style?: React.CSSProperties;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  radius = 'var(--toca-radius-xs)',
  style,
}) => (
  <div
    aria-hidden="true"
    style={{
      width,
      height,
      borderRadius: radius,
      background:
        'linear-gradient(90deg, #ECEFF4 25%, #F6F8FB 50%, #ECEFF4 75%)',
      backgroundSize: '200% 100%',
      animation: 'tocaShimmer 1.4s ease-in-out infinite',
      ...style,
    }}
  />
);

export const SkeletonCard: React.FC = () => (
  <div
    style={{
      backgroundColor: 'var(--toca-surface)',
      borderRadius: 'var(--toca-radius-lg)',
      overflow: 'hidden',
      boxShadow: 'var(--toca-shadow-xs)',
    }}
  >
    <Skeleton height={150} radius="0px" />
    <div style={{ padding: '14px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <Skeleton width="35%" height={12} />
      <Skeleton width="82%" height={18} />
      <Skeleton width="64%" height={13} />
    </div>
  </div>
);

export const SkeletonHome: React.FC = () => (
  <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingTop: '16px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '60%' }}>
        <Skeleton width="70%" height={20} />
        <Skeleton width="50%" height={14} />
      </div>
      <Skeleton width={42} height={42} radius="50%" />
    </div>
    <Skeleton height={52} radius="var(--toca-radius-pill)" />
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
      {[1, 2, 3, 4, 5, 6].map((n) => (
        <Skeleton key={n} height={82} radius="var(--toca-radius-md)" />
      ))}
    </div>
    <Skeleton height={176} radius="var(--toca-radius-xl)" />
    <SkeletonCard />
  </div>
);
