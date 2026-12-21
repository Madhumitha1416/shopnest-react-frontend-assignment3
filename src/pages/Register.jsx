import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/normalize';

export default function Register() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  if (isAuthenticated && !loading) return <Navigate to={from} replace />;

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const found = {};
    if (form.name.trim().length < 2) found.name = 'Enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) found.email = 'Enter a valid email address.';
    if (form.password.length < 6) found.password = 'Use at least 6 characters.';
    setErrors(found);
    setApiError('');
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      navigate(from, { replace: true });
    } catch (err) {
      setApiError(getErrorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="container page narrow">
      <form className="form card" onSubmit={onSubmit} noValidate>
        <h1>Create your account</h1>
        <label className="field">
          Name
          <input name="name" autoComplete="name" value={form.name} onChange={onChange} aria-invalid={Boolean(errors.name)} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </label>
        <label className="field">
          Email
          <input name="email" type="email" autoComplete="email" value={form.email} onChange={onChange} aria-invalid={Boolean(errors.email)} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </label>
        <label className="field">
          Password
          <input name="password" type="password" autoComplete="new-password" value={form.password} onChange={onChange} aria-invalid={Boolean(errors.password)} />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </label>
        {apiError && <p className="alert alert-error" role="alert">{apiError}</p>}
        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? 'Creating account…' : 'Sign up'}
        </button>
        <p className="muted center">Already registered? <Link to="/login" state={{ from }} className="text-link">Log in</Link></p>
      </form>
    </div>
  );
}
