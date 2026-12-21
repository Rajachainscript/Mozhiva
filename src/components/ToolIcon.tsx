import {
  Briefcase,
  CheckCheck,
  Languages,
  Mail,
  MessageSquareReply,
  PenLine,
  Share2,
  SlidersHorizontal,
} from 'lucide-react';
import type { ToolId } from '../types';

interface ToolIconProps {
  toolId: ToolId;
  className?: string;
}

export function ToolIcon({ toolId, className = 'w-5 h-5' }: ToolIconProps) {
  switch (toolId) {
    case 'smart-reply':
      return <MessageSquareReply className={className} />;
    case 'message-generator':
      return <PenLine className={className} />;
    case 'tone-changer':
      return <SlidersHorizontal className={className} />;
    case 'email-writer':
      return <Mail className={className} />;
    case 'social-messages':
      return <Share2 className={className} />;
    case 'grammar-fix':
      return <CheckCheck className={className} />;
    case 'translation':
      return <Languages className={className} />;
    case 'professional':
      return <Briefcase className={className} />;
  }
}
