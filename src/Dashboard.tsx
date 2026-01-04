import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from './firebase'; // Pfad prüfen, falls Dashboard direkt in /src liegt
import { getInitials } from './until';
import './App.css';

// MUI Imports
import {
  Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Typography, Divider, AppBar, Toolbar, Avatar, Tooltip, IconButton,
  Badge, Popover, Paper,
} from '@mui/material';

// Icon Imports
import {
  AddCircleOutline,
  DescriptionOutlined,
  ListAltOutlined,
  NotificationsOutlined,
  LogoutOutlined,
  SettingsOutlined,
  FlagOutlined,
  Hardware
} from '@mui/icons-material';

export default function Dashboard() {
  const navigate = useNavigate();

  // States für User und Ladezustand
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // States für Popover (Menüs)
  const [anchorElNotify, setAnchorElNotify] = useState<HTMLButtonElement | null>(null);
  const [anchorElUser, setAnchorElUser] = useState<HTMLElement | null>(null);

  // Firebase Auth Observer
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Handler für Popover
  const handleNotifyClick = (event: React.MouseEvent<HTMLButtonElement>) => setAnchorElNotify(event.currentTarget);
  const handleNotifyClose = () => setAnchorElNotify(null);

  const handleUserClick = (event: React.MouseEvent<HTMLElement>) => setAnchorElUser(event.currentTarget);
  const handleUserClose = () => setAnchorElUser(null);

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
            <Tooltip title="To-do Liste">
              <IconButton className="btn-flag-todo">
                <Badge badgeContent={5} color="error">
                  <FlagOutlined />
                </Badge>
              </IconButton>
            </Tooltip>

            {/* GLOCKE */}
            <Tooltip title="Benachrichtigungen">
              <IconButton onClick={handleNotifyClick} className="btn-notify">
                <Badge badgeContent={2} color="error">
                  <NotificationsOutlined />
                </Badge>
              </IconButton>
            </Tooltip>

            <Tooltip title="Admin-Bereich">
              <IconButton
                onClick={() => navigate('/admin')}
                className='btn-settings'
              >
                <Hardware />
              </IconButton>
            </Tooltip>

            {/* KLICKBARER USER-BEREICH (Name + Foto) */}
            <Box
              onClick={handleUserClick}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                cursor: 'pointer',
                padding: '4px 12px',
                borderRadius: '24px',
                transition: 'background-color 0.2s',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.15)' }
              }}
            >
              <Typography sx={{ color: 'white', fontWeight: 500, display: { xs: 'none', sm: 'block' } }}>
                {user?.displayName}
              </Typography>
              <Avatar
                src={user?.photoURL || undefined}
                imgProps={{ referrerPolicy: "no-referrer" }}
                sx={{ width: 35, height: 35, border: '2px solid rgba(255,255,255,0.3)' }}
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
        PaperProps={{ sx: { width: 240, mt: 1.5, borderRadius: 2, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' } }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>{user?.displayName}</Typography>
          <Typography variant="caption" color="textSecondary" sx={{ display: 'block', mb: 1.5 }}>
            {user?.email}
          </Typography>
          <Divider sx={{ mb: 1 }} />
          <List sx={{ p: 0 }}>
            <ListItem disablePadding>
              <ListItemButton onClick={() => navigate('/settings')} sx={{ borderRadius: 1 }}>
                <ListItemIcon sx={{ minWidth: 35 }}><SettingsOutlined className='btn-userSettings ' /></ListItemIcon>
                <ListItemText primary="Einstellungen" primaryTypographyProps={{ variant: 'body2' }} />
              </ListItemButton>
            </ListItem>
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

      {/* 4. HAUPTBEREICH (SIDEBAR & INHALT) */}
      <Box sx={{ display: 'flex', flexGrow: 1, mt: '64px' }}>

        {/* SIDEBAR NAVIGATION */}
        <Paper
          elevation={0}
          sx={{
            width: 280,
            bgcolor: '#f8f9fa',
            borderRight: '1px solid #e0e0e0',
            display: { xs: 'none', md: 'block' }
          }}
        >
          <List sx={{ p: 2 }}>
            <ListItem disablePadding sx={{ mb: 1 }}>
              <ListItemButton className="menu-item-primary">
                <ListItemIcon><AddCircleOutline sx={{ color: 'white' }} /></ListItemIcon>
                <ListItemText primary="Neues Formular" />
              </ListItemButton>
            </ListItem>

            <ListItem disablePadding>
              <ListItemButton className="menu-item">
                <ListItemIcon><DescriptionOutlined /></ListItemIcon>
                <ListItemText primary="Meine Formulare" />
              </ListItemButton>
            </ListItem>

            <ListItem disablePadding>
              <ListItemButton className="menu-item">
                <ListItemIcon><ListAltOutlined /></ListItemIcon>
                <ListItemText primary="Listen" />
              </ListItemButton>
            </ListItem>
          </List>
        </Paper>

        {/* CONTENT BEREICH */}
        <Box sx={{ flexGrow: 1, p: 4, bgcolor: '#ffffff' }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
            Willkommen zurück, {user?.displayName?.split(' ')[0]}!
          </Typography>

          <Box sx={{ mt: 4, p: 10, border: '2px dashed #e0e0e0', borderRadius: 4, textAlign: 'center' }}>
            <Typography color="textSecondary">Wähle eine Option aus der Seitenleiste oder starte ein neues Projekt.</Typography>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}