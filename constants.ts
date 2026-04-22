
import { Technician, Product } from './types';

export const MOCK_TECHS: Technician[] = [
  { id: '1', name: 'Mike R.', specialty: 'Appliance', rating: 4.9, price: 15, isOnline: true, avatarUrl: 'https://picsum.photos/100/100?random=1', lat: 40.7128, lng: -74.0060, reviews: 124, completedJobs: 342, isVerified: true },
  { id: '2', name: 'Sarah J.', specialty: 'Electronics', rating: 4.8, price: 20, isOnline: true, avatarUrl: 'https://picsum.photos/100/100?random=2', lat: 40.7148, lng: -74.0068, reviews: 89, completedJobs: 210, isVerified: true },
  { id: '3', name: 'David L.', specialty: 'Plumbing', rating: 4.7, price: 10, isOnline: false, avatarUrl: 'https://picsum.photos/100/100?random=3', lat: 40.7118, lng: -74.0048, reviews: 45, completedJobs: 98, isVerified: false },
  { id: '4', name: 'Amanda T.', specialty: 'Automotive', rating: 5.0, price: 18, isOnline: true, avatarUrl: 'https://picsum.photos/100/100?random=4', lat: 40.7138, lng: -74.0078, reviews: 156, completedJobs: 412, isVerified: true },
];

export const MOCK_PRODUCTS: Product[] = [
  { id: 'p1', sellerId: '1', sellerName: 'Mike R.', name: 'Multimeter Pro-X', price: 35.00, description: 'Perfect for appliance diagnostics.', category: 'Electronics', condition: 'New', imageUrl: 'https://picsum.photos/200/200?random=10' },
  { id: 'p2', sellerId: '1', sellerName: 'Mike R.', name: 'Heating Element (Universal)', price: 12.00, description: 'Fits most dryer models.', category: 'Appliance', condition: 'New', imageUrl: 'https://picsum.photos/200/200?random=11' },
];
