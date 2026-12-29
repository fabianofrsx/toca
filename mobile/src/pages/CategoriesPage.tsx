import React from 'react';
import { useHistory } from 'react-router-dom';
import {
  Compass,
  GraduationCap,
  HeartPulse,
  MoreHorizontal,
  Pill,
  Scissors,
  Shirt,
  ShoppingBasket,
  Sparkles,
  Utensils,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { useCatalog } from '../hooks/useCatalog';
import { BusinessCategory } from '../types/domain';

interface CategoryTile {
  name: BusinessCategory;
  icon: LucideIcon;
  tintBg: string;
  tintColor: string;
}

export const EXPLORE_CATEGORIES: CategoryTile[] = [
  { name: 'Alimentação', icon: Utensils, tintBg: '#FFF7ED', tintColor: '#EA580C' },
  { name: 'Mercados', icon: ShoppingBasket, tintBg: '#ECFDF5', tintColor: '#16A36A' },
  { name: 'Farmácias', icon: Pill, tintBg: '#FEF2F2', tintColor: '#DC4444' },
  { name: 'Moda', icon: Shirt, tintBg: '#FDF2F8', tintColor: '#DB2777' },
  { name: 'Beleza', icon: Scissors, tintBg: '#FAF5FF', tintColor: '#9333EA' },
  { name: 'Saúde', icon: HeartPulse, tintBg: '#EFF6FF', tintColor: '#2563EB' },
  { name: 'Serviços', icon: Wrench, tintBg: '#F1F5F9', tintColor: '#475569' },
  { name: 'Educação', icon: GraduationCap, tintBg: '#FFFBEB', tintColor: '#D97706' },
  { name: 'Turismo', icon: Compass, tintBg: '#ECFEFF', tintColor: '#0891B2' },
  { name: 'Lazer', icon: Sparkles, tintBg: '#EEF2FF', tintColor: '#4F46E5' },
  { name: 'Outros', icon: MoreHorizontal, tintBg: '#F3F4F6', tintColor: '#6B7280' },
];

export const CategoriesPage: React.FC = () => {
  const history = useHistory();
  const { businesses } = useCatalog();

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '36px' }}>
      <PageHeader
        title="Categorias"
        subtitle="Encontre estabelecimentos e serviços por segmento"
        showBack
      />

      <div
        className="toca-container"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '12px',
          marginTop: '6px',
        }}
      >
        {EXPLORE_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const count = businesses.filter((b) => b.category === cat.name).length;

          return (
            <button
              key={cat.name}
              type="button"
              onClick={() =>
                history.push(`/estabelecimentos?categoria=${encodeURIComponent(cat.name)}`)
              }
              className="toca-pressable"
              style={{
                backgroundColor: 'var(--toca-surface)',
                borderRadius: 'var(--toca-radius-lg)',
                padding: '16px 14px',
                border: '1px solid var(--toca-divider)',
                boxShadow: 'var(--toca-shadow-xs)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                textAlign: 'left',
                cursor: 'pointer',
              }}
            >
              <span
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '14px',
                  backgroundColor: cat.tintBg,
                  color: cat.tintColor,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Icon size={21} />
              </span>
              <div style={{ minWidth: 0 }}>
                <span
                  style={{
                    display: 'block',
                    fontSize: 'var(--toca-text-base)',
                    fontWeight: 700,
                    color: 'var(--toca-text-primary)',
                  }}
                >
                  {cat.name}
                </span>
                <span
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    color: 'var(--toca-text-secondary)',
                    marginTop: '2px',
                  }}
                >
                  {count === 0 ? 'Em breve' : `${count} ${count === 1 ? 'local' : 'locais'}`}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
