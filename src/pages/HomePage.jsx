import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MapPin, TrendingUp, Clock, CheckCircle, ArrowRight, Zap, Award } from 'lucide-react';
import { useIssues } from '../context/IssueContext';
import { useAuth } from '../context/AuthContext';
import RealTimeMap from '../components/RealTimeMap';

const HomePage = () => {
  const { issues, getCitizenIssues, getCitizenData, getCitizenNotifications } = useIssues();
  const { user } = useAuth();
  const citizenIssues = getCitizenIssues(user?.id, user?.email);
  const citizen = getCitizenData(user?.id, user?.email);
  const citizenNotifications = getCitizenNotifications(user?.id, user?.email);

  // Use user's full name, fallback to citizen name, then default
  const displayName = user?.name || user?.username || 'User';

  const stats = [
    { label: 'Total Reports', value: citizenIssues.length, icon: MapPin, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20', gradient: 'from-blue-400 to-blue-600' },
    { label: 'In Progress', value: citizenIssues.filter(i => i.status === 'in_progress' || i.status === 'assigned').length, icon: Clock, color: 'text-orange-500', bg: 'bg-orange-50 dark:bg-orange-900/20', gradient: 'from-orange-400 to-orange-600' },
    { label: 'Resolved', value: citizenIssues.filter(i => i.status === 'resolved').length, icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20', gradient: 'from-green-400 to-green-600' },
    { label: 'Points', value: citizen?.points || 0, icon: TrendingUp, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20', gradient: 'from-purple-400 to-purple-600' },
  ];

  const getStatusBadgeClasses = (status) => {
    if (status === 'resolved') return 'bg-green-100 text-green-600';
    if (status === 'in_progress') return 'bg-orange-100 text-orange-600';
    if (status === 'assigned') return 'bg-purple-100 text-purple-600';
    return 'bg-blue-100 text-blue-600';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }} className="mb-12">
        <h1 className="text-5xl md:text-6xl font-bold mb-4">
          Welcome, <span className="text-gradient">{displayName}</span>! 👋
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
          Help make our city better by reporting civic issues
        </p>
        <Link to="/citizen/report">
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-primary inline-flex items-center gap-3 text-xl shimmer-button">
            <Zap className="w-6 h-6" />Report New Issue<ArrowRight className="w-6 h-6" />
          </motion.button>
        </Link>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: 'easeOut', delay: 0.2 }} className="mb-12 relative z-0">
        <h2 className="text-3xl font-bold mb-6">Reports Map (Real-time)</h2>
        <div className="relative z-0 rounded-2xl overflow-hidden shadow-xl">
          <RealTimeMap center={[19.076, 72.877]} markers={issues.map(i => ({ id: i.id, lat: i.location.lat, lng: i.location.lng, type: i.type, description: i.description, address: i.location.address }))} height="400px" zoom={13} />
        </div>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut', delay: 0.3 + i * 0.1 }} whileHover={{ y: -5, transition: { duration: 0.3 } }} className="stat-card">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-4 rounded-2xl ${stat.bg}`}><stat.icon className={`w-8 h-8 ${stat.color}`} /></div>
              <div className={`text-4xl font-bold ${stat.color}`}>{stat.value}</div>
            </div>
            <p className="text-sm font-semibold text-gray-600 dark:text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut', delay: 0.5 }} className="mb-12">
        <h2 className="text-3xl font-bold mb-6">Your Recent Reports</h2>
        {citizenIssues.length === 0 ? (
          <div className="glass-card p-12 rounded-3xl text-center">
            <MapPin className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-2xl font-bold mb-2">No reports yet</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Start by reporting your first issue!</p>
            <Link to="/citizen/report"><button className="btn-primary">Report Your First Issue</button></Link>
          </div>
        ) : (
          <div className="space-y-4">
            {citizenIssues.slice(0, 5).map((issue, i) => (
              <motion.div key={issue.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, ease: 'easeOut', delay: 0.6 + i * 0.08 }} whileHover={{ scale: 1.02, transition: { duration: 0.3 } }} className="glass-card p-6 rounded-2xl">
                <div className="flex items-start gap-4">
                  {issue.imageUrl && <img src={issue.imageUrl} alt={issue.type} className="w-24 h-24 rounded-xl object-cover" />}
                  <div className="flex-1">
                    <h3 className="font-bold text-xl mb-2">{issue.type.replace('_', ' ').toUpperCase()}</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">{issue.description}</p>
                    <p className="text-sm text-gray-500">📍 {issue.location.address}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClasses(issue.status)}`}>
                    {issue.status.replace('_', ' ')}
                  </span>
                </div>
                {issue.status === 'resolved' && (
                  <div className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-700 dark:bg-green-900/20 dark:text-green-300">
                    Your complaint has been resolved.
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut', delay: 0.6 }}>
        <h2 className="text-3xl font-bold mb-6">Notifications</h2>
        {citizenNotifications.length === 0 ? (
          <div className="glass-card p-8 rounded-3xl text-center text-gray-500 dark:text-gray-400">
            No updates yet.
          </div>
        ) : (
          <div className="space-y-4">
            {citizenNotifications.slice(0, 5).map((notification) => (
              <div key={notification.id} className="glass-card rounded-2xl p-5">
                <p className="font-semibold">{notification.message}</p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">{new Date(notification.createdAt).toLocaleString('en-IN')}</p>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default HomePage;
