import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TextField, Button, Typography, Divider, InputAdornment } from '@mui/material';
import { EmailOutlined, LockOutlined, Google, LoginOutlined } from '@mui/icons-material';
import { auth, googleProvider } from "./firebase";
import { signInWithEmailAndPassword, signInWithPopup } from "firebase/auth";
import './App.css';

export default function LoginPage() {
  const navigate = useNavigate();
  const [, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogin = async () => {
  setError(false);
  setErrorMessage("");
  setLoading(true);

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // PRÜFUNG: Ist die E-Mail verifiziert?
    if (!user.emailVerified) {
      // User ist zwar korrekt eingeloggt, aber noch nicht verifiziert
      setErrorMessage("Deine E-Mail Adresse ist noch nicht verifiziert. Bitte schau in dein Postfach.");
      setError(true);
      
      // WICHTIG: Den User wieder ausloggen, damit er nicht ins Dashboard kommt
      await auth.signOut(); 
      setLoading(false);
      return; 
    }

    // Wenn verifiziert: Ab ins Dashboard
    navigate('/dashboard');
    
  } catch (firebaseError: any) {
    setLoading(false);
    setError(true);
    
    // Standard-Fehlerbehandlung
    if (firebaseError.code === 'auth/invalid-credential') {
      setErrorMessage("E-Mail oder Passwort ist falsch.");
    } else {
      setErrorMessage("Fehler: " + firebaseError.message);
    }
  }
};


  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      // Öffnet das Google-Fenster
      await signInWithPopup(auth, googleProvider);
      // Wenn erfolgreich, ab zum Dashboard
      navigate('/dashboard');
    } catch (error: any) {
      setLoading(false); // WICHTIG: Stoppt das "ewige Laden" bei Fehlern
      console.error("Google Fehler:", error.code);

      if (error.code === 'auth/popup-closed-by-user') {
        alert("Anmeldung abgebrochen. Bitte versuche es erneut.");
      } else {
        alert("Fehler beim Google Login: " + error.message);
      }
    }
  };

  return (
    <div className="auth-page-wrapper">
      <div className="auth-card">
        {/* "INForms" wurde hier entfernt */}

        <Typography variant="body1" color="text.secondary" textAlign="center" sx={{ mb: 4, fontWeight: 500 }}>
          Willkommen beim Management System.
        </Typography>

        <div className="auth-form-container">
          <TextField
            fullWidth
            label="E-Mail Adresse"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError(false); // Fehler verschwindet beim Tippen
            }}
            error={error} // Wird rot, wenn error true ist
            InputProps={{
              startAdornment: <InputAdornment position="start"><EmailOutlined color={error ? "error" : "action"} /></InputAdornment>,
            }}
          />

          <TextField
            fullWidth
            type="password"
            label="Passwort"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (error) setError(false);
            }}
            error={error} // Wird ebenfalls rot
            helperText={error ? errorMessage : ""} // Hier erscheint die Nachricht unter dem Feld
            InputProps={{
              startAdornment: <InputAdornment position="start"><LockOutlined color={error ? "error" : "action"} /></InputAdornment>,
            }}
          />
          <Button
            variant="contained"
            fullWidth
            size="large"
            startIcon={<LoginOutlined />}
            onClick={handleLogin}
            sx={{ py: 1.5, textTransform: 'none', fontWeight: 'bold', borderRadius: 2 }}
          >
            Einloggen
          </Button>

          <Divider sx={{ my: 1 }}>
            <Typography variant="caption" color="text.secondary">ODER</Typography>
          </Divider>

          <Button
            variant="outlined"
            fullWidth
            size="large"
            startIcon={<Google />}
            // Diese Zeile löst die Warnung und aktiviert den Button
            onClick={handleGoogleLogin}
            className="auth-button-primary"
          >
            Mit Google anmelden
          </Button>

          <Button
            variant="text"
            fullWidth
            onClick={() => navigate('/register')}
            sx={{ mt: 1, textTransform: 'none', fontWeight: 600 }}
          >
            Neuen Account erstellen
          </Button>
        </div>
      </div>
    </div>
  );
}