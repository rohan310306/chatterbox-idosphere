import { FileIcon } from "lucide-react";

interface MessageContentProps {
  content: string;
  fileUrl: string | null;
  isOwnMessage: boolean;
}

export const MessageContent = ({ content, fileUrl, isOwnMessage }: MessageContentProps) => {
  const isImage = fileUrl?.match(/\.(jpg|jpeg|png|gif|webp)$/i);

  return (
    <div
      className={`p-3 rounded-lg ${
        isOwnMessage
          ? "bg-primary text-primary-foreground"
          : "bg-muted"
      } max-w-[80%] break-words shadow-sm hover:shadow transition-shadow duration-200`}
    >
      {fileUrl && (
        isImage ? (
          <img
            src={fileUrl}
            alt="Shared image"
            className="max-w-full rounded-lg mb-2 max-h-[300px] object-contain"
            onError={(e) => {
              console.error('Image failed to load:', fileUrl);
              e.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <a
            href={fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-blue-500 hover:text-blue-600"
          >
            <FileIcon className="h-4 w-4" />
            Download Attachment
          </a>
        )
      )}
      {content}
    </div>
  );
};