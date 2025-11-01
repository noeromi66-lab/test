import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import NotificationsList from "./NotificationsList";

const NotificationBell = () => {
  const [count, setCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);

  const fetchUnreadCount = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) return;

      const { count: unreadCount, error } = await supabase
        .from('sms_alerts')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', session.user.id)
        .eq('read', false);

      if (error) throw error;
      setCount(unreadCount || 0);
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  useEffect(() => {
    fetchUnreadCount();

    // Subscribe to realtime updates
    const channel = supabase
      .channel('sms-alerts-count')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'sms_alerts'
        },
        () => {
          fetchUnreadCount();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <>
      <Button 
        variant="outline" 
        size="icon" 
        className="relative"
        onClick={() => setShowNotifications(true)}
      >
        <Bell className="w-5 h-5" />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#ff6b35] text-white text-xs rounded-full flex items-center justify-center animate-pulse ring-2 ring-[#ff6b35]/50">
            {count > 9 ? '9+' : count}
          </span>
        )}
      </Button>

      {showNotifications && (
        <NotificationsList onClose={() => setShowNotifications(false)} />
      )}
    </>
  );
};

export default NotificationBell;
