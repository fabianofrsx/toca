import React, { useMemo } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import { Calendar, ExternalLink, Landmark, Share2 } from 'lucide-react';
import { Badge, Button, StateView, useToast } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { useCatalog } from '../hooks/useCatalog';
import { openExternalUrl, shareContentItem } from '../utils/actions';

/**
 * Official Municipal Communiqué detail screen.
 * Strictly institutional — zero commercial ads allowed here (Spec 4.4 & 4.9).
 */
export const OfficialPostDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const { showToast } = useToast();

  const { officialPosts } = useCatalog();
  const post = useMemo(() => officialPosts.find((p) => p.id === id), [officialPosts, id]);

  if (!post) {
    return (
      <div className="toca-app-shell toca-container" style={{ paddingTop: '32px' }}>
        <StateView kind="unavailable" onAction={() => history.replace('/prefeitura')} />
      </div>
    );
  }

  const handleShare = async () => {
    const status = await shareContentItem({
      title: post.title,
      text: `${post.department} — ${post.summary}`,
    });
    if (status === 'copied') showToast('Comunicado copiado para compartilhar', 'success');
  };

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '40px' }}>
      <PageHeader
        title="Comunicado oficial"
        subtitle={post.department}
        showBack
        rightElement={
          <button
            type="button"
            onClick={handleShare}
            aria-label="Compartilhar comunicado"
            style={{
              width: '38px',
              height: '38px',
              borderRadius: '50%',
              border: '1px solid var(--toca-civic-border)',
              backgroundColor: 'var(--toca-civic-bg)',
              color: 'var(--toca-civic-text)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <Share2 size={17} />
          </button>
        }
      />

      <article className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div
          style={{
            backgroundColor: 'var(--toca-civic-surface)',
            border: '1px solid var(--toca-civic-border)',
            borderRadius: 'var(--toca-radius-xl)',
            padding: '18px',
            boxShadow: 'var(--toca-shadow-xs)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
            <Badge variant="civic" icon={<Landmark size={11} />}>
              {post.department}
            </Badge>
            <Badge variant="default">{post.category}</Badge>
            {post.isDemo && <Badge variant="demo">Exemplo demonstrativo</Badge>}
          </div>

          <h2
            style={{
              margin: 0,
              fontSize: 'var(--toca-text-xl)',
              fontWeight: 700,
              lineHeight: 1.28,
              letterSpacing: '-0.02em',
              color: 'var(--toca-text-primary)',
            }}
          >
            {post.title}
          </h2>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: 'var(--toca-text-xs)', color: 'var(--toca-text-secondary)' }}>
            <Calendar size={14} color="var(--toca-civic-text)" />
            <span>Publicado: {post.publishedAtLabel}</span>
          </div>

          {post.coverImage && (
            <img
              src={post.coverImage}
              alt={post.title}
              style={{
                width: '100%',
                height: '196px',
                objectFit: 'cover',
                borderRadius: 'var(--toca-radius-lg)',
              }}
            />
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {post.content.map((paragraph, idx) => (
              <p
                key={idx}
                style={{
                  margin: 0,
                  fontSize: 'var(--toca-text-base)',
                  color: 'var(--toca-text-primary)',
                  lineHeight: 1.68,
                }}
              >
                {paragraph}
              </p>
            ))}
          </div>

          {post.attachments && post.attachments.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '8px', borderTop: '1px solid var(--toca-civic-border)' }}>
              <h3 style={{ margin: 0, fontSize: 'var(--toca-text-sm)', fontWeight: 700, color: 'var(--toca-civic-text)' }}>
                Links e anexos
              </h3>
              {post.attachments.map((att) => (
                <Button
                  key={att.label}
                  variant="secondary"
                  fullWidth
                  rightIcon={<ExternalLink size={15} />}
                  onClick={() => openExternalUrl(att.url)}
                >
                  {att.label}
                </Button>
              ))}
            </div>
          )}
        </div>

        <Button variant="tertiary" fullWidth leftIcon={<Share2 size={16} />} onClick={handleShare}>
          Compartilhar comunicado
        </Button>
      </article>
    </div>
  );
};
