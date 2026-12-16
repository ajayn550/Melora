import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Lock, MessageSquare, Radio, Send, Store } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { messageService } from '../../services/messageService';
import { getSocketClient } from '../../services/socketClient';
import { useDemoStore } from '../../context/DemoStoreContext';
import EmptyState from '../../components/common/EmptyState';
import Badge from '../../components/common/Badge';

function formatTime(isoString) {
  try {
    return new Date(isoString).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export default function MessagesPage() {
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, loginAsDemoRole } = useAuth();
  const { showToast } = useDemoStore();

  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState(
    searchParams.get('conversationId') || null
  );
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);

  const loadConversations = async (preferredId = null) => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const list = await messageService.getConversations();
      setConversations(list);
      if (preferredId && list.some((c) => c.id === preferredId)) {
        setSelectedId(preferredId);
      } else if (list.length > 0 && !list.some((c) => c.id === selectedId)) {
        setSelectedId(list[0].id);
      }
    } catch {
      // ignore load error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations(searchParams.get('conversationId'));
  }, [isAuthenticated, user?.id, searchParams]);

  const activeConversation =
    conversations.find((c) => c.id === selectedId) || conversations[0] || null;

  useEffect(() => {
    if (!isAuthenticated || !activeConversation?.id) return undefined;

    const socket = getSocketClient();
    socket.emit('join_conversation', activeConversation.id);

    const handleIncoming = (incomingMsg) => {
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv.id !== incomingMsg.conversationId) return conv;
          if (conv.messages.some((m) => m.id === incomingMsg.id)) return conv;
          return {
            ...conv,
            messages: [...conv.messages, incomingMsg],
            updatedAt: incomingMsg.timestamp,
          };
        })
      );
    };

    socket.on('new_message', handleIncoming);
    return () => {
      socket.emit('leave_conversation', activeConversation.id);
      socket.off('new_message', handleIncoming);
    };
  }, [isAuthenticated, activeConversation?.id]);

  const handleSelectConversation = async (conv) => {
    setSelectedId(conv.id);
    await messageService.markConversationRead(conv.id);
    setConversations((prev) =>
      prev.map((c) =>
        c.id === conv.id
          ? {
              ...c,
              unreadByBuyer: user?.role === 'buyer' ? 0 : c.unreadByBuyer,
              unreadBySeller: user?.role === 'seller' ? 0 : c.unreadBySeller,
            }
          : c
      )
    );
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!activeConversation) return;
    if (!draft.trim()) {
      showToast('Write a message before sending', 'info');
      return;
    }

    const res = await messageService.sendMessage(activeConversation.id, draft);
    if (!res.ok) {
      showToast(res.error || 'Failed to send message', 'info');
      return;
    }

    setDraft('');
    if (res.conversation) {
      setConversations((prev) =>
        prev.map((c) => (c.id === res.conversation.id ? res.conversation : c))
      );
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={Lock}
          title="Sign In to Access Messages"
          description="Real-time buyer-seller messaging is secured with JWT authentication and saved in MongoDB."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={async () => {
                  const res = await loginAsDemoRole('buyer');
                  if (res.ok) showToast('Signed in as Demo Buyer');
                }}
                className="px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold hover:bg-terracotta-600"
              >
                Quick Demo Buyer
              </button>
              <Link
                to="/login"
                className="px-5 py-2.5 rounded-xl border border-cream-300 bg-white text-sm font-semibold text-charcoal-800 hover:bg-cream-100"
              >
                Go to Login
              </Link>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-semibold text-charcoal-900">
            Buyer &amp; Seller Messages
          </h1>
          <p className="text-sm text-charcoal-600 mt-1">
            Discuss customization preferences, pickup timing, and order updates directly.
          </p>
        </div>

        <Badge tone="sage">
          <Radio className="w-3.5 h-3.5" aria-hidden="true" />
          Live Socket.IO + MongoDB Connected
        </Badge>
      </div>

      {loading && conversations.length === 0 ? (
        <div className="h-96 rounded-3xl bg-cream-100 animate-pulse" />
      ) : conversations.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No conversations yet"
          description="Visit a seller's storefront or product page and click Contact Seller to start chatting."
          action={
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold"
            >
              <Store className="w-4 h-4" aria-hidden="true" />
              Browse Creators
            </Link>
          }
        />
      ) : (
        <div className="bg-white border border-cream-200 rounded-3xl shadow-soft overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
          <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-cream-200 bg-cream-50/60 divide-y divide-cream-200">
            <div className="p-4 bg-white border-b border-cream-200">
              <h2 className="text-sm font-semibold text-charcoal-900">
                Conversations ({conversations.length})
              </h2>
            </div>

            <div className="max-h-64 lg:max-h-[480px] overflow-y-auto divide-y divide-cream-200/70">
              {conversations.map((conv) => {
                const isSelected = activeConversation?.id === conv.id;
                const lastMsg = conv.messages[conv.messages.length - 1];
                const unreadCount =
                  user?.role === 'seller' ? conv.unreadBySeller : conv.unreadByBuyer;
                const partnerTitle =
                  user?.role === 'seller' ? conv.buyerName : conv.businessName;
                const partnerSubtitle =
                  user?.role === 'seller' ? 'Buyer' : conv.sellerName;

                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelectConversation(conv)}
                    className={`w-full text-left p-4 transition-colors flex items-start justify-between gap-3 ${
                      isSelected ? 'bg-peach-100/70' : 'hover:bg-cream-100'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-charcoal-900 truncate">
                          {partnerTitle}
                        </p>
                        {lastMsg && (
                          <span className="text-[11px] text-charcoal-400 shrink-0">
                            {formatTime(lastMsg.timestamp)}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-terracotta-600 font-medium">
                        {partnerSubtitle}
                      </p>
                      {lastMsg && (
                        <p className="text-xs text-charcoal-600 truncate mt-1">
                          {lastMsg.text}
                        </p>
                      )}
                    </div>

                    {unreadCount > 0 && (
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-terracotta-500 text-cream-50 text-[11px] font-bold flex items-center justify-center shrink-0">
                        {unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          <div className="lg:col-span-8 flex flex-col justify-between bg-white">
            {activeConversation && (
              <>
                <div className="p-4 sm:p-5 border-b border-cream-200 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display font-semibold text-lg text-charcoal-900">
                      {user?.role === 'seller'
                        ? activeConversation.buyerName
                        : activeConversation.businessName}
                    </h2>
                    <p className="text-xs text-charcoal-600">
                      {user?.role === 'seller'
                        ? 'Customer conversation'
                        : `Maker: ${activeConversation.sellerName}`}
                    </p>
                  </div>
                  {user?.role !== 'seller' && (
                    <Link
                      to={`/sellers/${activeConversation.sellerId}`}
                      className="text-xs font-semibold text-terracotta-600 hover:text-terracotta-700"
                    >
                      View Storefront &rarr;
                    </Link>
                  )}
                </div>

                <div className="flex-1 p-4 sm:p-6 space-y-4 overflow-y-auto max-h-[380px] bg-cream-50/40">
                  {activeConversation.messages.map((msg) => {
                    const isMine =
                      (user?.role === 'seller' && msg.senderRole === 'seller') ||
                      (user?.role !== 'seller' && msg.senderRole === 'buyer');

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isMine ? 'items-end' : 'items-start'
                        }`}
                      >
                        <div
                          className={`max-w-[82%] sm:max-w-md px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                            isMine
                              ? 'bg-terracotta-500 text-cream-50 rounded-br-sm'
                              : 'bg-white border border-cream-200 text-charcoal-900 rounded-bl-sm shadow-xs'
                          }`}
                        >
                          <p>{msg.text}</p>
                        </div>
                        <span className="text-[11px] text-charcoal-400 mt-1 px-1">
                          {msg.senderName} • {formatTime(msg.timestamp)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSendMessage}
                  className="p-4 border-t border-cream-200 bg-white flex items-center gap-3"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="Type a message..."
                    aria-label="Message text"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-cream-300 text-sm focus:outline-none focus:border-terracotta-500"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-terracotta-500 text-cream-50 text-sm font-semibold hover:bg-terracotta-600 transition-colors"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
