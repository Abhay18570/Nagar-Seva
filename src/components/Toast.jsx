import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useIssues } from '../context/IssueContext';

const Toast = () => {
  const { notifications, removeNotification } = useIssues();

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <CheckCircle className="w-6 h-6 text-green-500" />;
      case 'error': return <AlertCircle className="w-6 h-6 text-red-500" />;
      default: return <Info className="w-6 h-6 text-blue-500" />;
    }
  };

  const getColor = (type) => {
    switch (type) {
      case 'success': return 'border-green-500 bg-green-50 dark:bg-green-900/30 shadow-green-500/50';
      case 'error': return 'border-red-500 bg-red-50 dark:bg-red-900/30 shadow-red-500/50';
      default: return 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 shadow-blue-500/50';
    }
  };

  return (
    <div className="fixed top-20 right-4 z-50 space-y-3 max-w-md">
      <AnimatePresence>
        {notifications.map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 100, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.8, transition: { duration: 0.2 } }}
            className={`flex items-center gap-4 px-6 py-4 rounded-2xl border-l-4 shadow-2xl backdrop-blur-xl ${getColor(notification.type)}`}
          >
            {getIcon(notification.type)}
            <p className="flex-1 font-bold text-gray-800 dark:text-gray-100 text-lg">
              {notification.message}
            </p>
            <button
              onClick={() => removeNotification(notification.id)}
              className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export default Toast;
