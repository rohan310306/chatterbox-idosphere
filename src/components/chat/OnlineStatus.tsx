import { format } from "date-fns";

interface OnlineStatusProps {
  lastSeen: string | null;
}

export const OnlineStatus = ({ lastSeen }: OnlineStatusProps) => {
  if (!lastSeen) return <span className="text-xs text-muted-foreground mt-1">Offline</span>;
  
  const lastSeenDate = new Date(lastSeen);
  const now = new Date();
  const diff = now.getTime() - lastSeenDate.getTime();
  const minutes = Math.floor(diff / 60000);
  
  let status = "Offline";
  if (minutes < 1) status = "Online";
  else if (minutes < 60) status = `Last seen ${minutes} min ago`;
  else status = `Last seen ${format(lastSeenDate, 'h:mm a')}`;

  return <span className="text-xs text-muted-foreground mt-1">{status}</span>;
};