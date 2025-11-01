import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Phone, Save } from "lucide-react";

interface PhoneNumberSettingsProps {
  showError?: boolean;
  onPhoneNumberSaved?: () => void;
}

const PhoneNumberSettings = ({ showError = false, onPhoneNumberSaved }: PhoneNumberSettingsProps) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchPhoneNumber();
  }, []);

  const fetchPhoneNumber = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from('profiles')
        .select('phone_number')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      if (data?.phone_number) {
        setPhoneNumber(data.phone_number);
      }
    } catch (error) {
      console.error('Error fetching phone number:', error);
    } finally {
      setFetching(false);
    }
  };

  const savePhoneNumber = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Validate phone number format (basic)
      const cleanPhone = phoneNumber.replace(/\D/g, '');
      if (cleanPhone.length < 10) {
        toast({
          title: "Invalid Phone Number",
          description: "Please enter a valid phone number with country code (e.g., +1234567890)",
          variant: "destructive"
        });
        return;
      }

      const { error } = await supabase
        .from('profiles')
        .update({ phone_number: phoneNumber.startsWith('+') ? phoneNumber : `+${cleanPhone}` })
        .eq('id', user.id);

      if (error) throw error;

      // Send test SMS
      try {
        const testResponse = await supabase.functions.invoke('test-sms', {
          body: { phoneNumber: phoneNumber.startsWith('+') ? phoneNumber : `+${cleanPhone}` }
        });

        if (testResponse.error) {
          console.error('Test SMS error:', testResponse.error);
          toast({
            title: "Phone Number Saved",
            description: `SMS setup incomplete: ${testResponse.error.message}. You may need to verify your number in Twilio or upgrade from trial account.`,
            variant: "destructive"
          });
          return;
        }

        const responseData = testResponse.data as { error?: string; success?: boolean };
        if (responseData?.error) {
          console.error('Test SMS error:', responseData.error);
          toast({
            title: "Phone Number Saved",
            description: `SMS test failed: ${responseData.error}. Check Twilio configuration.`,
            variant: "destructive"
          });
          return;
        }

        toast({
          title: "Phone Number Saved",
          description: "You'll now receive SMS alerts for SNIPER signals! Check your phone for a welcome message.",
        });
      } catch (testError) {
        console.error('Failed to send test SMS:', testError);
        toast({
          title: "Phone Number Saved",
          description: "Phone saved but SMS test failed. Check console for details.",
          variant: "destructive"
        });
      }
      
      onPhoneNumberSaved?.();
    } catch (error) {
      console.error('Error saving phone number:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save phone number",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="text-sm text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Phone className="w-4 h-4 text-muted-foreground" />
        <Label htmlFor="phone" className="text-sm font-medium">
          SMS Notifications
        </Label>
      </div>
      <p className="text-xs text-muted-foreground">
        Add your phone number to receive instant SMS alerts for trade setups
      </p>
      <div className="flex gap-2">
        <Input
          id="phone"
          type="tel"
          placeholder="+1234567890"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          className={`flex-1 transition-colors ${showError ? 'border-red-500 border-2 animate-pulse' : ''}`}
        />
        <Button 
          onClick={savePhoneNumber} 
          disabled={loading || !phoneNumber}
          size="sm"
        >
          <Save className="w-4 h-4 mr-2" />
          Save
        </Button>
      </div>
    </div>
  );
};

export default PhoneNumberSettings;