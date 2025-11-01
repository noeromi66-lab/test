import { useState } from 'react';
import { Phone, Check, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface PhoneNumberSettingsProps {
  showError?: boolean;
  onPhoneNumberSaved?: () => void;
}

const PhoneNumberSettings = ({ showError, onPhoneNumberSaved }: PhoneNumberSettingsProps) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSavePhone = async () => {
    if (!phoneNumber) return;

    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('No user found');

      const { error } = await supabase
        .from('profiles')
        .update({ phone_number: phoneNumber })
        .eq('id', user.id);

      if (error) throw error;

      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      if (onPhoneNumberSaved) onPhoneNumberSaved();
    } catch (error) {
      console.error('Error saving phone number:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Phone className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm font-medium">SMS Notifications</span>
        {showError && (
          <AlertCircle className="w-4 h-4 text-destructive" />
        )}
      </div>
      <div className="flex gap-2">
        <input
          type="tel"
          placeholder="+1234567890"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
        />
        <button
          onClick={handleSavePhone}
          disabled={saving || !phoneNumber}
          className="inline-flex items-center justify-center rounded-md text-sm font-medium h-9 px-3 bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {saved ? <Check className="w-4 h-4" /> : 'Save'}
        </button>
      </div>
      {showError && (
        <p className="text-xs text-destructive">Phone number required for live trading</p>
      )}
    </div>
  );
};

export default PhoneNumberSettings;
