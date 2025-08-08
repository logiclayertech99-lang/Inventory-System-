import React, { useState } from 'react';
import { Save, User, Bell, Shield, Database, Download, Upload, Trash2 } from 'lucide-react';
import { useInventory } from '../../contexts/InventoryContext';

const Settings: React.FC = () => {
  const { currentUser } = useInventory();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);

  // Profile settings state
  const [profileData, setProfileData] = useState({
    username: currentUser?.username || 'John Doe',
    email: currentUser?.email || 'john@example.com',
  });

  // System settings state
  const [systemSettings] = useState({
    companyName: 'My Inventory Business',
    companyAddress: '123 Main St, Colombo',
    companyPhone: '+94 77 123 4567',
    companyEmail: 'info@mybusiness.com',
    currency: 'USD',
    taxRate: 10,
    lowStockThreshold: 10,
  });

  // Notification settings state
  const [notificationSettings] = useState({
    emailNotifications: true,
    lowStockAlerts: true,
    salesReports: false,
    systemUpdates: true,
  });

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'system', label: 'System', icon: Database },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'backup', label: 'Backup & Data', icon: Download },
  ];

  // ======== RENDER SECTIONS ========
  const renderProfileSettings = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Profile Preview</h2>
      <p className="text-sm text-gray-700">Username: {profileData.username}</p>
      <p className="text-sm text-gray-700">Email: {profileData.email}</p>
    </div>
  );

  const renderSystemSettings = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">System Settings Preview</h2>
      <p className="text-sm text-gray-700">Company: {systemSettings.companyName}</p>
      <p className="text-sm text-gray-700">Address: {systemSettings.companyAddress}</p>
      <p className="text-sm text-gray-700">Phone: {systemSettings.companyPhone}</p>
      <p className="text-sm text-gray-700">Email: {systemSettings.companyEmail}</p>
      <p className="text-sm text-gray-700">
        Currency: {systemSettings.currency} | Tax Rate: {systemSettings.taxRate}%
      </p>
      <p className="text-sm text-gray-700">Low Stock Threshold: {systemSettings.lowStockThreshold}</p>
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Notification Settings Preview</h2>
      <ul className="text-sm text-gray-700 space-y-2">
        <li>Email Notifications: {notificationSettings.emailNotifications ? 'On' : 'Off'}</li>
        <li>Low Stock Alerts: {notificationSettings.lowStockAlerts ? 'On' : 'Off'}</li>
        <li>Sales Reports: {notificationSettings.salesReports ? 'On' : 'Off'}</li>
        <li>System Updates: {notificationSettings.systemUpdates ? 'On' : 'Off'}</li>
      </ul>
    </div>
  );

  const renderBackupSettings = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Backup & Data Preview</h2>
      <p className="text-sm text-gray-700">Data export and import options will be available here.</p>
      <div className="mt-4 flex gap-3">
        <button className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
          <Download className="w-4 h-4 mr-2" /> Export Data
        </button>
        <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
          <Upload className="w-4 h-4 mr-2" /> Import Data
        </button>
      </div>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">Security Settings</h2>
        <p className="text-sm text-gray-600 mt-1">Manage your account security and access controls</p>
      </div>
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Two-Factor Authentication</h3>
            <p className="text-sm text-gray-600 mb-4">
              Add an extra layer of security to your account
            </p>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200">
              Enable 2FA
            </button>
          </div>
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Active Sessions</h3>
            <p className="text-sm text-gray-600 mb-4">
              Manage your active login sessions
            </p>
            <button className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200">
              View Sessions
            </button>
          </div>
        </div>
        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Access Log</h3>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span>Last login: Today at 2:30 PM</span>
                <span className="text-green-600">Success</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span>Previous login: Yesterday at 9:15 AM</span>
                <span className="text-green-600">Success</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span>Login attempt: 2 days ago at 11:45 PM</span>
                <span className="text-red-600">Failed</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case 'profile':
        return renderProfileSettings();
      case 'system':
        return renderSystemSettings();
      case 'notifications':
        return renderNotificationSettings();
      case 'security':
        return renderSecuritySettings();
      case 'backup':
        return renderBackupSettings();
      default:
        return null;
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-gray-200 pb-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center px-4 py-2 rounded-t-lg border-b-2 transition-colors duration-200 ${
              activeTab === id
                ? 'border-blue-600 text-blue-600 bg-blue-50'
                : 'border-transparent text-gray-600 hover:text-blue-600 hover:bg-gray-50'
            }`}
          >
            <Icon className="w-4 h-4 mr-2" />
            {label}
          </button>
        ))}
      </div>
      <div>{renderContent()}</div>
    </div>
  );
};

export default Settings;
