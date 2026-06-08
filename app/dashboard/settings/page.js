'use client';
import { useState } from 'react';
import { Settings, Globe, Bell, Shield, Database, Save, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const TABS = [
  { id: 'general',      label: 'General',       icon: Globe },
  { id: 'notifications',label: 'Notifications', icon: Bell },
  { id: 'security',     label: 'Security',      icon: Shield },
  { id: 'system',       label: 'System',        icon: Database },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [saved, setSaved] = useState(false);
  const [general, setGeneral] = useState({
    siteName: 'AutoXchange PK',
    tagline: "Pakistan's #1 Automobile Marketplace",
    supportEmail: 'support@autoxchange.pk',
    supportPhone: '0311-AUTOXPK',
    address: 'Islamabad, Pakistan',
    freeListingsPerUser: 5,
    maxImagesPerListing: 10,
    featuredListingPrice: 999,
    premiumListingPrice: 4999,
  });
  const [notifications, setNotifications] = useState({
    emailOnNewListing: true,
    emailOnNewUser: true,
    emailOnInspection: true,
    emailOnDealerRequest: true,
    smsAlerts: false,
  });
  const [security, setSecurity] = useState({
    requireEmailVerification: false,
    autoApproveListings: true,
    enableRecaptcha: false,
    sessionTimeout: 30,
    maxLoginAttempts: 5,
  });

  const handleSave = () => {
    setSaved(true);
    toast.success('Settings saved successfully');
    setTimeout(() => setSaved(false), 3000);
  };

  const Toggle = ({ value, onChange, label }) => (
    <div className="flex items-center justify-between py-3 border-b border-[#1a2540] last:border-0">
      <span className="text-slate-300 text-sm">{label}</span>
      <button type="button" onClick={() => onChange(!value)}
        className={`w-11 h-6 rounded-full relative transition-all duration-200 ${value ? 'bg-blue-600' : 'bg-slate-700'}`}>
        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-all duration-200 ${value ? 'left-6' : 'left-1'}`} />
      </button>
    </div>
  );

  const InputRow = ({ label, value, onChange, type = 'text', desc }) => (
    <div className="py-3 border-b border-[#1a2540] last:border-0">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <p className="text-slate-300 text-sm font-medium">{label}</p>
          {desc && <p className="text-slate-600 text-xs mt-0.5">{desc}</p>}
        </div>
        <input type={type} value={value} onChange={e => onChange(type === 'number' ? Number(e.target.value) : e.target.value)}
          className="input-field w-48 py-2 text-sm text-right" />
      </div>
    </div>
  );

  return (
    <div className="space-y-5 animate-fade-in max-w-4xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Settings</h1>
          <p className="text-slate-500 text-sm">Configure your AutoXchange PK platform</p>
        </div>
        <button onClick={handleSave}
          className={`btn-primary transition-all ${saved ? 'bg-green-600 hover:bg-green-700 shadow-green-600/20' : ''}`}>
          {saved ? <><CheckCircle className="w-4 h-4" />Saved!</> : <><Save className="w-4 h-4" />Save Changes</>}
        </button>
      </div>

      <div className="flex gap-5">
        {/* Sidebar Tabs */}
        <div className="w-48 flex-shrink-0 space-y-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === id ? 'bg-blue-600/15 text-blue-400 border border-blue-600/20' : 'text-slate-400 hover:text-white hover:bg-[#111827]'}`}>
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 card p-5">
          {activeTab === 'general' && (
            <div>
              <h2 className="text-white font-display font-semibold mb-4">General Settings</h2>
              <InputRow label="Site Name" value={general.siteName} onChange={v => setGeneral(p=>({...p,siteName:v}))} />
              <InputRow label="Tagline" value={general.tagline} onChange={v => setGeneral(p=>({...p,tagline:v}))} />
              <InputRow label="Support Email" value={general.supportEmail} onChange={v => setGeneral(p=>({...p,supportEmail:v}))} type="email" />
              <InputRow label="Support Phone" value={general.supportPhone} onChange={v => setGeneral(p=>({...p,supportPhone:v}))} />
              <InputRow label="Office Address" value={general.address} onChange={v => setGeneral(p=>({...p,address:v}))} />
              <div className="mt-5 pt-4 border-t border-[#1a2540]">
                <h3 className="text-white font-semibold text-sm mb-3">Listing Limits</h3>
                <InputRow label="Free Listings Per User" value={general.freeListingsPerUser} onChange={v => setGeneral(p=>({...p,freeListingsPerUser:v}))} type="number" desc="Maximum free ads per account" />
                <InputRow label="Max Images Per Listing" value={general.maxImagesPerListing} onChange={v => setGeneral(p=>({...p,maxImagesPerListing:v}))} type="number" />
              </div>
              <div className="mt-5 pt-4 border-t border-[#1a2540]">
                <h3 className="text-white font-semibold text-sm mb-3">Pricing (PKR)</h3>
                <InputRow label="Featured Listing Price" value={general.featuredListingPrice} onChange={v => setGeneral(p=>({...p,featuredListingPrice:v}))} type="number" desc="Cost to feature a listing" />
                <InputRow label="Premium Listing Price" value={general.premiumListingPrice} onChange={v => setGeneral(p=>({...p,premiumListingPrice:v}))} type="number" />
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div>
              <h2 className="text-white font-display font-semibold mb-4">Notification Preferences</h2>
              <p className="text-slate-500 text-sm mb-4">Configure when the admin receives alerts and emails.</p>
              <Toggle value={notifications.emailOnNewListing} onChange={v => setNotifications(p=>({...p,emailOnNewListing:v}))} label="Email on new listing posted" />
              <Toggle value={notifications.emailOnNewUser} onChange={v => setNotifications(p=>({...p,emailOnNewUser:v}))} label="Email on new user registration" />
              <Toggle value={notifications.emailOnInspection} onChange={v => setNotifications(p=>({...p,emailOnInspection:v}))} label="Email on inspection request" />
              <Toggle value={notifications.emailOnDealerRequest} onChange={v => setNotifications(p=>({...p,emailOnDealerRequest:v}))} label="Email on new dealer application" />
              <Toggle value={notifications.smsAlerts} onChange={v => setNotifications(p=>({...p,smsAlerts:v}))} label="SMS alerts (requires SMS gateway)" />
            </div>
          )}

          {activeTab === 'security' && (
            <div>
              <h2 className="text-white font-display font-semibold mb-4">Security Settings</h2>
              <Toggle value={security.requireEmailVerification} onChange={v => setSecurity(p=>({...p,requireEmailVerification:v}))} label="Require email verification on signup" />
              <Toggle value={security.autoApproveListings} onChange={v => setSecurity(p=>({...p,autoApproveListings:v}))} label="Auto-approve new listings" />
              <Toggle value={security.enableRecaptcha} onChange={v => setSecurity(p=>({...p,enableRecaptcha:v}))} label="Enable reCAPTCHA on forms" />
              <InputRow label="Session Timeout (days)" value={security.sessionTimeout} onChange={v => setSecurity(p=>({...p,sessionTimeout:v}))} type="number" desc="JWT token expiry duration" />
              <InputRow label="Max Login Attempts" value={security.maxLoginAttempts} onChange={v => setSecurity(p=>({...p,maxLoginAttempts:v}))} type="number" desc="Before account lockout" />
            </div>
          )}

          {activeTab === 'system' && (
            <div>
              <h2 className="text-white font-display font-semibold mb-4">System Information</h2>
              <div className="space-y-3">
                {[
                  ['Platform', 'AutoXchange PK v1.0.0'],
                  ['Frontend', 'Next.js 15.1 (App Router)'],
                  ['Backend', 'Express.js + Node.js'],
                  ['Database', 'MongoDB with Mongoose'],
                  ['Admin Panel', 'Next.js 15.1'],
                  ['Node Version', 'v20+'],
                  ['Environment', process.env.NODE_ENV || 'development'],
                  ['API Base URL', process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between py-2.5 border-b border-[#1a2540] last:border-0">
                    <span className="text-slate-500 text-sm">{k}</span>
                    <span className="text-slate-300 text-sm font-mono bg-[#111827] px-3 py-1 rounded-lg">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-[#1a2540]">
                <h3 className="text-white font-semibold text-sm mb-3">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => toast.success('Cache cleared!')} className="btn-secondary py-2 justify-center text-xs">
                    <Database className="w-4 h-4" /> Clear Cache
                  </button>
                  <a href="http://localhost:5000/api/health" target="_blank" rel="noopener noreferrer"
                    className="btn-secondary py-2 justify-center text-xs inline-flex items-center gap-2">
                    <Globe className="w-4 h-4" /> Check API Health
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
