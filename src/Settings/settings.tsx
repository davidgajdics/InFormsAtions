import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../firebase';
import { getInitials } from '../until';
import './Settings.css';

// MUI Imports
import { 
  Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, 
  Typography, Divider, AppBar, Toolbar, Avatar, Tooltip, IconButton, 
  Badge, Popover 
} from '@mui/material';

// Icon Imports
import { 
  PersonOutline, 
  LockOutlined, 
  ArrowBackIosNewOutlined, 
  LogoutOutlined, 
  NotificationsOutlined 
} from '@mui/icons-material';

export default function Settings() {
  const navigate = useNavigate();
  
  // States
  const [activeTab, setActiveTab] = useState('profil');
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // States für Popover (Menüs)
  const [anchorElNotify, setAnchorElNotify] = useState<HTMLButtonElement | null>(null);
  const [anchorElUser, setAnchorElUser] = useState<HTMLElement | null>(null);

  // Handler für Popover
  const handleNotifyClick = (event: React.MouseEvent<HTMLButtonElement>) => setAnchorElNotify(event.currentTarget);
  const handleNotifyClose = () => setAnchorElNotify(null);

  const handleUserClick = (event: React.MouseEvent<HTMLElement>) => setAnchorElUser(event.currentTarget);
  const handleUserClose = () => setAnchorElUser(null);

  // Firebase Auth Observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Logout Funktion
  const handleLogout = async () => {
    try {
      await auth.signOut();
      navigate('/');
    } catch (error) {
      console.error("Fehler beim Abmelden:", error);
    }
  };

  if (loading) return null;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>

      {/* 1. BLAUE APPBAR */}
      <AppBar position="fixed" sx={{ bgcolor: '#1976d2', zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            INFormsAtion
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            
            {/* GLOCKE */}
            <Tooltip title="Benachrichtigungen">
              <IconButton onClick={handleNotifyClick} sx={{ color: 'white' }}>
                <Badge badgeContent={2} color="error">
                  <NotificationsOutlined />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* KLICKBARER USER-BEREICH */}
            <Box 
              onClick={handleUserClick} 
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 1.5, 
                cursor: 'pointer',
                padding: '4px 8px',
                borderRadius: '20px',
                transition: 'background-color 0.2s',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
              }}
            >
              <Typography sx={{ color: 'white', fontWeight: 500, display: { xs: 'none', sm: 'block' } }}>
                 {user?.displayName}
              </Typography>
              <Avatar
                src={user?.photoURL || undefined}
                imgProps={{ referrerPolicy: "no-referrer" }}
                sx={{ width: 35, height: 35, border: '2px solid rgba(255,255,255,0.2)' }}
              >
                {getInitials(user?.displayName || "")}
              </Avatar>
            </Box>
          </Box>
        </Toolbar>
      </AppBar>

      {/* 2. USER-MENÜ POPOVER */}
      <Popover
        open={Boolean(anchorElUser)}
        anchorEl={anchorElUser}
        onClose={handleUserClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        PaperProps={{ sx: { width: 220, mt: 1.5, borderRadius: 2, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' } }}
      >
        <Box sx={{ p: 2 }}>
         
          <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 1 }}>
            {user?.email}
          </Typography>
           <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}> Tarif: Home | {user?.displayName}</Typography>
          <Divider sx={{ my: 1 }} />
          <List sx={{ p: 0 }}>
            <ListItem disablePadding>
              <ListItemButton onClick={handleLogout} sx={{ borderRadius: 1, color: '#d32f2f' }}>
                <ListItemIcon sx={{ minWidth: 35, color: '#d32f2f' }}>
                  <LogoutOutlined fontSize="small" />
                </ListItemIcon>
                <ListItemText primary="Abmelden" primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }} />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>
      </Popover>

      {/* 3. BENACHRICHTIGUNGEN POPOVER */}
      <Popover
        open={Boolean(anchorElNotify)}
        anchorEl={anchorElNotify}
        onClose={handleNotifyClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Box sx={{ width: 300, p: 2 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>Benachrichtigungen</Typography>
          <Divider sx={{ my: 1 }} />
          <Typography variant="body2" color="textSecondary">Keine neuen Nachrichten.</Typography>
        </Box>
      </Popover>

      {/* 4. HAUPTBEREICH (SIDEBAR & CONTENT) */}
      <Box sx={{ display: 'flex', flexGrow: 1, mt: '64px' }}>
        
        {/* SIDEBAR */}
        <Box className="settings-sidebar">
          <List sx={{ p: 0 }}>
            <ListItem disablePadding sx={{ mb: 2 }}>
              <ListItemButton onClick={() => navigate('/dashboard')} className="settings-back-button">
                <ListItemIcon><ArrowBackIosNewOutlined fontSize="small" /></ListItemIcon>
                <ListItemText primary="Zurück" primaryTypographyProps={{ fontWeight: 'bold' }} />
              </ListItemButton>
            </ListItem>

            <Typography className="settings-section-title" variant="caption">Konto</Typography>

            <ListItem disablePadding>
              <ListItemButton
                onClick={() => setActiveTab('profil')}
                className={activeTab === 'profil' ? 'settings-menu-item-active' : 'settings-menu-item'}
              >
                <ListItemIcon><PersonOutline /></ListItemIcon>
                <ListItemText primary="Profil" />
              </ListItemButton>
            </ListItem>

            <ListItem disablePadding>
              <ListItemButton
                onClick={() => setActiveTab('sicherheit')}
                className={activeTab === 'sicherheit' ? 'settings-menu-item-active' : 'settings-menu-item'}
              >
                <ListItemIcon><LockOutlined /></ListItemIcon>
                <ListItemText primary="Sicherheit" />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>

        {/* RECHTE SPALTE: INHALT */}
        <Box className="settings-content">
          <Box className="settings-content-inner">
            {activeTab === 'profil' && (
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>Profil</Typography>
                <Typography color="text.secondary" sx={{ mb: 4 }}>Hier kannst du dein Profil anpassen.</Typography>
                <Divider />
                {/* Hier kommen deine Formularfelder hin */}
              </Box>
            )}

            {activeTab === 'sicherheit' && (
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>Sicherheit</Typography>
                <Typography color="text.secondary" sx={{ mb: 4 }}>Passwort und Sicherheitseinstellungen.</Typography>
                <Divider />
                {/* Sicherheitsoptionen */}
              </Box>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}