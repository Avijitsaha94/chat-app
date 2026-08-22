import { format } from "date-fns";
import type { Message } from "@/lib/types";

interface Props {
  message: Message;
  isOwn: boolean;
  senderName?: string;
  showSenderName?: boolean;
}

export function MessageBubble({
  message,
  isOwn,
  senderName,
  showSenderName,
}: Props) {
  const time = (() => {
    try {
      return format(new Date(message.createdAt), "h:mm a");
    } catch {
      return "";
    }
  })();

  return (
    <div className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${
          isOwn
            ? "rounded-br-sm bg-neutral-900 text-white"
            : "rounded-bl-sm bg-white text-neutral-900 border border-neutral-200"
        }`}
      >
        {showSenderName && !isOwn && senderName && (
          <p className="mb-0.5 text-xs font-medium text-neutral-500">
            {senderName}
          </p>
        )}
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
        <p
          className={`mt-1 text-right text-[10px] ${
            isOwn ? "text-neutral-300" : "text-neutral-400"
          }`}
        >
          {time}
        </p>
      </div>
    </div>
  );
}
