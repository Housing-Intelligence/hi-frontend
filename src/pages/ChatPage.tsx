
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import MessageList from "../components/MessageList";
import ChatInput from "../components/ChatInput";
import ThinkingIndicator from "../components/ThinkingIndicator";

import {
  getConversations,
  createConversation,
  getMessages,
} from "../api/conversationApi";

import { sendMessage } from "../api/chatApi";

import type { Conversation } from "../types/conversation";
import type { Message } from "../types/message";

const examplePrompts = [
  "Which Beijing communities have good air quality?",
  "Find communities near subway stations.",
  "Compare housing prices across Beijing districts.",
];

function ChatPage() {
  const navigate = useNavigate();

  // ================= Conversation State =================

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // ================= Message State =================

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");

  // ================= Loading State =================

  const [loadingConversations, setLoadingConversations] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [creatingConversation, setCreatingConversation] = useState(false);
  const [sending, setSending] = useState(false);

  // ================= Error State =================

  const [conversationError, setConversationError] = useState("");
  const [messageError, setMessageError] = useState("");
  const [createError, setCreateError] = useState("");
  const [chatError, setChatError] = useState("");

  // Used to ignore stale message requests.
  const messageRequestId = useRef(0);

  // ================= Load Conversations =================

  const loadConversations = useCallback(async () => {
    setLoadingConversations(true);
    setConversationError("");

    try {
      const result = await getConversations();
      setConversations(result);
    } catch (error: any) {
      console.error("Failed to load conversations:", error);

      setConversationError(
        error.response?.data?.message ||
          "Failed to load conversations."
      );
    } finally {
      setLoadingConversations(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // ================= Load Messages =================

  const fetchMessages = useCallback(async (conversationId: number) => {
    const requestId = ++messageRequestId.current;

    setMessages([]);
    setMessageError("");
    setChatError("");
    setLoadingMessages(true);

    try {
      const result = await getMessages(conversationId);

      if (requestId === messageRequestId.current) {
        setMessages(result);
      }
    } catch (error: any) {
      console.error("Failed to load messages:", error);

      if (requestId === messageRequestId.current) {
        setMessageError(
          error.response?.data?.message ||
            "Failed to load messages."
        );
      }
    } finally {
      if (requestId === messageRequestId.current) {
        setLoadingMessages(false);
      }
    }
  }, []);

  // ================= Select Conversation =================

  const handleSelect = (conversationId: number) => {
    setSelectedId(conversationId);
    setInputValue("");
    fetchMessages(conversationId);
  };

  // ================= Create Conversation =================

  const handleCreate = async () => {
    setCreatingConversation(true);
    setCreateError("");

    try {
      const conversation = await createConversation({
        title: "New conversation",
      });

      // Invalidate previous message requests.
      messageRequestId.current++;

      setConversations((prev) => [conversation, ...prev]);
      setSelectedId(conversation.id);
      setMessages([]);
      setInputValue("");

      setLoadingMessages(false);
      setMessageError("");
      setChatError("");
    } catch (error: any) {
      console.error("Failed to create conversation:", error);

      setCreateError(
        error.response?.data?.message ||
          "Failed to create conversation."
      );
    } finally {
      setCreatingConversation(false);
    }
  };

  // ================= Send Message =================

  const handleSend = async (content: string): Promise<void> => {
    if (!selectedId || sending) {
      return;
    }

    const conversationId = selectedId;
    const requestId = messageRequestId.current;

    // Generate a temporary ID for the optimistic message.
    const temporaryId = -Date.now();

    const optimisticMessage: Message = {
      id: temporaryId,
      conversationId,
      role: "USER",
      content,
      createdAt: new Date().toISOString(),
    };

    // 1. Immediately display the user's message.
    setMessages((prev) => [...prev, optimisticMessage]);

    // 2. Show the loading state.
    setSending(true);
    setChatError("");

    try {
      // 3. Send the request to the backend.
      const result = await sendMessage(conversationId, { content });

      // 4. Ignore stale responses after switching conversations.
      if (
        requestId !== messageRequestId.current ||
        conversationId !== selectedId
      ) {
        return;
      }

      // 5. Replace the temporary message with persisted messages.
      setMessages((prev) => [
        ...prev.filter((message) => message.id !== temporaryId),
        result.userMessage,
        result.assistantMessage,
      ]);

      // 6. Update conversation activity.
      setConversations((prev) =>
        prev.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...conversation,
                updatedAt: result.assistantMessage.createdAt,
              }
            : conversation
        )
      );
    } catch (error: any) {
      console.error("Failed to send message:", error);

      // Only update the current conversation.
      if (
        requestId === messageRequestId.current &&
        conversationId === selectedId
      ) {
        // 7. Roll back the temporary message.
        setMessages((prev) =>
          prev.filter((message) => message.id !== temporaryId)
        );

        setChatError(
          error.response?.data?.message ||
            "Failed to send message. Please try again."
        );
      }

      // Let ChatInput know the request failed.
      // It will preserve the user's input.
      throw error;
    } finally {
      setSending(false);
    }
  };

  // ================= Example Prompt =================

  const handleExampleClick = (prompt: string) => {
    setInputValue(prompt);
  };

  // ================= Logout =================

  const handleLogout = () => {
    messageRequestId.current++;

    localStorage.removeItem("accessToken");
    navigate("/login");
  };

  // ================= Render =================

  return (
    <div className="chat-layout">
      <Sidebar
        conversations={conversations}
        selectedId={selectedId}
        onSelect={handleSelect}
        onCreate={handleCreate}
        onLogout={handleLogout}
      />

      <main className="chat-main">
        <header className="chat-header">
          <h2>Housing Intelligence</h2>
        </header>

        <div className="chat-content">
          {loadingMessages && (
            <div className="status-message">
              Loading conversation...
            </div>
          )}

          {messageError && (
            <div className="status-message error-message">
              {messageError}
            </div>
          )}

          {!loadingMessages &&
            !messageError &&
            messages.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-content">
                  <span className="empty-state-eyebrow">
                    HOUSING INTELLIGENCE
                  </span>

                  <h2>Find a better place to live.</h2>

                  <p>
                    Explore Beijing housing, neighborhoods, air quality,
                    and nearby facilities through natural conversation.
                  </p>

                  <div className="example-prompts">
                    <span className="example-prompts-label">
                      Try asking
                    </span>

                    {examplePrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        className="example-prompt"
                        onClick={() => handleExampleClick(prompt)}
                      >
                        {prompt}
                        <span aria-hidden="true">→</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

          {!loadingMessages && messages.length > 0 && (
            <>
              <MessageList messages={messages} />

              {sending && <ThinkingIndicator />}
            </>
          )}
        </div>

        <footer className="chat-footer">
          {chatError && (
            <div className="status-message error-message">
              {chatError}
            </div>
          )}

          <ChatInput
            value={inputValue}
            onChange={setInputValue}
            onSend={handleSend}
            disabled={sending || !selectedId}
          />

          <div className="status-message">
            Housing Intelligence can make mistakes.
            Verify important information.
          </div>
        </footer>

        {(conversationError || createError) && (
          <div className="status-message error-message">
            {conversationError || createError}
          </div>
        )}

        {loadingConversations && (
          <div className="status-message">
            Loading conversations...
          </div>
        )}
      </main>
    </div>
  );
}

export default ChatPage;
