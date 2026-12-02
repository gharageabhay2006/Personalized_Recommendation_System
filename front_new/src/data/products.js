export const products = [
  { id: 1, name: 'Strawberry Dream Cake', price: 45.99, category: 'Cakes', image: '🍓', description: 'Light vanilla sponge with fresh strawberry cream' },
  { id: 2, name: 'Chocolate Truffle Delight', price: 52.99, category: 'Cakes', image: '🍫', description: 'Rich dark chocolate with Belgian truffle layers' },
  { id: 3, name: 'Lemon Meringue Tart', price: 28.99, category: 'Pastries', image: '🍋', description: 'Zesty lemon curd topped with torched meringue' },
  { id: 4, name: 'Rose Macarons Box', price: 32.99, category: 'Macarons', image: '🌹', description: 'Delicate French macarons with rosewater filling' },
  { id: 5, name: 'Red Velvet Cupcakes', price: 24.99, category: 'Cupcakes', image: '🧁', description: 'Classic red velvet with cream cheese frosting' },
  { id: 6, name: 'Tiramisu Supreme', price: 38.99, category: 'Cakes', image: '☕', description: 'Italian classic with espresso-soaked ladyfingers' },
];

export const orders = [
  { id: 'ORD-001', date: '2025-10-28', status: 'Delivered', total: 78.98, items: 2 },
  { id: 'ORD-002', date: '2025-10-30', status: 'In Kitchen', total: 45.99, items: 1 },
  { id: 'ORD-003', date: '2025-11-01', status: 'Out for Delivery', total: 91.97, items: 3 },
];

export const getStatusColor = (status) => {
  const colors = {
    'Delivered': 'bg-green-100 text-green-800',
    'In Kitchen': 'bg-amber-100 text-amber-800',
    'Out for Delivery': 'bg-blue-100 text-blue-800',
    'Cancelled': 'bg-red-100 text-red-800'
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

