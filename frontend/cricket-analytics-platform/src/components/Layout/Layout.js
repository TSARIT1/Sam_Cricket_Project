// components/Layout/Layout.js
import React, { useState } from 'react';
import { SportsCricket, PlayArrow, Games } from '@mui/icons-material';


import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  SportsCricket as CricketIcon,
  Groups as TeamsIcon,
  Person as PlayerIcon,
  Analytics as AnalysisIcon,
  Assessment as ReportsIcon,
  Brightness4 as DarkIcon,
  Brightness7 as LightIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import SidebarItem from './SidebarItem';
import UserMenu from './UserMenu';

const drawerWidth = 260;

const Layout = ({ children }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

 





// Update src/components/Layout/Layout.js menuItems


const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon />, path: '/' },
  { text: 'Live Matches', icon: <CricketIcon />, path: '/live-matches' },
  { text: 'Match Management', icon: <PlayArrow />, path: '/match-management' }, // Add this
  { text: 'Teams', icon: <TeamsIcon />, path: '/teams' },
  { text: 'Players', icon: <PlayerIcon />, path: '/players' },
  { text: 'Match Analysis', icon: <AnalysisIcon />, path: '/analysis' },
  // { text: 'Field Positions', icon: <SportsCricket />, path: '/field-positions' },
  // { text: 'Match Simulation', icon: <PlayArrow />, path: '/match-management' },
  { text: 'Reports', icon: <ReportsIcon />, path: '/reports' },
];



  const drawer = (
    <div>
      <Toolbar sx={{ bgcolor: 'primary.main', color: 'white' }}>
        <CricketIcon sx={{ mr: 2 }} />
        <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 700 }}>
          Cricket Analytics
        </Typography>
      </Toolbar>
      <Divider />
      <List sx={{ px: 1 }}>
        {menuItems.map((item) => (
          <SidebarItem
            key={item.text}
            item={item}
            isActive={location.pathname === item.path}
            onItemClick={() => {
              navigate(item.path);
              if (isMobile) setMobileOpen(false);
            }}
          />
        ))}
      </List>
    </div>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          bgcolor: 'background.paper',
          color: 'text.primary',
          boxShadow: 1,
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            {menuItems.find(item => item.path === location.pathname)?.text || 'Cricket Analytics'}
          </Typography>
          <UserMenu />
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: drawerWidth,
            },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: drawerWidth,
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          minHeight: '100vh',
          bgcolor: 'background.default',
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
};

export default Layout;