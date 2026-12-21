import { useState } from 'react';
import { Mail, MapPin } from 'lucide-react';

const initial = { name: '', email: '', message: '' };
const MESSAGES_KEY = 'shopnest_contact_messages';

function validate({ name, email, message }) {
  const errors = {};
  if (name.trim().length < 2) errors.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) errors.email = 'Please enter a valid email address.';
  if (message.trim().length < 10) errors.message = 'Your message should be at least 10 characters.';
  return errors;
}

export default function Contact() {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', text }

  const onChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    setStatus(null);
    if (Object.keys(found).length) return;

    // The ShopNest backend has no contact endpoint, so the message is kept in this browser only.
    try {
      const saved = JSON.parse(localStorage.getItem(MESSAGES_KEY) || '[]');
      saved.push({ ...form, sentAt: new Date().toISOString() });
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(saved));
      setStatus({ type: 'success', text: `Thanks, ${form.name.trim()}. Your message is saved in this browser. This demo form doesn’t send email.` });
      setForm(initial);
    } catch {
      setStatus({ type: 'error', text: 'We couldn’t save your message. Please try again.' });
    }
  };

  return (
    <div className="container page">
      <div className="page-head"><h1>Contact us</h1></div>
      <div className="contact">
        <div className="contact-info">
          <p>Questions about an order or a product? Send a note and we’ll point you the right way.</p>
          <p className="icon-row"><Mail size={18} aria-hidden="true" /> support@shopnest.example</p>
          <p className="icon-row"><MapPin size={18} aria-hidden="true" /> Chennai, Tamil Nadu</p>
        </div>

        <form className="form card" onSubmit={onSubmit} noValidate>
          {[
            ['name', 'Name', 'text', 'name'],
            ['email', 'Email', 'email', 'email'],
          ].map(([name, label, type, auto]) => (
            <label key={name} className="field">
              {label}
              <input name={name} type={type} value={form[name]} onChange={onChange} autoComplete={auto} aria-invalid={Boolean(errors[name])} />
              {errors[name] && <span className="field-error">{errors[name]}</span>}
            </label>
          ))}
          <label className="field">
            Message
            <textarea name="message" rows="5" value={form.message} onChange={onChange} aria-invalid={Boolean(errors.message)} />
            {errors.message && <span className="field-error">{errors.message}</span>}
          </label>
          {status && <p className={`alert alert-${status.type}`} role={status.type === 'error' ? 'alert' : 'status'}>{status.text}</p>}
          <button type="submit" className="btn btn-primary">Send message</button>
        </form>
      </div>
    </div>
  );
}
