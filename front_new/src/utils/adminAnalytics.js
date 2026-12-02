/**
 * Admin Analytics Utilities
 * Functions to calculate statistics and analytics from API data
 */

/**
 * Normalize payment type to standard format (case-insensitive)
 */
const normalizePaymentType = (type) => {
  if (!type) return 'COD';
  const normalized = type.trim().toUpperCase();
  // Map common variations to standard values
  if (normalized === 'ONLINE' || normalized === 'ONLINE_PAYMENT' || normalized === 'STRIPE') return 'ONLINE';
  if (normalized === 'COD' || normalized === 'CASH_ON_DELIVERY' || normalized === 'OFFLINE') return 'COD';
  if (normalized === 'WHATSAPP' || normalized === 'WHATSAPP_PAYMENT') return 'WHATSAPP';
  return normalized; // Return uppercase version
};

/**
 * Normalize order status to standard format (case-insensitive)
 */
const normalizeOrderStatus = (status) => {
  if (!status) return 'Pending';
  const normalized = status.trim();
  // Standard status values: Pending, Accepted, Denied, Paid
  if (normalized.toLowerCase() === 'pending') return 'Pending';
  if (normalized.toLowerCase() === 'accepted') return 'Accepted';
  if (normalized.toLowerCase() === 'denied') return 'Denied';
  if (normalized.toLowerCase() === 'paid') return 'Paid';
  return normalized; // Return as-is if not recognized
};

/**
 * Normalize payment method to standard format (case-insensitive)
 */
const normalizePaymentMethod = (method) => {
  if (!method) return 'unknown';
  const normalized = method.trim().toLowerCase();
  // Map common variations
  if (normalized === 'online' || normalized === 'online_payment' || normalized === 'stripe') return 'online';
  if (normalized === 'cod' || normalized === 'cash_on_delivery' || normalized === 'offline') return 'cod';
  if (normalized === 'whatsapp' || normalized === 'whatsapp_payment') return 'whatsapp';
  return normalized; // Return lowercase version
};

/**
 * Calculate revenue analytics from orders
 */
export const calculateRevenue = (orders) => {
  if (!orders || orders.length === 0) {
    return {
      total: 0,
      byPaymentType: {},
      byStatus: {},
      averageOrderValue: 0,
      acceptedRevenue: 0,
      deniedRevenue: 0,
    };
  }

  // Normalize status comparisons for case-insensitive matching
  const accepted = orders.filter(o => normalizeOrderStatus(o.status) === 'Accepted');
  const denied = orders.filter(o => normalizeOrderStatus(o.status) === 'Denied');
  
  const total = accepted.reduce((sum, o) => sum + (o.total_amount || 0), 0);
  const acceptedRevenue = total;
  const deniedRevenue = denied.reduce((sum, o) => sum + (o.total_amount || 0), 0);
  
  const byPaymentType = accepted.reduce((acc, o) => {
    const type = normalizePaymentType(o.payment_type);
    acc[type] = (acc[type] || 0) + (o.total_amount || 0);
    return acc;
  }, {});

  const byStatus = orders.reduce((acc, o) => {
    const status = normalizeOrderStatus(o.status);
    acc[status] = (acc[status] || 0) + (o.total_amount || 0);
    return acc;
  }, {});

  const averageOrderValue = accepted.length > 0 ? total / accepted.length : 0;

  return {
    total,
    byPaymentType,
    byStatus,
    averageOrderValue,
    acceptedRevenue,
    deniedRevenue,
    acceptedCount: accepted.length,
    deniedCount: denied.length,
  };
};

/**
 * Calculate order analytics
 */
export const calculateOrderAnalytics = (orders) => {
  if (!orders || orders.length === 0) {
    return {
      total: 0,
      byPaymentType: {},
      byStatus: {},
      conversionRate: 0,
      averageItemsPerOrder: 0,
      totalItems: 0,
    };
  }

  const accepted = orders.filter(o => normalizeOrderStatus(o.status) === 'Accepted');
  const conversionRate = orders.length > 0 ? (accepted.length / orders.length) * 100 : 0;
  
  const totalItems = orders.reduce((sum, o) => sum + (o.total_items || 0), 0);
  const averageItemsPerOrder = orders.length > 0 ? totalItems / orders.length : 0;

  const byPaymentType = orders.reduce((acc, o) => {
    const type = normalizePaymentType(o.payment_type);
    acc[type] = (acc[type] || 0) + 1;
    return acc;
  }, {});

  const byStatus = orders.reduce((acc, o) => {
    const status = normalizeOrderStatus(o.status);
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});

  return {
    total: orders.length,
    byPaymentType,
    byStatus,
    conversionRate,
    averageItemsPerOrder,
    totalItems,
    acceptedCount: accepted.length,
    pendingCount: orders.filter(o => normalizeOrderStatus(o.status) === 'Pending').length,
    deniedCount: orders.filter(o => normalizeOrderStatus(o.status) === 'Denied').length,
  };
};

/**
 * Get best selling products from orders
 */
export const getBestSellers = (orders) => {
  if (!orders || orders.length === 0) return [];

  const sales = {};
  
  orders.forEach(order => {
    if (normalizeOrderStatus(order.status) === 'Accepted' && order.items) {
      order.items.forEach(item => {
        const id = item.product_id;
        if (!sales[id]) {
          sales[id] = {
            product_id: id,
            product_name: item.product_name || 'Unknown Product',
            quantity: 0,
            revenue: 0,
            orderCount: 0,
          };
        }
        sales[id].quantity += item.quantity || 0;
        sales[id].revenue += item.subtotal || 0;
        sales[id].orderCount += 1;
      });
    }
  });

  return Object.values(sales).sort((a, b) => b.quantity - a.quantity);
};

/**
 * Calculate product performance metrics
 */
export const calculateProductMetrics = (products, orders) => {
  if (!products || products.length === 0) {
    return {
      total: 0,
      lowStock: [],
      outOfStock: [],
      byCategory: {},
      byStatus: {},
    };
  }

  const lowStock = products.filter(p => 
    p.stock_qty !== undefined && p.stock_qty < 10 && p.stock_qty > 0
  );
  
  const outOfStock = products.filter(p => (p.status || '').toLowerCase() === 'out-of-stock');

  const byCategory = products.reduce((acc, p) => {
    const cat = p.category || 'uncategorized';
    acc[cat] = (acc[cat] || 0) + 1;
    return acc;
  }, {});

  const byStatus = products.reduce((acc, p) => {
    const status = p.status || 'active';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});

  // Calculate revenue by product
  const productRevenue = {};
    if (orders) {
      orders.forEach(order => {
        if (normalizeOrderStatus(order.status) === 'Accepted' && order.items) {
        order.items.forEach(item => {
          const id = item.product_id;
          productRevenue[id] = (productRevenue[id] || 0) + (item.subtotal || 0);
        });
      }
    });
  }

  return {
    total: products.length,
    lowStock,
    outOfStock,
    byCategory,
    byStatus,
    productRevenue,
  };
};

/**
 * Calculate user/customer analytics
 */
export const calculateUserAnalytics = (users, orders) => {
  if (!users || users.length === 0) {
    return {
      total: 0,
      activeUsers: [],
      topCustomers: [],
      repeatCustomers: [],
      averageLifetimeValue: 0,
    };
  }

  // Calculate user orders
  const userOrders = {};
  if (orders) {
    orders.forEach(order => {
      const userId = order.user_id;
      if (userId) {
        if (!userOrders[userId]) {
          userOrders[userId] = {
            userId,
            orderCount: 0,
            totalRevenue: 0,
            orders: [],
          };
        }
        userOrders[userId].orderCount++;
        // Only count revenue from accepted orders (real revenue)
        if (normalizeOrderStatus(order.status) === 'Accepted') {
          userOrders[userId].totalRevenue += order.total_amount || 0;
        }
        userOrders[userId].orders.push(order);
      }
    });
  }

  // Active users (placed orders in last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const activeUserIds = new Set();
  
  if (orders) {
    orders.forEach(order => {
      const orderDate = new Date(order.created_at);
      if (orderDate >= thirtyDaysAgo) {
        activeUserIds.add(order.user_id);
      }
    });
  }

  const activeUsers = users.filter(u => activeUserIds.has(u._id));

  // Top customers - only include customers that exist in users array
  const topCustomers = Object.values(userOrders)
    .map(uo => {
      const user = users.find(u => u._id === uo.userId);
      // Only include if user exists
      if (!user) return null;
      return {
        ...uo,
        userName: user.name || 'Unknown',
        userEmail: user.email || '',
        userMob: user.mob || '',
      };
    })
    .filter(customer => customer !== null) // Filter out null entries (deleted users)
    .sort((a, b) => b.totalRevenue - a.totalRevenue)
    .slice(0, 10);

  // Repeat customers - only include customers that exist in users array
  const repeatCustomers = Object.values(userOrders)
    .filter(uo => uo.orderCount > 1)
    .map(uo => {
      const user = users.find(u => u._id === uo.userId);
      // Only include if user exists
      if (!user) return null;
      return {
        ...uo,
        userName: user.name || 'Unknown',
        userEmail: user.email || '',
      };
    })
    .filter(customer => customer !== null); // Filter out null entries (deleted users)

  // Calculate total revenue from all user orders (only accepted orders count as revenue)
  const totalRevenue = Object.values(userOrders).reduce((sum, uo) => sum + uo.totalRevenue, 0);
  // Average lifetime value = total revenue / number of users who actually placed orders
  // This gives a more accurate average since it only divides by users who have orders
  const usersWithOrders = Object.keys(userOrders).length;
  const averageLifetimeValue = usersWithOrders > 0 ? totalRevenue / usersWithOrders : 0;

  return {
    total: users.length,
    activeUsers: activeUsers.length,
    topCustomers,
    repeatCustomers,
    averageLifetimeValue,
    totalRevenue,
  };
};

/**
 * Calculate payment analytics
 * Only counts final states (succeeded/failed) for success rate calculation
 */
export const calculatePaymentAnalytics = (payments) => {
  if (!payments || payments.length === 0) {
    return {
      total: 0,
      byMethod: {},
      byStatus: {},
      successRate: 0,
      failedPayments: [],
      succeededCount: 0,
      failedCount: 0,
      pendingCount: 0,
      canceledCount: 0,
      finalStateCount: 0, // Only succeeded + failed
    };
  }

  // Filter payments by status
  const succeeded = payments.filter(p => p.status === 'succeeded');
  const failed = payments.filter(p => p.status === 'failed');
  const pending = payments.filter(p => p.status === 'requires_action' || p.status === 'pending');
  const canceled = payments.filter(p => p.status === 'canceled');
  
  // Success rate should only be calculated from final states (succeeded + failed)
  // This gives a more accurate picture of payment success
  const finalStateCount = succeeded.length + failed.length;
  const successRate = finalStateCount > 0 ? (succeeded.length / finalStateCount) * 100 : 0;

  const byMethod = payments.reduce((acc, p) => {
    const method = normalizePaymentMethod(p.method);
    acc[method] = acc[method] || { total: 0, succeeded: 0, failed: 0, pending: 0, canceled: 0 };
    acc[method].total++;
    const status = (p.status || '').toLowerCase();
    if (status === 'succeeded') acc[method].succeeded++;
    else if (status === 'failed') acc[method].failed++;
    else if (status === 'requires_action' || status === 'pending') acc[method].pending++;
    else if (status === 'canceled') acc[method].canceled++;
    return acc;
  }, {});

  const byStatus = payments.reduce((acc, p) => {
    const status = p.status || 'unknown';
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {});

  return {
    total: payments.length,
    byMethod,
    byStatus,
    successRate,
    failedPayments: failed,
    succeededCount: succeeded.length,
    failedCount: failed.length,
    pendingCount: pending.length,
    canceledCount: canceled.length,
    finalStateCount, // Total payments with final states (succeeded + failed)
  };
};

/**
 * Group orders by date range
 */
export const groupOrdersByDate = (orders, period = 'day') => {
  if (!orders || orders.length === 0) return {};

  const grouped = {};
  
  orders.forEach(order => {
    const date = new Date(order.created_at);
    let key;
    
    if (period === 'day') {
      key = date.toISOString().split('T')[0];
    } else if (period === 'week') {
      const week = getWeekNumber(date);
      key = `${date.getFullYear()}-W${week}`;
    } else if (period === 'month') {
      key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    } else if (period === 'year') {
      key = String(date.getFullYear());
    }
    
    if (!grouped[key]) {
      grouped[key] = {
        date: key,
        orders: 0,
        revenue: 0,
        accepted: 0,
        denied: 0,
      };
    }
    
    grouped[key].orders++;
    const status = normalizeOrderStatus(order.status);
    if (status === 'Accepted') {
      grouped[key].revenue += order.total_amount || 0;
      grouped[key].accepted++;
    } else if (status === 'Denied') {
      grouped[key].denied++;
    }
  });

  return grouped;
};

/**
 * Get week number from date
 */
const getWeekNumber = (date) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
};

/**
 * Calculate revenue trends
 */
export const calculateRevenueTrends = (orders) => {
  const daily = groupOrdersByDate(orders, 'day');
  const weekly = groupOrdersByDate(orders, 'week');
  const monthly = groupOrdersByDate(orders, 'month');

  const dailyData = Object.values(daily).sort((a, b) => a.date.localeCompare(b.date));
  const weeklyData = Object.values(weekly).sort((a, b) => a.date.localeCompare(b.date));
  const monthlyData = Object.values(monthly).sort((a, b) => a.date.localeCompare(b.date));

  return {
    daily: dailyData,
    weekly: weeklyData,
    monthly: monthlyData,
  };
};

/**
 * Filter orders by date range
 */
export const filterOrdersByDateRange = (orders, startDate, endDate) => {
  if (!orders || orders.length === 0) return [];
  if (!startDate || !endDate) return orders;

  const start = new Date(startDate);
  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  return orders.filter(order => {
    const orderDate = new Date(order.created_at);
    return orderDate >= start && orderDate <= end;
  });
};

/**
 * Calculate stock value
 */
export const calculateStockValue = (products) => {
  if (!products || products.length === 0) return 0;

  return products.reduce((sum, p) => {
    const qty = p.stock_qty || 0;
    const price = p.price || 0;
    return sum + (qty * price);
  }, 0);
};

