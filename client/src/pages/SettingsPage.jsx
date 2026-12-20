import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { changePassword, updateProfile } from '../api/auth.js';
import { Button } from '../components/ui/button.jsx';
import { Card } from '../components/ui/card.jsx';
import { Input, Label, Select } from '../components/ui/input.jsx';
import { useAuth } from '../hooks/auth-context.js';
import { useTheme } from '../hooks/theme-context.js';
import { getErrorMessage } from '../lib/utils.js';

export function SettingsPage() {
  const { user, setUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [name, setName] = useState(user?.name || '');
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });

  async function handleProfile(event) {
    event.preventDefault();
    try {
      const updated = await updateProfile({ name, preferences: { theme } });
      setUser(updated);
      toast.success('Profile updated');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handlePassword(event) {
    event.preventDefault();
    try {
      await changePassword(passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      toast.success('Password updated');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleThemeChange(event) {
    const nextTheme = event.target.value;
    setTheme(nextTheme);
    try {
      const updated = await updateProfile({ preferences: { theme: nextTheme } });
      setUser(updated);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleLogout() {
    await logout();
    navigate('/login');
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="text-sm text-slate-500">Manage your profile, password and appearance.</p>
      </div>

      <Card>
        <h2 className="font-semibold">Profile</h2>
        <form className="mt-4 space-y-4" onSubmit={handleProfile}>
          <div>
            <Label htmlFor="name">Display name</Label>
            <Input id="name" value={name} onChange={(event) => setName(event.target.value)} />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={user?.email || ''} disabled />
          </div>
          <Button type="submit">Save profile</Button>
        </form>
      </Card>

      <Card>
        <h2 className="font-semibold">Appearance</h2>
        <div className="mt-4 max-w-xs">
          <Label htmlFor="theme">Theme</Label>
          <Select id="theme" value={theme} onChange={handleThemeChange}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </Select>
        </div>
      </Card>

      <Card>
        <h2 className="font-semibold">Change password</h2>
        <form className="mt-4 space-y-4" onSubmit={handlePassword}>
          <div>
            <Label htmlFor="currentPassword">Current password</Label>
            <Input
              id="currentPassword"
              type="password"
              value={passwords.currentPassword}
              onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })}
            />
          </div>
          <div>
            <Label htmlFor="newPassword">New password</Label>
            <Input
              id="newPassword"
              type="password"
              value={passwords.newPassword}
              onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })}
            />
          </div>
          <Button type="submit">Update password</Button>
        </form>
      </Card>

      <Button variant="danger" onClick={handleLogout}>
        Logout
      </Button>
    </div>
  );
}
