
import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  LockKeyhole,
  Mail,
  UserRound,
} from 'lucide-react';

import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { motion, useReducedMotion } from 'motion/react';

type AuthMode = 'login' | 'register' | 'recovery' | 'update-password';

export function AuthScreen() {
  const reduceMotion = useReducedMotion();
  const {
    recoveryPending,
    clearRecoveryPending,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>(
    recoveryPending ? 'update-password' : 'login'
  );

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [invitationCode, setInvitationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (recoveryPending) {
      setMode('update-password');
      setMessage('');
      setError('');
    }
  }, [recoveryPending]);

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError('');
    setMessage('');
    setPassword('');
    setConfirmPassword('');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setMessage('');
    setError('');

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();
    const cleanInvitationCode = invitationCode.trim();

    if (mode === 'register' && cleanName.length < 2) {
      setError('Escribe tu nombre para continuar.');
      return;
    }

    if (mode === 'register' && !cleanInvitationCode) {
      setError('Introduce tu código de invitación para continuar.');
      return;
    }

    if (mode === 'recovery' && !cleanEmail) {
      setError('Escribe tu correo electrónico.');
      return;
    }

    if (
      mode === 'update-password' ||
      mode === 'register' ||
      mode === 'login'
    ) {
      if (password.length < 8) {
        setError('La contraseña debe tener al menos 8 caracteres.');
        return;
      }
    }

    if (mode === 'update-password' && password !== confirmPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'register') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: cleanName,
              invitation_code: cleanInvitationCode,
            },
            emailRedirectTo: window.location.origin,
          },
        });

        if (signUpError) throw signUpError;

        if (data.session) {
          setMessage('Tu cuenta se ha creado correctamente.');
        } else {
          setMessage(
            'Te enviamos un correo para confirmar tu cuenta. Revisa tu bandeja de entrada.'
          );
        }
      } else if (mode === 'login') {
        const { error: signInError } =
          await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password,
          });

        if (signInError) throw signInError;
      } else if (mode === 'recovery') {
        const { error: recoveryError } =
          await supabase.auth.resetPasswordForEmail(cleanEmail, {
            redirectTo: `${window.location.origin}/login?flow=recovery`,
          });

        if (recoveryError) throw recoveryError;

        setMessage(
          'Si existe una cuenta con ese correo, recibirás un enlace para restablecer tu contraseña.'
        );
      } else if (mode === 'update-password') {
        const { error: updateError } = await supabase.auth.updateUser({
          password,
        });

        if (updateError) throw updateError;

        setPassword('');
        setConfirmPassword('');

        setMessage(
          'Tu contraseña se actualizó correctamente. Ya puedes iniciar sesión con tu nueva contraseña.'
        );
      }
    } catch (err) {
      console.error('Error en la autenticación:', err);

      const errorMessage =
        err instanceof Error ? err.message : '';

      if (errorMessage.toLowerCase().includes('invalid login credentials')) {
        setError('El correo o la contraseña no son correctos.');
      } else if (errorMessage.toLowerCase().includes('email not confirmed')) {
        setError('Debes confirmar tu correo electrónico antes de iniciar sesión.');
      } else if (errorMessage.toLowerCase().includes('user already registered')) {
        setError('Ya existe una cuenta registrada con ese correo.');
      } else if (
        errorMessage.toLowerCase().includes('invitación') ||
        errorMessage.toLowerCase().includes('invitation')
      ) {
        setError(errorMessage);
      } else if (errorMessage.toLowerCase().includes('password')) {
        setError(
          'No se pudo actualizar la contraseña. Comprueba que cumple los requisitos.'
        );
      } else {
        setError(
          'No se pudo completar la operación. Verifica los datos e inténtalo nuevamente.'
        );
      }
    } finally {
      setLoading(false);
    }
  }

  const heading = {
    login: 'Qué bueno tenerte aquí',
    register: 'Comienza tu camino',
    recovery: 'Recupera tu acceso',
    'update-password': 'Crea una nueva contraseña',
  }[mode];

  const description = {
    login: 'Inicia sesión para continuar con Ánimo Diario.',
    register: 'Crea tu cuenta y encuentra un espacio para conectar contigo.',
    recovery: 'Te enviaremos un enlace para recuperar el acceso a tu cuenta.',
    'update-password': 'Elige una nueva contraseña para proteger tu cuenta.',
  }[mode];

  return (
    <section className="auth-layout screen-enter">
      <motion.div
        className="auth-card"
        initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.98 }}
        animate={reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          key={mode}
          className="auth-heading"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
        >
          <div className="auth-symbol">
            <LockKeyhole aria-hidden="true" />
          </div>

          <h1 className="auth-title">{heading}</h1>

          <p className="auth-description">{description}</p>
        </motion.div>

        <motion.form
          key={`form-${mode}`}
          onSubmit={handleSubmit}
          className="auth-form"
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.04, ease: 'easeOut' }}
        >
          {mode === 'register' && (
            <div className="auth-field">
              <label htmlFor="auth-name">Nombre</label>
              <div className="auth-input-wrap">
                <UserRound aria-hidden="true" />
                <input
                  id="auth-name"
                  type="text"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Tu nombre"
                  autoComplete="name"
                  maxLength={60}
                  required
                />
              </div>
            </div>
          )}

          {mode === 'register' && (
            <div className="auth-field">
              <label htmlFor="auth-invitation">Código de invitación</label>
              <div className="auth-input-wrap">
                <LockKeyhole aria-hidden="true" />
                <input
                  id="auth-invitation"
                  type="text"
                  value={invitationCode}
                  onChange={(event) => setInvitationCode(event.target.value)}
                  placeholder="Introduce tu código"
                  autoComplete="off"
                  spellCheck={false}
                  required
                />
              </div>
            </div>
          )}

          {mode !== 'update-password' && (
            <div className="auth-field">
              <label htmlFor="auth-email">Correo electrónico</label>
              <div className="auth-input-wrap">
                <Mail aria-hidden="true" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="nombre@correo.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>
          )}

          {mode !== 'recovery' && (
            <div className="auth-field">
              <label htmlFor="auth-password">
                {mode === 'update-password'
                  ? 'Nueva contraseña'
                  : 'Contraseña'}
              </label>
              <div className="auth-input-wrap">
                <LockKeyhole aria-hidden="true" />
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Mínimo 8 caracteres"
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  minLength={8}
                  required
                />
              </div>
            </div>
          )}

          {mode === 'update-password' && (
            <div className="auth-field">
              <label htmlFor="auth-confirm-password">
                Confirmar nueva contraseña
              </label>
              <div className="auth-input-wrap">
                <LockKeyhole aria-hidden="true" />
                <input
                  id="auth-confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Repite tu contraseña"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>
            </div>
          )}

          {error && (
            <p className="auth-feedback auth-feedback--error" role="alert">
              {error}
            </p>
          )}

          {message && (
            <p className="auth-feedback auth-feedback--success" role="status">
              {message}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary auth-submit"
            disabled={loading}
          >
            <span>
              {loading
                ? 'Procesando...'
                : {
                    login: 'Iniciar sesión',
                    register: 'Crear mi cuenta',
                    recovery: 'Enviar enlace',
                    'update-password': 'Guardar nueva contraseña',
                  }[mode]}
            </span>

            {!loading && (
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </motion.form>

        <div className="auth-switch">
          {mode === 'login' && (
            <>
              <button type="button" onClick={() => changeMode('recovery')}>
                ¿Olvidaste tu contraseña?
              </button>

              <span>¿Todavía no tienes cuenta?</span>

              <button type="button" onClick={() => changeMode('register')}>
                Crear cuenta
              </button>
            </>
          )}

          {mode === 'register' && (
            <>
              <span>¿Ya tienes una cuenta?</span>
              <button type="button" onClick={() => changeMode('login')}>
                Iniciar sesión
              </button>
            </>
          )}

          {mode === 'recovery' && (
            <button type="button" onClick={() => changeMode('login')}>
              Volver al inicio de sesión
            </button>
          )}

          {mode === 'update-password' && message && (
            <button
              type="button"
              onClick={() => {
                clearRecoveryPending();
                changeMode('login');
              }}
            >
              Ir al inicio de sesión
            </button>
          )}
        </div>
      </motion.div>
    </section>
  );
}
