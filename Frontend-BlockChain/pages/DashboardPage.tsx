
import React, { useContext, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../App';
import { 
  FileText, 
  Shield, 
  Users, 
  Activity, 
  Upload, 
  Search, 
  Plus,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

const DashboardPage: React.FC = () => {
  const authContext = useContext(AuthContext);
  const [stats, setStats] = useState({
    totalPrescriptions: 0,
    verifiedPrescriptions: 0,
    pendingVerifications: 0,
    totalUsers: 0
  });

  useEffect(() => {
    // In a real app, fetch these stats from the API
    setStats({
      totalPrescriptions: 1247,
      verifiedPrescriptions: 1189,
      pendingVerifications: 58,
      totalUsers: 342
    });
  }, []);

  if (!authContext?.user) return null;

  const quickActions = [
    {
      title: 'Upload Prescription',
      description: 'Upload a new prescription for verification',
      icon: <Upload className="w-6 h-6" />,
      link: '/upload',
      color: 'bg-blue-600 hover:bg-blue-700',
      roles: ['Doctor', 'Pharmacist', 'Admin']
    },
    {
      title: 'Verify Prescription',
      description: 'Verify the authenticity of a prescription',
      icon: <Search className="w-6 h-6" />,
      link: '/verify',
      color: 'bg-green-600 hover:bg-green-700',
      roles: ['Pharmacist', 'Admin']
    },
    {
      title: 'Generate Prescription',
      description: 'Create a new digital prescription',
      icon: <Plus className="w-6 h-6" />,
      link: '/generate',
      color: 'bg-purple-600 hover:bg-purple-700',
      roles: ['Doctor']
    },
    {
      title: 'Doctor Directory',
      description: 'Browse verified healthcare professionals',
      icon: <Users className="w-6 h-6" />,
      link: '/directory',
      color: 'bg-orange-600 hover:bg-orange-700',
      roles: ['Doctor', 'Pharmacist', 'Admin']
    }
  ];

  const recentActivity = [
    {
      id: 1,
      type: 'upload',
      message: 'New prescription uploaded by Dr. Smith',
      time: '2 minutes ago',
      status: 'pending'
    },
    {
      id: 2,
      type: 'verification',
      message: 'Prescription #12345 verified successfully',
      time: '15 minutes ago',
      status: 'verified'
    },
    {
      id: 3,
      type: 'user',
      message: 'New pharmacist registered: Community Pharmacy',
      time: '1 hour ago',
      status: 'pending'
    },
    {
      id: 4,
      type: 'verification',
      message: 'Prescription #12344 flagged for review',
      time: '2 hours ago',
      status: 'flagged'
    }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'flagged':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return 'text-green-500';
      case 'pending':
        return 'text-yellow-500';
      case 'flagged':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Welcome back, {authContext.user.fullName}!
        </h1>
        <p className="text-gray-400">
          Here's what's happening with your MediChain account today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Total Prescriptions</p>
              <p className="text-3xl font-bold text-white">{stats.totalPrescriptions.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <FileText className="w-6 h-6 text-blue-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-green-400">
            <TrendingUp className="w-4 h-4 mr-1" />
            +12% from last month
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Verified</p>
              <p className="text-3xl font-bold text-white">{stats.verifiedPrescriptions.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-lg">
              <Shield className="w-6 h-6 text-green-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-green-400">
            <TrendingUp className="w-4 h-4 mr-1" />
            +8% from last month
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Pending Verification</p>
              <p className="text-3xl font-bold text-white">{stats.pendingVerifications.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-yellow-500/20 rounded-lg">
              <Activity className="w-6 h-6 text-yellow-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-yellow-400">
            <Clock className="w-4 h-4 mr-1" />
            Requires attention
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm font-medium">Total Users</p>
              <p className="text-3xl font-bold text-white">{stats.totalUsers.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-purple-500/20 rounded-lg">
              <Users className="w-6 h-6 text-purple-400" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm text-green-400">
            <TrendingUp className="w-4 h-4 mr-1" />
            +5% from last month
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions
            .filter(action => action.roles.includes(authContext.user.role))
            .map((action, index) => (
              <Link
                key={index}
                to={action.link}
                className={`${action.color} text-white p-6 rounded-xl transition-all duration-200 transform hover:scale-105 hover:shadow-lg`}
              >
                <div className="flex items-center mb-3">
                  {action.icon}
                </div>
                <h3 className="font-semibold text-lg mb-2">{action.title}</h3>
                <p className="text-sm opacity-90">{action.description}</p>
              </Link>
            ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-6">Recent Activity</h2>
        <div className="bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 overflow-hidden">
          {recentActivity.map((activity) => (
            <div
              key={activity.id}
              className="flex items-center justify-between p-4 border-b border-white/10 last:border-b-0 hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center space-x-3">
                {getStatusIcon(activity.status)}
                <div>
                  <p className="text-white font-medium">{activity.message}</p>
                  <p className={`text-sm ${getStatusColor(activity.status)}`}>
                    {activity.time}
                  </p>
                </div>
              </div>
              <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                activity.status === 'verified' ? 'bg-green-500/20 text-green-400' :
                activity.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {activity.status}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
