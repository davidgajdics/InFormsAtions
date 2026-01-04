import React, { useState } from 'react';
import { 
  TextField, 
  Button, 
  Typography, 
  Box, 
  InputAdornment, 
  CircularProgress 
} from '@mui/material';
import { EmailOutlined, LockOutlined } from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from 'firebase/auth';
import { auth } from './firebase';

export default function Register() {
  const navigate = useNavigate();

  // States für Namen
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  
  // States für Login-Daten
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Status States
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);
    setErrorMessage("");

    // 1. Validierung
    if (!firstName || !lastName) {
      setError(true);
      setErrorMessage("Bitte gib deinen vollständigen Namen an.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError(true);
      setErrorMessage("Ungültiges E-Mail Format.");
      return;
    }

    if (password.length < 6) {
      setError(true);
      setErrorMessage("Passwort muss mindestens 6 Zeichen lang sein.");
      return;
    }

    if (password !== confirmPassword) {
      setError(true);
      setErrorMessage("Die Passwörter stimmen nicht überein.");
      return;
    }

    setLoading(true);

    try {
      // 2. User erstellen
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // 3. Namen im Profil speichern (Kostet keinen Datenbank-Traffic!)
      await updateProfile(userCredential.user, {
        displayName: `${firstName} ${lastName}`
      });

      // 4. Verifizierung senden
      await sendEmailVerification(userCredential.user);
      
      setLoading(false);
      alert("Erfolgreich! Bitte bestätige die E-Mail in deinem Postfach.");
      navigate('/');
      
    } catch (firebaseError: any) {
      setLoading(false);
      setError(true);
      if (firebaseError.code === 'auth/email-already-in-use') {
        setErrorMessage("Diese E-Mail wird bereits verwendet.");
      } else {
        setErrorMessage(firebaseError.message);
      }
    }
  };

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', bgcolor: '#f5f5f5', p: 2 }}>
      <Box sx={{ p: 4, bgcolor: 'white', borderRadius: 2, boxShadow: 3, width: '100%', maxWidth: 450 }}>
        
        <Typography variant="h4" align="center" gutterBottom sx={{ fontWeight: 'bold', color: '#1976d2' }}>
          Konto erstellen
        </Typography>

        <form onSubmit={handleRegister}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            
            {/* Vor- und Nachname in einer Zeile */}
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Vorname"
                fullWidth
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <TextField
                label="Nachname"
                fullWidth
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </Box>

            <TextField
              label="E-Mail"
              fullWidth
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={error && errorMessage.includes("E-Mail")}
              InputProps={{
                startAdornment: <InputAdornment position="start"><EmailOutlined /></InputAdornment>,
              }}
            />

            <TextField
              label="Passwort"
              type="password"
              fullWidth
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={error && errorMessage.includes("Passwort")}
              InputProps={{
                startAdornment: <InputAdornment position="start"><LockOutlined /></InputAdornment>,
              }}
            />

            <TextField
              label="Passwort wiederholen"
              type="password"
              fullWidth
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              error={error && errorMessage.includes("überein")}
              helperText={error ? errorMessage : ""}
              InputProps={{
                startAdornment: <InputAdornment position="start"><LockOutlined /></InputAdornment>,
              }}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={loading}
              sx={{ py: 1.5, mt: 1 }}
            >
              {loading ? <CircularProgress size={24} /> : "Registrieren"}
            </Button>
          </Box>
        </form>

        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Typography variant="body2">
            Bereits ein Konto? <Link to="/" style={{ color: '#1976d2', textDecoration: 'none' }}>Login</Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}