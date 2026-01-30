import React from 'react';
import { Button, Card, Text, makeStyles, tokens } from '@fluentui/react-components';
import { useAuth } from '../context/AuthContext';

const useStyles = makeStyles({
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: `linear-gradient(135deg, ${tokens.colorBrandBackground} 0%, ${tokens.colorBrandBackground2} 100%)`,
  },
  card: {
    padding: '48px',
    maxWidth: '400px',
    width: '100%',
    textAlign: 'center',
  },
  logo: {
    fontSize: '64px',
    marginBottom: '24px',
  },
  title: {
    marginBottom: '8px',
  },
  subtitle: {
    marginBottom: '32px',
    color: tokens.colorNeutralForeground3,
  },
});

const Login: React.FC = () => {
  const styles = useStyles();
  const { login } = useAuth();

  return (
    <div className={styles.container}>
      <Card className={styles.card}>
        <div className={styles.logo}>📋</div>
        <Text size={900} weight="bold" className={styles.title}>
          Teams Task Manager
        </Text>
        <Text size={400} className={styles.subtitle}>
          Manage your tasks seamlessly within Microsoft Teams
        </Text>
        <Button 
          appearance="primary" 
          size="large" 
          onClick={login}
          style={{ width: '100%' }}
        >
          Sign in with Microsoft
        </Button>
        <Text size={200} style={{ marginTop: '24px', display: 'block' }}>
          Powered by Microsoft Graph API
        </Text>
      </Card>
    </div>
  );
};

export default Login;
