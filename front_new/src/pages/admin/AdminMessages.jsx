import React, { useState, useEffect } from 'react';
import AdminNavigationBar from '../../components/admin/AdminNavigationBar';
import { Card, CardContent } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { Loader2, MessageSquare, Eye, Search, X } from 'lucide-react';
import { getAdminMessages } from '../../services/adminMessageService';

const AdminMessages = () => {
  const [messages, setMessages] = useState([]);
  const [allMessages, setAllMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChannel, setSelectedChannel] = useState('all');

  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getAdminMessages({ limit: 1000 });
      const fetchedMessages = response.items || [];
      setAllMessages(fetchedMessages);
      applyFilters(fetchedMessages);
    } catch (err) {
      setError(err.message || 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (allMessages.length > 0) {
      applyFilters(allMessages);
    }
  }, [searchQuery, selectedChannel]);

  const applyFilters = (messageList) => {
    let filtered = [...messageList];

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(m => 
        m._id?.toLowerCase().includes(query) ||
        m.content?.toLowerCase().includes(query) ||
        m.user_id?.toLowerCase().includes(query) ||
        m.order_id?.toLowerCase().includes(query)
      );
    }

    // Channel filter
    if (selectedChannel !== 'all') {
      filtered = filtered.filter(m => (m.channel || 'whatsapp') === selectedChannel);
    }

    setMessages(filtered);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedChannel('all');
  };

  const hasActiveFilters = searchQuery || selectedChannel !== 'all';

  const handleViewDetails = (message) => {
    setSelectedMessage(message);
    setIsDetailDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 to-pink-50">
      <AdminNavigationBar />
      
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <Card className="bg-gradient-to-r from-rose-100 to-pink-100 border-0 shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-serif text-rose-700 mb-2">WhatsApp Messages</h1>
                <p className="text-rose-600">View all notification messages sent to admin</p>
              </div>
              <div className="flex items-center gap-2">
                <MessageSquare className="h-8 w-8 text-rose-600" />
                <span className="text-2xl font-bold text-rose-700">{messages.length}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            {/* Filter Section */}
            <div className="mb-6 space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search by Message ID, Content, User ID, or Order ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 border-rose-200"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Channel</label>
                  <select
                    value={selectedChannel}
                    onChange={(e) => setSelectedChannel(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
                  >
                    <option value="all">All Channels</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="sms">SMS</option>
                    <option value="email">Email</option>
                  </select>
                </div>
                <div className="flex items-end">
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="w-full"
                    >
                      <X className="h-3 w-3 mr-1" />
                      Clear Filters
                    </Button>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
              </div>
            ) : messages.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No messages found</p>
                {hasActiveFilters && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="mt-4"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear Filters
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                  <span>
                    Showing <span className="font-bold text-rose-600">{messages.length}</span> of <span className="font-bold">{allMessages.length}</span> messages
                    {hasActiveFilters && <span className="ml-2 text-gray-500">(filtered)</span>}
                  </span>
                </div>
                {messages.map((message) => (
                  <Card key={message._id} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-3">
                            <MessageSquare className="h-5 w-5 text-rose-600" />
                            <div>
                              <h3 className="font-semibold">Message #{message._id.slice(-8).toUpperCase()}</h3>
                              <p className="text-sm text-gray-500">
                                Channel: {message.channel || 'whatsapp'} | 
                                {message.user_id && ` User: ${message.user_id.slice(-8)}`}
                                {message.order_id && ` | Order: ${message.order_id.slice(-8)}`}
                              </p>
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 p-4 rounded-lg mb-3">
                            <p className="text-sm text-gray-700 font-mono whitespace-pre-wrap line-clamp-3">
                              {message.content || 'No content'}
                            </p>
                          </div>

                          <p className="text-xs text-gray-500">
                            {message.created_at ? new Date(message.created_at).toLocaleString() : 'N/A'}
                          </p>
                        </div>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(message)}
                          className="border-rose-300 text-rose-600 hover:bg-rose-50"
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Message Details Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Message Details</DialogTitle>
          </DialogHeader>
          {selectedMessage && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Message ID</p>
                  <p className="font-semibold text-sm break-all">{selectedMessage._id}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Channel</p>
                  <p className="font-semibold">{selectedMessage.channel || 'N/A'}</p>
                </div>
                {selectedMessage.user_id && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">User ID</p>
                    <p className="font-semibold text-sm break-all">{selectedMessage.user_id}</p>
                  </div>
                )}
                {selectedMessage.order_id && (
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Order ID</p>
                    <p className="font-semibold text-sm break-all">{selectedMessage.order_id}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-gray-500 mb-1">Created At</p>
                  <p className="font-semibold text-sm">
                    {selectedMessage.created_at ? new Date(selectedMessage.created_at).toLocaleString() : 'N/A'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2">Message Content</p>
                <div className="bg-gray-50 p-4 rounded-lg border">
                  <pre className="text-sm text-gray-700 font-mono whitespace-pre-wrap">
                    {selectedMessage.content || 'No content'}
                  </pre>
                </div>
              </div>

              {selectedMessage.meta && Object.keys(selectedMessage.meta).length > 0 && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Metadata</p>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <pre className="text-sm text-gray-700 font-mono">
                      {JSON.stringify(selectedMessage.meta, null, 2)}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminMessages;

