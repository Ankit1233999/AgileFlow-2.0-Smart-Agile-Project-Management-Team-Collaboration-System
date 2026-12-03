import { useState } from 'react';
import { Lock, LogOut, Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials, isValidEmail } from '../utils/helpers';

export default function Settings() {
  const { user, updateProfile, changePassword, logout } = useAuth();

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    role: user?.role || 'Developer',
  });
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' });

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) {
      setProfileMsg({ type: 'error', text: 'Name cannot be empty.' });
      return;
    }
    if (!isValidEmail(profileForm.email)) {
      setProfileMsg({ type: 'error', text: 'Enter a valid email address.' });
      return;
    }
    try {
      await updateProfile(profileForm);
      setProfileMsg({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message || 'Update failed.' });
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (!passwordForm.currentPassword) {
      setPasswordMsg({ type: 'error', text: 'Enter your current password.' });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordMsg({
        type: 'error',
        text: 'New password must be at least 6 characters.',
      });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMsg({ type: 'error', text: 'New passwords do not match.' });
      return;
    }

    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setPasswordMsg({
        type: 'success',
        text: 'Password updated successfully.',
      });
    } catch (err) {
      setPasswordMsg({
        type: 'error',
        text: err.message || 'Password update failed.',
      });
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Profile &amp; Settings</h1>
          <p className="page-subtitle">
            Manage your account information and security preferences
          </p>
        </div>
        <button className="btn btn-danger" onClick={logout}>
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>

      <div className="settings-grid">
        <div className="card">
          <div className="settings-profile-banner">
            <div className="avatar avatar-lg">{getInitials(user?.name)}</div>
            <div>
              <h3>{user?.name}</h3>
              <p className="muted-text">{user?.email}</p>
              <span className="badge badge-info">{user?.role}</span>
            </div>
          </div>

          <h3 className="section-title">
            <User size={17} /> Edit Profile
          </h3>

          <form onSubmit={handleProfileSave} className="modal-form">
            {profileMsg.text && (
              <div
                className={
                  profileMsg.type === 'error' ? 'form-error' : 'form-success'
                }
              >
                {profileMsg.text}
              </div>
            )}

            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, name: e.target.value }))
                }
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={profileForm.email}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, email: e.target.value }))
                }
              />
            </div>

            <div className="form-group">
              <label>Role</label>
              <select
                value={profileForm.role}
                onChange={(e) =>
                  setProfileForm((p) => ({ ...p, role: e.target.value }))
                }
              >
                <option value="Project Lead">Project Lead</option>
                <option value="Developer">Developer</option>
                <option value="Frontend Developer">Frontend Developer</option>
                <option value="Backend Developer">Backend Developer</option>
                <option value="UI/UX Designer">UI/UX Designer</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary">
              <Save size={16} />
              <span>Save Profile</span>
            </button>
          </form>
        </div>

        <div className="card">
          <h3 className="section-title">
            <Lock size={17} /> Change Password
          </h3>

          <form onSubmit={handlePasswordChange} className="modal-form">
            {passwordMsg.text && (
              <div
                className={
                  passwordMsg.type === 'error' ? 'form-error' : 'form-success'
                }
              >
                {passwordMsg.text}
              </div>
            )}

            <div className="form-group">
              <label>Current Password</label>
              <input
                type="password"
                placeholder="Enter current password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({
                    ...p,
                    currentPassword: e.target.value,
                  }))
                }
              />
            </div>

            <div className="form-group">
              <label>New Password</label>
              <input
                type="password"
                placeholder="Min 6 characters"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({
                    ...p,
                    newPassword: e.target.value,
                  }))
                }
              />
            </div>

            <div className="form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                placeholder="Repeat new password"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm((p) => ({
                    ...p,
                    confirmPassword: e.target.value,
                  }))
                }
              />
            </div>

            <button type="submit" className="btn btn-primary">
              <Lock size={16} />
              <span>Update Password</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
