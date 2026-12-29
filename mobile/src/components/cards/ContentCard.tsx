import React from 'react';
import { Landmark, ChevronRight } from 'lucide-react';
import { OfficialPost } from '../../types/domain';
import { Badge } from '../ui/Badge';

export interface ContentCardProps {
  post: OfficialPost;
  onOpen: (post: OfficialPost) => void;
}

/**
 * Official Municipal Communiqué card.
 * Visually distinct institutional design — strictly never mixed with commercial ads.
 */
export const ContentCard: React.FC<ContentCardProps> = ({ post, onOpen }) => (
  <article
    onClick={() => onOpen(post)}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onOpen(post);
      }
    }}
    className="toca-pressable"
    style={{
      backgroundColor: 'var(--toca-civic-surface)',
      border: '1px solid var(--toca-civic-border)',
      borderRadius: 'var(--toca-radius-lg)',
      padding: '15px 16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      cursor: 'pointer',
      boxShadow: 'var(--toca-shadow-xs)',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap' }}>
      <Badge variant="civic" icon={<Landmark size={11} />}>
        {post.department}
      </Badge>
      <span style={{ fontSize: '11.5px', color: 'var(--toca-text-muted)', fontWeight: 500 }}>
        {post.publishedAtLabel}
      </span>
    </div>

    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h3
          className="toca-clamp-2"
          style={{
            margin: 0,
            fontSize: 'var(--toca-text-base)',
            fontWeight: 700,
            color: 'var(--toca-text-primary)',
            lineHeight: 1.35,
            letterSpacing: '-0.01em',
          }}
        >
          {post.title}
        </h3>
        <p
          className="toca-clamp-2"
          style={{
            margin: '5px 0 0',
            fontSize: 'var(--toca-text-xs)',
            color: 'var(--toca-text-secondary)',
            lineHeight: 1.5,
          }}
        >
          {post.summary}
        </p>
      </div>

      {post.coverImage && (
        <img
          src={post.coverImage}
          alt={post.title}
          loading="lazy"
          style={{
            width: '74px',
            height: '74px',
            borderRadius: 'var(--toca-radius-sm)',
            objectFit: 'cover',
            flexShrink: 0,
          }}
        />
      )}
    </div>

    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '12px',
        color: 'var(--toca-civic-text)',
        fontWeight: 600,
      }}
    >
      <span>Ler comunicado completo</span>
      <ChevronRight size={15} aria-hidden="true" />
    </div>
  </article>
);
