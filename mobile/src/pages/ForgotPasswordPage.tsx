import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { CheckCircle2, Mail } from 'lucide-react';
import { Button, InputField } from '../components/ui';
import { PageHeader } from '../components/ui/PageHeader';

export const ForgotPasswordPage: React.FC = () => {
  const history = useHistory();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setError('Informe um endereço de e-mail válido.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="toca-app-shell" style={{ paddingBottom: '40px' }}>
      <PageHeader
        title="Recuperar senha"
        subtitle="Informe o e-mail cadastrado na sua conta"
        showBack
      />

      <div className="toca-container">
        {submitted ? (
          <section
            className="toca-animate-in"
            style={{
              backgroundColor: 'var(--toca-surface)',
              borderRadius: 'var(--toca-radius-xl)',
              padding: '28px 20px',
              boxShadow: 'var(--toca-shadow-sm)',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '18px',
                backgroundColor: 'var(--toca-success-soft)',
                color: 'var(--toca-success)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle2 size={28} />
            </div>
            <h2 style={{ margin: 0, fontSize: 'var(--toca-text-lg)', fontWeight: 700 }}>
              Solicitação registrada
            </h2>
            <p style={{ margin: 0, fontSize: 'var(--toca-text-sm)', color: 'var(--toca-text-secondary)', lineHeight: 1.55 }}>
              Em ambiente conectado ao servidor (Etapa 5), enviaremos as instruções de redefinição para <strong>{email}</strong> caso o endereço esteja cadastrado.
            </p>
            <Button variant="primary" fullWidth onClick={() => history.replace('/login')}>
              Voltar para o login
            </Button>
          </section>
        ) : (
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
            <p style={{ margin: 0, fontSize: 'var(--toca-text-sm)', color: 'var(--toca-text-secondary)', lineHeight: 1.55 }}>
              Digite o e-mail associado à sua conta para receber um link seguro de recuperação de senha.
            </p>
            <InputField
              label="E-mail"
              type="email"
              placeholder="seuemail@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail size={17} />}
              error={error}
              required
            />
            <Button type="submit" variant="primary" size="lg" fullWidth>
              Enviar instruções
            </Button>
          </form>
        )}
      </div>
    </div>
  );
};
