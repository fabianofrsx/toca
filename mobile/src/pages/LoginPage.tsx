import React, { useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { Button, InputField, useToast } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { useAuth } from '../hooks/useAuth';

export const LoginPage: React.FC = () => {
  const history = useHistory();
  const { login } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error || 'Não foi possível entrar.');
      return;
    }
    showToast('Bem-vindo de volta!', 'success');
    history.replace('/tabs/perfil');
  };

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '40px' }}>
      <PageHeader title="Entrar" subtitle="Acesse sua conta para sincronizar favoritos" showBack />

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <form
          onSubmit={handleSubmit}
          noValidate
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <InputField
            label="E-mail"
            type="email"
            placeholder="seuemail@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail size={17} />}
            autoComplete="email"
            required
          />

          <InputField
            label="Senha"
            type={showPassword ? 'text' : 'password'}
            placeholder="Digite sua senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock size={17} />}
            autoComplete="current-password"
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--toca-text-secondary)',
                  display: 'flex',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            }
            required
          />

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Link
              to="/recuperar-senha"
              style={{
                fontSize: 'var(--toca-text-xs)',
                fontWeight: 600,
                color: 'var(--toca-accent)',
              }}
            >
              Esqueci minha senha
            </Link>
          </div>

          {error && (
            <div
              role="alert"
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--toca-radius-sm)',
                backgroundColor: 'var(--toca-error-soft)',
                color: 'var(--toca-error)',
                fontSize: 'var(--toca-text-xs)',
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" fullWidth>
            Entrar
          </Button>
        </form>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: 'var(--toca-text-sm)', color: 'var(--toca-text-secondary)' }}>
            Ainda não tem conta?{' '}
            <Link to="/cadastro" style={{ color: 'var(--toca-accent)', fontWeight: 700 }}>
              Criar conta
            </Link>
          </p>
          <Button variant="tertiary" fullWidth onClick={() => history.replace('/tabs/inicio')}>
            Continuar explorando sem conta
          </Button>
        </div>
      </div>
    </div>
  );
};
