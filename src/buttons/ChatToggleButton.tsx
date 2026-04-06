

import { MessageCircle, X } from 'lucide-react';

export default function ChatToggleButton({ isOpen, onClick, isHidden }: { isOpen: boolean, onClick: () => void, isHidden?: boolean }) {
  if (isHidden) return null;

  return (
    <button
      onClick={onClick}
      className={`fixed bottom-8 right-8 w-12 h-12 rounded-full flex items-center justify-center cursor-pointer z-[40] transition-all duration-300 shadow-lg 
        ${isOpen
          ? "bg-[linear-gradient(135deg,#1D546D_0%,#2A7A9B_100%)] text-white rotate-90"
          : "bg-[linear-gradient(135deg,#1D546D_0%,#2A7A9B_100%)] text-white hover:bg-[linear-gradient(135deg,#1D546D_0%,#2A7A9B_100%)]"
        }`}
    >
      {isOpen ? (
        <X className="w-5 h-5" />
      ) : (
        <MessageCircle className="w-5 h-5" />
      )}
    </button>
  );
}