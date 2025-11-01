import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet";
import { Button } from "./ui/button";
import { Bell } from "lucide-react";

export default function TradeHistorySheet({ unreadCount, onOpen }) {
  return (
    <Sheet onOpenChange={onOpen}>
      <SheetTrigger asChild>
        <Button variant="secondary" size="icon" className="relative hover:bg-primary/10">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Trade History</SheetTitle>
        </SheetHeader>
        <div className="py-4">
          <p>Trade history will be displayed here.</p>
        </div>
      </SheetContent>
    </Sheet>
  );
}