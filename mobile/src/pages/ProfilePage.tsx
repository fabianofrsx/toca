import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import {
  Bell,
  FileText,
  Heart,
  LogIn,
  LogOut,
  Settings,
  ShieldCheck,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  ConfirmDialog,
  MenuItem,
  MenuList,
  useToast,
} from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { useAuth } from '../hooks/useAuth';
import { useFavorites } from '../hooks/useFavorites';

export const ProfilePage: React.FC = () => {
  const history = useHistory();
  const { user, isAuthenticated, logout, deleteAccount } = useAuth();
  const { favorites } = useFavorites();
  const { showToast } = useToast();

  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  return (
    <main className="toca-page-scroll">
      <PageHeader title="Perfil" subtitle="Sua experiência personalizada na cidade" />

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        {/* Account Card */}
        <section
          style={{
            backgroundColor: 'var(--toca-surface)',
            borderRadius: 'var(--toca-radius-xl)',
            padding: '18px',
            boxShadow: 'var(--toca-shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <Avatar
              name={isAuthenticated && user ? user.name : 'Visitante'}
              size="lg"
              badgeDot={isAuthenticated}
            />
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, fontSize: 'var(--toca-text-lg)', fontWeight: 700 }}>
                  {isAuthenticated && user ? user.name : 'Modo Visitante'}
                </h2>
                <Badge variant={isAuthenticated ? 'accent' : 'success'}>
                  {isAuthenticated ? 'Conta ativa' : 'Acesso livre'}
                </Badge>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: 'var(--toca-text-xs)', color: 'var(--toca-text-secondary)' }}>
                {isAuthenticated && user
                  ? `${user.email}${user.phone ? ` · ${user.phone}` : ''}`
                  : 'Explore a cidade sem cadastro. Crie uma conta quando quiser sincronizar seus favoritos.'}
              </p>
            </div>
          </div>

          {!isAuthenticated ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <Button
                variant="primary"
                leftIcon={<UserPlus size={16} />}
                onClick={() => history.push('/cadastro')}
              >
                Criar conta
              </Button>
              <Button
                variant="secondary"
                leftIcon={<LogIn size={16} />}
                onClick={() => history.push('/login')}
              >
                Entrar
              </Button>
            </div>
          ) : (
            <Button
              variant="secondary"
              fullWidth
              leftIcon={<Settings size={16} />}
              onClick={() => history.push('/configuracoes')}
            >
              Editar perfil e preferências
            </Button>
          )}
        </section>

        <MenuList title="Minha conta">
          <MenuItem
            icon={<Heart size={18} />}
            label="Favoritos"
            description={
              isAuthenticated
                ? `${favorites.length} item(ns) prontos para sincronização`
                : `${favorites.length} item(ns) salvos neste dispositivo`
            }
            onClick={() => history.push('/tabs/favoritos')}
          />
          <MenuItem
            icon={<Bell size={18} />}
            label="Notificações"
            description="Central de comunicados e avisos da cidade"
            onClick={() => history.push('/notificacoes')}
          />
          <MenuItem
            icon={<Settings size={18} />}
            label="Configurações"
            description="Preferências de notificações e do perfil"
            onClick={() => history.push('/configuracoes')}
          />
        </MenuList>

        <MenuList title="Transparência e LGPD">
          <MenuItem
            icon={<ShieldCheck size={18} />}
            label="Política de Privacidade"
            description="Como protegemos seus dados (sem CPF obrigatório)"
            onClick={() => history.push('/privacidade')}
          />
          <MenuItem
            icon={<FileText size={18} />}
            label="Termos de Uso"
            description="Regras de uso do aplicativo municipal"
            onClick={() => history.push('/termos')}
          />
          {isAuthenticated && (
            <>
              <MenuItem
                icon={<LogOut size={18} />}
                label="Sair da conta"
                description="Continuar no modo visitante"
                onClick={() => setShowLogoutDialog(true)}
              />
              <MenuItem
                icon={<Trash2 size={18} />}
                label="Excluir conta"
                description="Remover cadastro permanentemente (LGPD)"
                danger
                onClick={() => setShowDeleteDialog(true)}
              />
            </>
          )}
        </MenuList>
      </div>

      <ConfirmDialog
        open={showLogoutDialog}
        title="Sair da conta?"
        description="Você poderá continuar usando o aplicativo no modo visitante e entrar novamente quando desejar."
        confirmLabel="Sair"
        onCancel={() => setShowLogoutDialog(false)}
        onConfirm={() => {
          logout();
          setShowLogoutDialog(false);
          showToast('Você saiu da sua conta', 'info');
        }}
      />

      <ConfirmDialog
        open={showDeleteDialog}
        title="Excluir conta permanentemente?"
        description="Seus dados cadastrais serão removidos conforme a LGPD. Essa ação não pode ser desfeita."
        confirmLabel="Excluir conta"
        destructive
        onCancel={() => setShowDeleteDialog(false)}
        onConfirm={() => {
          deleteAccount();
          setShowDeleteDialog(false);
          showToast('Conta excluída com sucesso', 'info');
        }}
      />
    </main>
  );
};
