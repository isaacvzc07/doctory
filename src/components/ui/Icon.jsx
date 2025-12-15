import React from 'react';
import * as LucideIcons from 'lucide-react';

// Icon name mapping from old Heroicons names to Lucide names
const iconNameMap = {
  // Medical & Health
  'heart': 'Heart',
  'shield-check': 'ShieldCheck',
  'user-group': 'Users',
  'users': 'Users',
  'document-text': 'FileText',
  'clipboard-document-list': 'ClipboardList',
  
  // Actions & Status
  'check-circle': 'CheckCircle2',
  'x-circle': 'XCircle',
  'exclamation-triangle': 'AlertTriangle',
  'information-circle': 'Info',
  'clock': 'Clock',
  
  // Navigation & UI
  'magnifying-glass': 'Search',
  'cog': 'Settings',
  'bars-3': 'Menu',
  'x-mark': 'X',
  'chevron-down': 'ChevronDown',
  'chevron-right': 'ChevronRight',
  'chevron-left': 'ChevronLeft',
  'arrow-right-circle': 'ArrowRightCircle',
  'arrow-right-on-rectangle': 'LogOut',
  'home': 'Home',
  'question-mark-circle': 'HelpCircle',
  
  // Communication
  'chat-bubble-left-right': 'MessageSquare',
  'chat-bubble-left': 'MessageSquare',
  'phone': 'Phone',
  'envelope': 'Mail',
  'inbox': 'Inbox',
  
  // Business & Finance
  'credit-card': 'CreditCard',
  'currency-dollar': 'DollarSign',
  'chart-bar': 'BarChart3',
  'trophy': 'Trophy',
  'shopping-bag': 'ShoppingBag',
  
  // Technology
  'cpu-chip': 'Cpu',
  'cloud': 'Cloud',
  'server': 'Server',
  
  // General
  'star': 'Star',
  'eye': 'Eye',
  'eye-slash': 'EyeOff',
  'plus': 'Plus',
  'minus': 'Minus',
  'pencil': 'Pencil',
  'trash': 'Trash2',
  'arrow-up': 'ArrowUp',
  'arrow-down': 'ArrowDown',
  'arrow-left': 'ArrowLeft',
  'arrow-right': 'ArrowRight',
  'arrow-path': 'RefreshCw',
  'user-plus': 'UserPlus',
  
  // Calendar & Time
  'calendar-days': 'Calendar',
  'calendar': 'Calendar',
  
  // Video & Media
  'video-camera': 'Video',
  'camera': 'Camera',
  
  // Location & Maps
  'map-pin': 'MapPin',
  'map': 'Map',
  
  // Identification & Documents
  'identification': 'IdCard',
  'user': 'User',
  
  // Additional icons
  'language': 'Languages',
  'hand-thumb-up': 'ThumbsUp',
  'paper-airplane': 'Send',
  'device-phone-mobile': 'Smartphone',
  
  // File & Document
  'document': 'File',
  'photo': 'Image',
  'cloud-arrow-up': 'CloudUpload',
  
  // Security & Compliance
  'lock-closed': 'Lock',
  'key': 'Key',
  'shield-exclamation': 'ShieldAlert',
  
  // Gamification
  'gift': 'Gift',
  'fire': 'Flame',
  'bolt': 'Zap',
  
  // Specialty Icons
  'academic-cap': 'GraduationCap',
  'beaker': 'FlaskConical',
  'lab': 'FlaskConical',
  'cardiology': 'Heart',
  'neurology': 'Brain',
  'ophthalmology': 'Eye',
  'general-medicine': 'Stethoscope',
};

// Icon component with subtle, small sizing
const Icon = ({ 
  name, 
  size = 'sm', // Default to small for subtle appearance
  color = 'current', 
  className = '',
  ...props 
}) => {
  // Subtle size classes - smaller than before
  const sizeClasses = {
    xs: 'w-3 h-3',      // 12px - very subtle
    sm: 'w-3.5 h-3.5',  // 14px - subtle (default)
    md: 'w-4 h-4',      // 16px - small
    lg: 'w-4.5 h-4.5',  // 18px - medium-small
    xl: 'w-5 h-5',      // 20px - medium
    '2xl': 'w-6 h-6',   // 24px - large
  };

  const colorClasses = {
    current: 'text-current',
    primary: 'text-blue-600',
    secondary: 'text-gray-600',
    success: 'text-green-600',
    warning: 'text-yellow-600',
    error: 'text-red-600',
    white: 'text-white',
    gray: 'text-gray-500',
  };

  // Get Lucide icon name
  const lucideIconName = iconNameMap[name] || name;
  
  // Get the icon component from Lucide
  const IconComponent = LucideIcons[lucideIconName] || LucideIcons['Circle'];

  const sizeClass = sizeClasses[size] || sizeClasses.sm;
  const colorClass = colorClasses[color] || colorClasses.current;

  return (
    <IconComponent
      className={`${sizeClass} ${colorClass} ${className}`}
      strokeWidth={1.5}
      {...props}
    />
  );
};

// Convenience components for common icons
export const MedicalIcon = (props) => <Icon name="heart" {...props} />;
export const SuccessIcon = (props) => <Icon name="check-circle" {...props} />;
export const ErrorIcon = (props) => <Icon name="x-circle" {...props} />;
export const WarningIcon = (props) => <Icon name="exclamation-triangle" {...props} />;
export const InfoIcon = (props) => <Icon name="information-circle" {...props} />;
export const LoadingIcon = (props) => <Icon name="clock" {...props} />;
export const SearchIcon = (props) => <Icon name="magnifying-glass" {...props} />;
export const SettingsIcon = (props) => <Icon name="cog" {...props} />;
export const MenuIcon = (props) => <Icon name="bars-3" {...props} />;
export const CloseIcon = (props) => <Icon name="x-mark" {...props} />;
export const StarIconComponent = (props) => <Icon name="star" {...props} />;
export const TrophyIconComponent = (props) => <Icon name="trophy" {...props} />;
export const ChatIcon = (props) => <Icon name="chat-bubble-left-right" {...props} />;
export const EmailIcon = (props) => <Icon name="envelope" {...props} />;
export const ShieldIcon = (props) => <Icon name="shield-check" {...props} />;
export const LockIcon = (props) => <Icon name="lock-closed" {...props} />;
export const CpuIcon = (props) => <Icon name="cpu-chip" {...props} />;

export default Icon;
