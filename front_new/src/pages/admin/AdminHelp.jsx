import React, { useState } from 'react';
import AdminNavigationBar from '../../components/admin/AdminNavigationBar';
import { Card, CardContent } from '../../components/ui/card';
import { HelpCircle, BarChart3, ShoppingBag, Package, Users, CreditCard, MessageSquare, TrendingUp, Coins, FileText, AlertCircle, CheckCircle, Info } from 'lucide-react';
import CustomAccordion from '../../components/CustomAccordion';

const AdminHelp = () => {
  const [expandedFilter, setExpandedFilter] = useState(0); // First section open by default

  const helpSections = [
    {
      title: 'Dashboard Overview',
      icon: BarChart3,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">What is the Dashboard?</h4>
            <p className="text-gray-600 text-sm">
              The Dashboard provides a comprehensive overview of your store's performance with real-time analytics including revenue, orders, products, customers, and payments.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Key Metrics Explained:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              <li><strong>Total Revenue:</strong> Sum of all accepted orders' total amount</li>
              <li><strong>Revenue by Payment Type:</strong> Breakdown of revenue by COD, ONLINE, or WHATSAPP</li>
              <li><strong>Average Order Value:</strong> Total revenue divided by number of accepted orders</li>
              <li><strong>Conversion Rate:</strong> Percentage of orders that are accepted (Accepted orders / Total orders)</li>
              <li><strong>Popular Products:</strong> Products ranked by user interactions (views, clicks, cart additions)</li>
            </ul>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-800 mb-1">Understanding Revenue Trend Chart</p>
                <p className="text-xs text-blue-700">
                  The chart shows Revenue (in ₹) and Order count over time. Revenue values are typically much higher than order counts because each order contains multiple items. This is normal - high revenue with lower order count means customers are buying more items per order.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Orders Management',
      icon: ShoppingBag,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Managing Orders</h4>
            <p className="text-gray-600 text-sm">
              Use the Orders page to view, filter, search, and manage all customer orders.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Features:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              <li><strong>Search:</strong> Search by Order ID, User ID, Customer Name, or Email</li>
              <li><strong>Filters:</strong> Filter by Status (Pending/Accepted/Denied), Payment Type, Date Range, Amount Range</li>
              <li><strong>Sort:</strong> Sort by Date (newest/oldest) or Amount (highest/lowest)</li>
              <li><strong>Bulk Actions:</strong> Select multiple orders to accept, deny, or delete at once</li>
              <li><strong>Export:</strong> Export filtered orders to CSV for reporting</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Order Statuses:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              <li><strong>Pending:</strong> Order placed but not yet processed</li>
              <li><strong>Accepted:</strong> Order approved and being processed</li>
              <li><strong>Denied:</strong> Order rejected (not fulfilled)</li>
              <li><strong>Paid:</strong> Payment completed for the order</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      title: 'Product Management',
      icon: Package,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Managing Products</h4>
            <p className="text-gray-600 text-sm">
              Create, update, delete, and manage your product catalog.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Product Fields:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              <li><strong>Name:</strong> Product display name</li>
              <li><strong>Description:</strong> Detailed product description</li>
              <li><strong>Category:</strong> Product category (e.g., Cakes, Cookies)</li>
              <li><strong>Price:</strong> Selling price (₹)</li>
              <li><strong>Compare At Price:</strong> Original/previous price for discount display</li>
              <li><strong>Stock Quantity:</strong> Available inventory count</li>
              <li><strong>Status:</strong> active (available) or out-of-stock</li>
            </ul>
          </div>
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-800 mb-1">Low Stock Alert</p>
                <p className="text-xs text-yellow-700">
                  Products with stock quantity less than 10 are automatically flagged as "Low Stock" in the Product Analytics page.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Product Analytics',
      icon: TrendingUp,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Understanding Product Analytics</h4>
            <p className="text-gray-600 text-sm">
              Track product performance, inventory levels, and sales metrics.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Metrics Explained:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              <li><strong>Best Sellers:</strong> Products ranked by quantity sold (from accepted orders)</li>
              <li><strong>Low Stock:</strong> Products with stock quantity less than 10</li>
              <li><strong>Out of Stock:</strong> Products with status set to "out-of-stock"</li>
              <li><strong>Stock Value:</strong> Total inventory value (quantity × price for all products)</li>
              <li><strong>Products by Category:</strong> Distribution of products across different categories</li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      title: 'Customer Analytics',
      icon: Users,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Understanding Customer Analytics</h4>
            <p className="text-gray-600 text-sm">
              Analyze customer behavior, lifetime value, and engagement metrics.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Metrics Explained:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              <li><strong>Total Customers:</strong> Total number of registered users</li>
              <li><strong>Active Customers (30d):</strong> Users who placed orders in the last 30 days</li>
              <li><strong>Top Customers:</strong> Customers ranked by total revenue generated</li>
              <li><strong>Repeat Customers:</strong> Customers who have placed more than one order</li>
              <li><strong>Average Lifetime Value:</strong> Average total revenue per customer</li>
            </ul>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <Info className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-emerald-800 mb-1">Customer Activity</p>
                <p className="text-xs text-emerald-700">
                  Active customers are determined by order placement. Users who haven't placed orders in the last 30 days are considered inactive. Check the User Activity section for detailed login and activity information.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Financial Reports',
      icon: Coins,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Understanding Financial Reports</h4>
            <p className="text-gray-600 text-sm">
              Comprehensive financial analytics with revenue trends, period comparisons, and breakdowns.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Period Selection:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              <li><strong>Today:</strong> Revenue and orders from today only</li>
              <li><strong>Last 7 Days:</strong> Data from the past week</li>
              <li><strong>This Month:</strong> Current month's data</li>
              <li><strong>This Year:</strong> Current year's data</li>
              <li><strong>Custom Range:</strong> Select any date range</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Revenue Breakdown:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              <li><strong>Revenue by Payment Type:</strong> Shows which payment method (COD, ONLINE, WHATSAPP) generates most revenue</li>
              <li><strong>Revenue by Status:</strong> Shows revenue from Accepted, Denied, Pending, and Paid orders</li>
              <li><strong>Growth Rate:</strong> Month-over-month growth percentage (positive = growth, negative = decline)</li>
            </ul>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-blue-800 mb-1">Understanding Revenue vs Orders</p>
                <p className="text-xs text-blue-700">
                  Revenue values are typically much higher than order counts because:
                  <br />• Each order contains multiple items (products)
                  <br />• Revenue = sum of all item prices in orders
                  <br />• Order count = number of transactions
                  <br />Example: 1 order with 5 items (₹500 each) = ₹2,500 revenue but only 1 order count.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'User Management',
      icon: Users,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Managing Users</h4>
            <p className="text-gray-600 text-sm">
              View all registered users, their details, and manage user accounts.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">User Information:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              <li><strong>Name:</strong> User's full name</li>
              <li><strong>Email:</strong> User's email address (login credential)</li>
              <li><strong>Mobile:</strong> User's phone number</li>
              <li><strong>Address:</strong> User's delivery address</li>
              <li><strong>Gender:</strong> User's gender</li>
              <li><strong>Registration Date:</strong> When the user created their account</li>
            </ul>
          </div>
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-5 w-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-rose-800 mb-1">Deleting Users</p>
                <p className="text-xs text-rose-700">
                  Deleting a user will also delete their cart. However, their orders are retained for audit purposes and business records.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Payments & Messages',
      icon: CreditCard,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Payment Management</h4>
            <p className="text-gray-600 text-sm">
              View all payment records and their status.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Payment Statuses:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              <li><strong>succeeded:</strong> Payment completed successfully</li>
              <li><strong>failed:</strong> Payment attempt failed</li>
              <li><strong>requires_action:</strong> Payment initiated but awaiting completion</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Messages (WhatsApp Notifications):</h4>
            <p className="text-gray-600 text-sm">
              View all WhatsApp notifications sent to customers for order confirmations and payment updates.
            </p>
          </div>
        </div>
      ),
    },
    {
      title: 'Export & Reports',
      icon: FileText,
      content: (
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Exporting Data</h4>
            <p className="text-gray-600 text-sm">
              Most analytics pages have export functionality to download data as CSV files.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Available Exports:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
              <li><strong>Orders:</strong> Export filtered orders with customer details</li>
              <li><strong>Revenue Reports:</strong> Monthly revenue trends and breakdowns</li>
              <li><strong>Product Analytics:</strong> Best sellers, low stock, out of stock products</li>
              <li><strong>Customer Analytics:</strong> Top customers, repeat customers</li>
            </ul>
          </div>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-start gap-2">
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-green-800 mb-1">Export Tip</p>
                <p className="text-xs text-green-700">
                  Exports reflect the current filters and search criteria. Apply filters first, then export to get specific data sets.
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <AdminNavigationBar />
      
      <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-0 shadow-lg">
          <CardContent className="p-8">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-gradient-to-br from-rose-200 to-pink-200">
                <HelpCircle className="h-8 w-8 text-rose-600" />
              </div>
              <div>
                <h1 className="text-4xl font-serif text-rose-700 mb-2">Admin Panel Guide</h1>
                <p className="text-rose-600">Complete guide to using the Admin Panel effectively</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="space-y-4">
              {helpSections.map((section, index) => {
                const Icon = section.icon;
                return (
                  <CustomAccordion
                    key={index}
                    title={
                      <div className="flex items-center gap-3">
                        <Icon className="h-5 w-5 text-rose-600" />
                        <span className="font-semibold text-gray-800">{section.title}</span>
                      </div>
                    }
                    value={index}
                    expandedFilter={expandedFilter}
                    onToggle={setExpandedFilter}
                  >
                    {section.content}
                  </CustomAccordion>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Info className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-gray-800 mb-2">Need More Help?</h3>
                <p className="text-sm text-gray-600">
                  For technical support or additional questions, please refer to the API documentation or contact your system administrator.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AdminHelp;

