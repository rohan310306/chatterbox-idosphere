import { format } from "date-fns";

interface MessageStatusProps {
  status: string;
  timestamp: string;
}

export const MessageStatus = ({ status, timestamp }: MessageStatusProps) => (
  <div className="flex items-center justify-end gap-1 mt-1">
    <span className="text-xs opacity-70">
      {format(new Date(timestamp), 'h:mm a')}
    </span>
    <span className="text-xs opacity-70">
      {status === 'sent' ? '✓' : '✓✓'}
    </span>
  </div>
);