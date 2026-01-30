import React, { useEffect, useState } from 'react';
import {
  Card,
  CardHeader,
  CardPreview,
  Text,
  Button,
  makeStyles,
  tokens,
  Badge,
} from '@fluentui/react-components';
import {
  CheckmarkCircle24Regular,
  Clock24Regular,
  Alert24Regular,
  TaskListSquareLtr24Regular,
} from '@fluentui/react-icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const useStyles = makeStyles({
  container: {
    padding: '24px',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  statCard: {
    height: '150px',
  },
  statContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '16px',
  },
  statNumber: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: tokens.colorBrandForeground1,
  },
  iconWrapper: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  tasksSection: {
    marginTop: '24px',
  },
  taskItem: {
    padding: '12px',
    borderBottom: `1px solid ${tokens.colorNeutralStroke2}`,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

interface TaskStats {
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
  overdue: number;
  byImportance: {
    high: number;
    normal: number;
    low: number;
  };
}

const Dashboard: React.FC = () => {
  const styles = useStyles();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/tasks/stats`, {
        withCredentials: true,
      });
      setStats(response.data.stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading dashboard...</div>;
  }

  const completionRate = stats && stats.total > 0 
    ? Math.round((stats.completed / stats.total) * 100) 
    : 0;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <Text size={900} weight="bold">Task Manager Dashboard</Text>
          <Text size={300} style={{ display: 'block', marginTop: '4px' }}>
            Welcome back, {user?.name || user?.username}!
          </Text>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Button appearance="primary" onClick={() => navigate('/tasks')}>
            View All Tasks
          </Button>
          <Button onClick={logout}>Logout</Button>
        </div>
      </div>

      <div className={styles.statsGrid}>
        <Card className={styles.statCard}>
          <CardPreview>
            <div className={styles.statContent}>
              <div className={styles.iconWrapper}>
                <TaskListSquareLtr24Regular />
                <Text weight="semibold">Total Tasks</Text>
              </div>
              <div className={styles.statNumber}>{stats?.total || 0}</div>
              <Text size={200}>{stats?.notStarted || 0} not started</Text>
            </div>
          </CardPreview>
        </Card>

        <Card className={styles.statCard}>
          <CardPreview>
            <div className={styles.statContent}>
              <div className={styles.iconWrapper}>
                <CheckmarkCircle24Regular style={{ color: tokens.colorPaletteGreenForeground1 }} />
                <Text weight="semibold">Completed</Text>
              </div>
              <div className={styles.statNumber}>{stats?.completed || 0}</div>
              <Text size={200}>{completionRate}% completion rate</Text>
            </div>
          </CardPreview>
        </Card>

        <Card className={styles.statCard}>
          <CardPreview>
            <div className={styles.statContent}>
              <div className={styles.iconWrapper}>
                <Clock24Regular style={{ color: tokens.colorPaletteYellowForeground1 }} />
                <Text weight="semibold">In Progress</Text>
              </div>
              <div className={styles.statNumber}>{stats?.inProgress || 0}</div>
              <Text size={200}>Active tasks</Text>
            </div>
          </CardPreview>
        </Card>

        <Card className={styles.statCard}>
          <CardPreview>
            <div className={styles.statContent}>
              <div className={styles.iconWrapper}>
                <Alert24Regular style={{ color: tokens.colorPaletteRedForeground1 }} />
                <Text weight="semibold">Overdue</Text>
              </div>
              <div className={styles.statNumber}>{stats?.overdue || 0}</div>
              <Text size={200}>Need attention</Text>
            </div>
          </CardPreview>
        </Card>
      </div>

      <Card>
        <CardHeader
          header={<Text weight="semibold" size={500}>Priority Breakdown</Text>}
        />
        <div style={{ padding: '16px' }}>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <Badge color="danger" appearance="filled">
              {stats?.byImportance.high || 0} High Priority
            </Badge>
            <Badge color="warning" appearance="filled">
              {stats?.byImportance.normal || 0} Normal Priority
            </Badge>
            <Badge color="informative" appearance="filled">
              {stats?.byImportance.low || 0} Low Priority
            </Badge>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;
