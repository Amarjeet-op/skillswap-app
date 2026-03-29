'use client';

import { useState, useEffect } from "react";
import { Bell, Search, Menu, Trash2, Check, ExternalLink, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { 
  subscribeToNotifications, 
  markNotificationAsRead, 
  deleteNotification 
} from "@/lib/services/notificationService";
import { Notification } from "@/lib/types/notifications";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { navLinks } from "@/lib/constants/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { profile } = useAuth();
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || "");
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  // Safe formatter for relative time
  const formatNotificationDate = (timestamp: any) => {
    if (!timestamp) return "Just now";
    
    // Handle both Firestore Timestamp and native Date
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    
    // If it's still invalid, return fallback
    if (isNaN(date.getTime())) return "Recently";
    
    return formatDistanceToNow(date, { addSuffix: true });
  };
  
  const handleLogout = async () => {
    await auth.signOut();
    window.location.href = '/';
  };
  
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        const unsubNotifications = subscribeToNotifications(user.uid, (newList) => {
          setNotifications(newList);
          setUnreadCount(newList.filter(n => !n.isRead).length);
        });
        return () => unsubNotifications();
      } else {
        setNotifications([]);
        setUnreadCount(0);
      }
    });

    return () => unsubAuth();
  }, []);

  // Get page title from pathname
  const getTitle = (path: string) => {
    const parts = path.split('/');
    const last = parts[parts.length - 1];
    if (!last || last === 'dashboard') return 'Overview';
    return last.charAt(0).toUpperCase() + last.slice(1);
  };

  const performSearch = () => {
    const params = new URLSearchParams(searchParams.toString());
    if (searchQuery.trim()) {
      params.set('q', searchQuery.trim());
    } else {
      params.delete('q');
    }
    router.push(`/dashboard/marketplace?${params.toString()}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      performSearch();
    }
  };

  return (
    <header className="relative flex h-16 w-full shrink-0 items-center justify-between border-b border-border/40 bg-background/80 px-4 md:px-8 backdrop-blur-md z-30">
      <div className="flex items-center gap-4">
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetTrigger
            render={
              <Button variant="ghost" size="icon" className="md:hidden rounded-lg hover:bg-brand-light transition-colors" />
            }
          >
            <Menu className="h-5 w-5 text-ink" />
          </SheetTrigger>
          <SheetContent side="left" className="p-0 border-r border-border/40 w-[280px] bg-white">
            <SheetHeader className="h-16 flex items-center px-6 border-b border-border/40 justify-start flex-row gap-2">
              <SheetTitle className="font-logo text-brand text-xl tracking-tight">SkillSwap</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 p-4">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    href={link.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                      isActive 
                        ? 'bg-brand text-white shadow-lg shadow-brand/20' 
                        : 'text-ink-muted hover:bg-brand-light hover:text-brand'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {link.name}
                  </Link>
                );
              })}
              
              <div className="mt-8 pt-8 border-t border-border/10">
                <Button 
                  variant="ghost" 
                  className="w-full justify-start text-ink-muted hover:text-destructive hover:bg-destructive/5 font-bold rounded-xl py-6"
                  onClick={handleLogout}
                >
                  <LogOut className="w-5 h-5 mr-3" />
                  Sign Out
                </Button>
              </div>
            </nav>
          </SheetContent>
        </Sheet>
        <h2 className="hidden text-lg font-bold text-ink md:block">
          {getTitle(pathname)}
        </h2>
      </div>

      <div className="flex flex-1 items-center justify-center px-4 md:max-w-md">
        <div className="relative w-full max-w-sm hidden sm:block group">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={performSearch}
            className="absolute left-1 top-1/2 -translate-y-1/2 h-8 w-8 text-ink-faint hover:text-brand hover:bg-transparent transition-colors z-10"
          >
            <Search className="h-4 w-4" />
          </Button>
          <Input 
            placeholder="Search skills..." 
            className="h-10 w-full rounded-full border-border/60 bg-surface-secondary pl-10 focus:ring-brand/30 transition-all font-medium"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Popover>
          <PopoverTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="relative rounded-full w-10 h-10 text-ink-muted hover:bg-brand-light hover:text-brand transition-all active:scale-95"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute right-2.5 top-2.5 flex h-2 w-2 rounded-full bg-coral ring-2 ring-background animate-pulse"></span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 p-0 overflow-hidden border-border/50 shadow-xl" align="end">
            <div className="p-4 border-b border-border/50 bg-surface-secondary/50 flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink">Notifications</h3>
              {unreadCount > 0 && <Badge variant="secondary" className="bg-brand text-white text-[10px]">{unreadCount} New</Badge>}
            </div>
            <ScrollArea className="h-[350px]">
              {notifications.length === 0 ? (
                <div className="p-8 text-center text-ink-muted text-xs italic">
                  No notifications yet.
                </div>
              ) : (
                <div className="divide-y divide-border/20">
                  {notifications.map((n) => (
                    <div 
                      key={n.id} 
                      className={`p-4 hover:bg-brand-light/20 transition-colors relative group ${!n.isRead ? 'bg-brand/5' : ''}`}
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1 min-w-0" onClick={() => n.link && router.push(n.link)}>
                          <p className="text-xs font-bold text-ink truncate group-hover:text-brand transition-colors">{n.title}</p>
                          <p className="text-[11px] text-ink-muted line-clamp-2 mt-1 leading-relaxed">{n.message}</p>
                          <span className="text-[10px] text-ink-faint mt-2 block font-medium">
                            {formatNotificationDate(n.createdAt)}
                          </span>
                        </div>
                        <div className="flex flex-col gap-2">
                          {!n.isRead && (
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="h-7 w-7 rounded-full hover:bg-brand/10 hover:text-brand"
                              onClick={() => markNotificationAsRead(n.id)}
                            >
                              <Check className="h-3.5 w-3.5" />
                            </Button>
                          )}
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            className="h-7 w-7 rounded-full hover:text-destructive hover:bg-destructive/10"
                            onClick={() => deleteNotification(n.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                      {n.link && (
                        <div className="mt-3 flex justify-end">
                           <Link href={n.link} className="text-[10px] font-black text-brand uppercase tracking-wider flex items-center hover:underline">
                             View Details <ExternalLink className="w-2.5 h-2.5 ml-1" />
                           </Link>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </PopoverContent>
        </Popover>
      </div>
    </header>
  );
}
