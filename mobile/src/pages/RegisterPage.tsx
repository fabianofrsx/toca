import React, { useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Phone, ShieldCheck, User } from 'lucide-react';
import { Button, InputField, useToast } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';
import { useAuth } from '../hooks/useAuth';
import { useFavorites } from '../hooks/useFavorites';

export const RegisterPage: React.FC = () => {
  const history = useHistory();
  const { register } = useAuth();
  const { favorites } = useFavorites();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!acceptedTerms) {
      setError('Aceite os Termos de Uso e a Política de Privacidade para criar sua conta.');
      return;
    }

    const result = register({ name, email, password, phone });
    if (!result.ok) {
      setError(result.error || 'Não foi possível concluir o cadastro.');
      return;
    }

    showToast(
      favorites.length > 0
        ? `Conta criada! ${favorites.length} favorito(s) preservados para sincronização.`
        : 'Conta criada com sucesso!',
      'success'
    );
    history.replace('/tabs/perfil');
  };

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '40px' }}>
      <PageHeader
        title="Criar conta"
        subtitle="Cadastro rápido — não exigimos CPF"
        showBack
      />

      <div className="toca-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 'var(--toca-radius-md)',
            backgroundColor: 'var(--toca-accent-soft)',
            border: '1px solid var(--toca-accent-border)',
            display: 'flex',
            gap: '10px',
            alignItems: 'flex-start',
            fontSize: 'var(--toca-text-xs)',
            color: 'var(--toca-text-primary)',
            lineHeight: 1.5,
          }}
        >
          <ShieldCheck size={18} color="var(--toca-accent)" style={{ flexShrink: 0, marginTop: '1px' }} />
          <span>
            <strong>Modo demonstração local:</strong> nesta etapa do MVP, o cadastro é armazenado localmente no dispositivo e será sincronizado com a API na Etapa 5.
          </span>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          style={{
            backgroundColor: 'var(--toca-surface)',
            borderRadius: 'var(--toca-radius-xl)',
            padding: '20px 18px',
            boxShadow: 'var(--toca-shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          <InputField
            label="Nome"
            placeholder="Como você gostaria de ser chamado"
            value={name}
            onChange={(e) => setName(e.target.value)}
            leftIcon={<User size={17} />}
            autoComplete="name"
            required
          />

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
            label="Telefone (opcional)"
            type="tel"
            placeholder="(82) 99999-0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            leftIcon={<Phone size={17} />}
            autoComplete="tel"
            helperText="Opcional. Não solicitamos CPF no cadastro do cidadão."
          />

          <InputField
            label="Senha"
            type={showPassword ? 'text' : 'password'}
            placeholder="Mínimo de 6 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock size={17} />}
            autoComplete="new-password"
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

          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '10px',
              fontSize: 'var(--toca-text-xs)',
              color: 'var(--toca-text-secondary)',
              lineHeight: 1.5,
              cursor: 'pointer',
              marginTop: '2px',
            }}
          >
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              style={{ marginTop: '3px', width: '16px', height: '16px', accentColor: 'var(--toca-accent)' }}
            />
            <span>
              Li e concordo com os{' '}
              <Link to="/termos" style={{ color: 'var(--toca-accent)', fontWeight: 600 }}>
                Termos de Uso
              </Link>{' '}
              e a{' '}
              <Link to="/privacidade" style={{ color: 'var(--toca-accent)', fontWeight: 600 }}>
                Política de Privacidade
              </Link>
              .
            </span>
          </label>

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
            Criar conta gratuita
          </Button>
        </form>

        <p
          style={{
            margin: 0,
            textAlign: 'center',
            fontSize: 'var(--toca-text-sm)',
            color: 'var(--toca-text-secondary)',
          }}
        >
          Já tem conta?{' '}
          <Link to="/login" style={{ color: 'var(--toca-accent)', fontWeight: 700 }}>
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
};
