import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { FluentProvider, webLightTheme, webDarkTheme } from '@fluentui/react-components';
import * as microsoftTeams from '@microsoft/teams-js';
import Dashboard from './components/Dashboard';
import TaskList from './components/TaskList';
import Login from './components/Login';
import { AuthProvider, useAuth } from './context/AuthContext';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const [teamsContext, setTeamsContext] = useState<any>(null);
  const [theme, setTheme] = useState(webLightTheme);

  useEffect(() => {
    // Initialize Microsoft Teams SDK
    microsoftTeams.app.initialize().then(() => {
      // Get Teams context
      microsoftTeams.app.getContext().then((context) => {
        setTeamsContext(context);
        
        // Set theme based on Teams theme
        if (context.app.theme === 'dark') {
          setTheme(webDarkTheme);
        }
      });

      // Listen for theme changes
      microsoftTeams.app.registerOnThemeChangeHandler((theme) => {
        setTheme(theme === 'dark' ? webDarkTheme : webLightTheme);
      });

      // Notify Teams that the app is ready
      microsoftTeams.app.notifySuccess();
    }).catch((error) => {
      console.log('Not running in Teams context:', error);
    });
  }, []);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <FluentProvider theme={theme}>
      <Router>
        <div className="app">
          <Routes>
            <Route 
              path="/login" 
              element={!isAuthenticated ? <Login /> : <Navigate to="/dashboard" />} 
            />
            <Route 
              path="/dashboard" 
              element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/tasks" 
              element={isAuthenticated ? <TaskList /> : <Navigate to="/login" />} 
            />
            <Route 
              path="/" 
              element={<Navigate to={isAuthenticated ? "/dashboard" : "/login"} />} 
            />
          </Routes>
        </div>
      </Router>
    </FluentProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
