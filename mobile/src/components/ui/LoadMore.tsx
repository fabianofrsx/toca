import React from 'react';
import { Button } from './Button';

export interface LoadMoreProps {
  visibleCount: number;
  totalCount: number;
  loading?: boolean;
  onLoadMore: () => void;
}

export const LoadMore: React.FC<LoadMoreProps> = ({
  visibleCount,
  totalCount,
  loading = false,
  onLoadMore,
}) => {
  if (totalCount <= 0) return null;
  const hasMore = visibleCount < totalCount;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '10px',
        padding: '16px 0 8px',
      }}
    >
      <span
        style={{
          fontSize: 'var(--toca-text-xs)',
          color: 'var(--toca-text-secondary)',
        }}
      >
        Mostrando {Math.min(visibleCount, totalCount)} de {totalCount} itens
      </span>
      {hasMore && (
        <Button variant="tertiary" size="sm" loading={loading} onClick={onLoadMore}>
          Carregar mais
        </Button>
      )}
    </div>
  );
};
