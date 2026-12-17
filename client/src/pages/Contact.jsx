import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon.jsx';
import { CONTACT } from '../config/site.js';
import { useToast } from '../context/ToastContext.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

/** Contact info + a simple form that opens the visitor's email app. */
export function Contact() {
  usePageTitle('Contact Us');
  const { addToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (form.name.trim().length < 2) return setError('Please enter your name');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError('Please enter a valid email');
    if (form.message.trim().length < 10) return setError('Please write a message of at least 10 characters');

    const subject = encodeURIComponent(`Website enquiry from ${form.name.trim()}`);
    const body = encodeURIComponent(`${form.message.trim()}\n\n— ${form.name.trim()} (${form.email.trim()})`);
    window.location.href = `mailto:${CONTACT.email}?subject=${subject}&body=${body}`;
    addToast('Opening your email app...', 'info');
  }

  return (
    <div className="container page">
      <header className="page-header">
        <div>
          <p className="page-header__eyebrow">We're here to help</p>
          <h1>Contact Us</h1>
          <p className="page-header__text">
            Questions about an order or feedback for the team? Reach out.
          </p>
        </div>
      </header>

      <div className="contact-layout">
        <div className="contact-info">
          <article className="panel contact-card">
            <span className="contact-card__icon">
              <Icon name="phone" size={22} />
            </span>
            <div>
              <h2>Helpline</h2>
              <a href={`tel:${CONTACT.helpline}`}>{CONTACT.helpline}</a>
            </div>
          </article>
          <article className="panel contact-card">
            <span className="contact-card__icon">
              <Icon name="clock" size={22} />
            </span>
            <div>
              <h2>Opening Hours</h2>
              <p>{CONTACT.hours}</p>
            </div>
          </article>
          <article className="panel contact-card">
            <span className="contact-card__icon">
              <Icon name="mapPin" size={22} />
            </span>
            <div>
              <h2>Head Office</h2>
              <p>{CONTACT.address}</p>
            </div>
          </article>
          <article className="panel contact-card">
            <span className="contact-card__icon">
              <Icon name="bag" size={22} />
            </span>
            <div>
              <h2>Order Help</h2>
              <p>
                Already ordered? <Link to="/track">Track your order</Link> or check{' '}
                <Link to="/account">My Account</Link>.
              </p>
            </div>
          </article>
        </div>

        <section className="panel contact-form-panel">
          <h2 className="panel__title">Send us a message</h2>
          <p className="muted-text">
            This form opens your email app with the message ready to send to {CONTACT.email}.
          </p>
          {error && (
            <div className="alert alert--error" role="alert">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="contact-name">Your name</label>
                <input
                  id="contact-name"
                  type="text"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Ahmed Khan"
                  autoComplete="name"
                />
              </div>
              <div className="field">
                <label htmlFor="contact-email">Email address</label>
                <input
                  id="contact-email"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm({ ...form, email: event.target.value })}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                rows="5"
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
                placeholder="How can we help?"
              />
            </div>
            <button type="submit" className="btn btn--primary btn--lg">
              Open Email App
              <Icon name="arrowRight" size={18} />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
