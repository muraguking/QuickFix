
export type AppMode = 'home' | 'camera' | 'audio' | 'text' | 'results' | 'technicians' | 'profile' | 'maintenance' | 'inventory' | 'product-marketplace' | 'product-detail' | 'chat' | 'biometric-verification' | 'subscription' | 'camera-avatar' | 'privacy-settings' | 'app-preferences' | 'registration' | 'booking';

export type SubscriptionTierId = 'free' | 'plus' | 'pro';

export type AnalysisType = 'repair' | 'safety' | 'shopping' | 'inventory' | 'diy';

export type PaymentMethod = 'card' | 'mpesa' | 'paypal' | 'skrill' | 'googlepay' | 'applepay';

export enum Severity {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical',
  SAFE = 'Safe',
  EFFICIENT = 'Efficient',
  INEFFICIENT = 'Inefficient'
}

export interface Tool {
  name: string;
  price: string;
  link: string;
}

export interface AnalysisResult {
  type: AnalysisType;
  title: string;
  subtitle: string;
  description: string;
  severity?: Severity;
  primaryListTitle?: string;
  primaryListItems: string[];
  secondaryListTitle?: string;
  secondaryListItems: string[];
  stats?: { label: string; value: string; icon?: string }[];
  recommendation?: string;
  requiredTools?: Tool[];
}

export interface Technician {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  price: number;
  isOnline: boolean;
  avatarUrl: string;
  distance?: number;
  lat: number;
  lng: number;
  reviews?: number;
  completedJobs?: number;
  isVerified?: boolean;
}

export interface Booking {
  id: string;
  technicianId: string;
  userId: string;
  status: 'searching' | 'accepted' | 'arriving' | 'in-progress' | 'completed' | 'cancelled';
  repairId?: string;
  createdAt: Date;
  estimatedArrival?: number; // minutes
  technicianLocation?: { lat: number; lng: number };
}

export interface SubscriptionTier {
  id: SubscriptionTierId;
  name: string;
  price: string;
  features: string[];
  color?: string;
}

export interface MaintenanceItem {
  id: string;
  name: string;
  dueDate: string;
  interval: string;
  lastServiced?: string;
  category: 'car' | 'home' | 'appliance';
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  status: 'ok' | 'low' | 'expired';
  category: string;
}

export interface Product {
  id: string;
  sellerId: string;
  sellerName: string;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl: string;
  condition: 'New' | 'Used';
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  timestamp: Date;
  type: 'text' | 'system' | 'video-request' | 'call-request' | 'location-request' | 'location-share';
  metadata?: any; 
}

export interface ChatSession {
  id: string;
  expertId: string;
  expertName: string;
  productId?: string;
  productName?: string;
  productPrice?: number;
  messages: ChatMessage[];
  isLocationShared: boolean;
}
