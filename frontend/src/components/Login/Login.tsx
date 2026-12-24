import React, { useState } from 'react';
import './Login.css';
import { assets } from '../../assets/assets';
import { auth, googleProvider, facebookProvider } from '../../firebase';
import { useNavigate } from 'react-router-dom';
import type { FirebaseError } from 'firebase/app';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';

const API_BASE_URL = 'http://localhost:5000';

type AuthMode = 'Login' | 'Sign Up';

interface PopupState {
  show: boolean;
  message: string;
}

const isFirebaseError = (error: unknown): error is FirebaseError => {
  return typeof error === 'object' && error !== null && 'code' in error;
};

const Login: React.FC = () => {
  const [currState, setCurrState] = useState<AuthMode>('Login');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [popup, setPopup] = useState<PopupState>({ show: false, message: '' });

  const navigate = useNavigate();

  const triggerPopup = (msg: string): void => {
    setPopup({ show: true, message: msg });
    window.setTimeout(() => setPopup({ show: false, message: '' }), 3000);
  };

  const syncProfileToBackend = async (userId: string, displayName: string): Promise<void> => {
    try {
      const formData = new FormData();
      formData.append('display_name', displayName);

      await fetch(`${API_BASE_URL}/api/profile`, {
        method: 'PUT',
        headers: { 'X-User-ID': userId },
        body: formData,
      });
    } catch (err: unknown) {
      console.error('Failed to sync profile to backend:', err);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    try {
      let userId: string;
      if (currState === 'Sign Up') {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        userId = user.uid;

        if (name.trim()) {
          await updateProfile(user, { displayName: name.trim() });
          await syncProfileToBackend(userId, name.trim());
        }

        triggerPopup('Account created successfully!');
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        userId = userCredential.user.uid;
        triggerPopup('Welcome back!');
      }

      localStorage.setItem('user_id', userId);
      window.setTimeout(() => navigate('/main'), 1500);
    } catch (error: unknown) {
      const code = isFirebaseError(error) ? error.code : undefined;
      const message =
        error instanceof Error ? error.message : 'Authentication failed. Please try again.';

      console.error('Auth Error Code:', code);
      if (code === 'auth/wrong-password') {
        triggerPopup('Check the password');
      } else if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
        triggerPopup('Account not found. Please sign up.');
      } else {
        triggerPopup(message);
      }
    }
  };

  const handleFacebookLogin = async (): Promise<void> => {
    try {
      const res = await signInWithPopup(auth, facebookProvider);
      if (res.user) {
        localStorage.setItem('user_id', res.user.uid);
        if (res.user.displayName) {
          await syncProfileToBackend(res.user.uid, res.user.displayName);
        }
      }
      triggerPopup('Logged in with Facebook');
      window.setTimeout(() => navigate('/main'), 1500);
    } catch (error: unknown) {
      console.error(error);
    }
  };

  const handleGoogleLogin = async (): Promise<void> => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      if (res.user) {
        localStorage.setItem('user_id', res.user.uid);
        if (res.user.displayName) {
          await syncProfileToBackend(res.user.uid, res.user.displayName);
        }
      }
      triggerPopup('Logged in with Google');
      window.setTimeout(() => navigate('/main'), 1500);
    } catch (error: unknown) {
      console.error(error);
    }
  };

  return (
    <div className="login-page">
      {popup.show && (
        <div className="custom-popup">
          <p>{popup.message}</p>
        </div>
      )}

      <form className="login-container" onSubmit={handleEmailAuth}>
        <div className="login-brand" onClick={() => navigate('/')}>
          <span className="brand-wordmark">Stylevault</span>
          <img src={assets.site} alt="Stylevault Logo" className="login-logo-icon" />
        </div>

        <div className="login-title">
          <h2>{currState}</h2>
        </div>

        <div className="login-inputs">
          {currState === 'Sign Up' && (
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
              required
            />
          )}
          <input
            type="email"
            placeholder="Your email"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="btn">
          {currState === 'Sign Up' ? 'Create account' : 'Login'}
        </button>

        <div className="social-login-separator">
          <hr /> <span>or</span> <hr />
        </div>

        <div className="social-login-options">
          <button type="button" className="social-btn" onClick={handleGoogleLogin}>
            <img src={assets.google} alt="Google" />
          </button>
          <button type="button" className="social-btn" onClick={handleFacebookLogin}>
            <img src={assets.facebook} alt="Facebook" />
          </button>
        </div>

        {currState === 'Login' ? (
          <p>
            New to Stylevault?{' '}
            <span onClick={() => setCurrState('Sign Up')}>Create account</span>
          </p>
        ) : (
          <p>
            Already have an account?{' '}
            <span onClick={() => setCurrState('Login')}>Login here</span>
          </p>
        )}
      </form>
    </div>
  );
};

export default Login;