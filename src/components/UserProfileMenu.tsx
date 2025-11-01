import { useState, useEffect } from "react";
import { LogOut, Radio } from "lucide-react";
import { Button } from "./ui/button";
import { supabase } from "../lib/supabase";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Switch } from "./ui/switch";
import { Session } from "@supabase/supabase-js";
import LiveClock from "./LiveClock";
import PhoneNumberSettings from "./PhoneNumberSettings";

interface UserProfileMenuProps {
  session: Session;
  onSignOut: () => void;
  liveTradingEnabled: boolean;
  onLiveTradingToggle: (enabled: boolean) => void;
}

// Generate a cute crypto-style avatar symbol based on user email
const generateAvatar = (email: string): string => {
  const cryptoSymbols = ["₿", "Ξ", "◎", "Ð", "Ł", "Ӿ", "⟠", "◈", "◆", "◇"];
  const charCode = email.charCodeAt(0) + email.charCodeAt(email.length - 1);
  return cryptoSymbols[charCode % cryptoSymbols.length];
};

// Generate a gradient color based on user email
const generateGradient = (email: string): string => {
  const colors = [
    "from-yellow-400 to-orange-500",
    "from-orange-400 to-red-500",
    "from-amber-400 to-yellow-500",
    "from-yellow-300 to-orange-400",
    "from-orange-300 to-amber-500",
  ];
  const charCode = email.charCodeAt(0);
  return colors[charCode % colors.length];
};

const UserProfileMenu = ({ session, onSignOut, liveTradingEnabled, onLiveTradingToggle }: UserProfileMenuProps) => {
  const [open, setOpen] = useState(false);
  const [showPhoneError, setShowPhoneError] = useState(false);
  const [hasPhoneNumber, setHasPhoneNumber] = useState(false);
  const [userPlan, setUserPlan] = useState<'novice' | 'student' | 'trader'>('novice');
  const userEmail = session.user.email || "User";
  const userName = userEmail.split("@")[0];
  const avatar = generateAvatar(userEmail);
  const gradient = generateGradient(userEmail);

  const checkUserPlan = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('subscription_tier')
        .eq('id', session.user.id)
        .single();

      if (error) throw error;

      // Map database tiers to UI display names
      const tierMap: Record<string, 'novice' | 'student' | 'trader'> = {
        'BASIC': 'novice',
        'INTERMEDIATE': 'student',
        'PREMIUM': 'trader'
      };

      const plan = tierMap[data?.subscription_tier || 'BASIC'] || 'novice';
      setUserPlan(plan);
      return plan;
    } catch (error) {
      console.error('Error checking plan:', error);
      setUserPlan('novice');
      return 'novice';
    }
  };

  const checkPhoneNumber = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('phone_number')
      .eq('id', session.user.id)
      .single();
    
    setHasPhoneNumber(!!data?.phone_number);
    return !!data?.phone_number;
  };

  const handleLiveTradingToggle = async (enabled: boolean) => {
    if (enabled) {
      // Check phone number
      const hasPhone = await checkPhoneNumber();
      if (!hasPhone) {
        setShowPhoneError(true);
        setTimeout(() => setShowPhoneError(false), 3000);
        alert("Phone Number Required\n\nPlease add your phone number in SMS Notifications to receive trade alerts.");
        return;
      }
    }
    setShowPhoneError(false);
    onLiveTradingToggle(enabled);
  };

  const handlePhoneNumberSaved = () => {
    setShowPhoneError(false);
    checkPhoneNumber();
  };

  // Check plan on mount
  useEffect(() => {
    checkUserPlan();
  }, [session.user.id]);

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="relative h-10 w-10 p-0 hover:bg-transparent group"
        >
          {/* 3 Dashboard Lines with Gradient + Live Indicator */}
          <div className="flex flex-col gap-1 items-center justify-center w-full h-full">
            {liveTradingEnabled && (
              <div className="absolute -top-1 -right-1 w-3 h-3">
                <span className="flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
              </div>
            )}
            <div className="w-6 h-0.5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all group-hover:w-7" />
            <div className="w-6 h-0.5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all group-hover:w-5" />
            <div className="w-6 h-0.5 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full transition-all group-hover:w-7" />
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64 bg-card/95 backdrop-blur-sm border-border z-50">
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center gap-3">
            {/* Crypto-style Avatar */}
            <div
              className={`w-12 h-12 rounded-full bg-gradient-to-br ${gradient} flex items-center justify-center text-2xl font-bold text-white shadow-lg`}
            >
              {avatar}
            </div>
            <div className="flex flex-col space-y-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium leading-none text-foreground capitalize">
                  {userName}
                </p>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  userPlan === 'trader' 
                    ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-black' 
                    : userPlan === 'student'
                    ? 'bg-gradient-to-r from-blue-400 to-purple-500 text-white'
                    : 'bg-gradient-to-r from-gray-400 to-gray-500 text-white'
                }`}>
                  {userPlan}
                </span>
              </div>
              <p className="text-xs leading-none text-muted-foreground truncate max-w-[140px]">
                {userEmail}
              </p>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-border" />
        
        {/* Live Trading Switch - Available for all users */}
        <div className="px-2 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio className={`h-4 w-4 ${liveTradingEnabled ? 'text-green-500 animate-pulse' : 'text-muted-foreground'}`} />
              <div className="flex flex-col">
                <span className="text-sm font-medium text-foreground">Live Trading</span>
                <span className="text-xs text-muted-foreground">Auto-scan & alerts</span>
              </div>
            </div>
            <Switch
              checked={liveTradingEnabled}
              onCheckedChange={handleLiveTradingToggle}
              className="data-[state=checked]:bg-green-500"
            />
          </div>
        </div>
        
        <DropdownMenuSeparator className="bg-border" />
        
        {/* Live Clock */}
        <div className="px-3 py-2 bg-gradient-to-r from-primary/10 to-primary/5">
          <LiveClock />
        </div>
        
        <DropdownMenuSeparator className="bg-border" />
        
        {/* Phone Number Settings */}
        <div className="px-3 py-2">
          <PhoneNumberSettings 
            showError={showPhoneError}
            onPhoneNumberSaved={handlePhoneNumberSaved}
          />
        </div>
        
        <DropdownMenuSeparator className="bg-border" />
        <DropdownMenuItem
          className="cursor-pointer text-foreground hover:bg-accent"
          onClick={onSignOut}
        >
          <LogOut className="mr-2 h-4 w-4" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserProfileMenu;
