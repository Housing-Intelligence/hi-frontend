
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
  updateConversation,
  deleteConversation,
} from "../api/conversationApi";

import { sendMessage } from "../api/chatApi";

import type { Conversation } from "../types/conversation";
import type { Message } from "../types/message";

// ================= Constants =================

const examplePrompts = [
  "Which Beijing communities have good air quality?",
  "Find communities near subway stations.",
  "Compare housing prices across Beijing districts.",
];

// ================= Utility Functions =================

function generateConversationTitle(content: string): string {
  const normalized = content.trim().replace(/\s+/g, " ");
  const characters = Array.from(normalized);

  if (characters.length <= 32) {
    return normalized;
  }

  return characters.slice(0, 32).join("") + "...";
}

// ================= Chat Page =================

function ChatPage() {
  const navigate = useNavigate();

  // ================= Conversation State =================

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  // ================= Message State =================

  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [failedMessage, setFailedMessage] = useState<string | null>(null);

  // ================= Loading State =================

  const [loadingConversations, setLoadingConversations] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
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
    setFailedMessage(null);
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
    if (conversationId === selectedId) {
      return;
    }

    setSelectedId(conversationId);
    setInputValue("");
    fetchMessages(conversationId);
  };

  // ================= Create Conversation =================

  const handleCreate = async () => {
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
      setFailedMessage(null);

      setLoadingMessages(false);
      setMessageError("");
      setChatError("");
    } catch (error: any) {
      console.error("Failed to create conversation:", error);

      setCreateError(
        error.response?.data?.message ||
        "Failed to create conversation."
      );
    }
  };

  // ================= Delete Conversation =================

  const handleDelete = async (conversationId: number) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation? This action cannot be undone."
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteConversation(conversationId);

      const remainingConversations = conversations.filter(
        (conversation) => conversation.id !== conversationId
      );

      setConversations(remainingConversations);
      setConversationError("");

      // If the deleted conversation is currently selected,
      // switch to another conversation.
      if (selectedId === conversationId) {
        // Invalidate previous message requests.
        messageRequestId.current++;

        setFailedMessage(null);
        setChatError("");
        setInputValue("");
        setMessageError("");

        if (remainingConversations.length > 0) {
          const nextConversation = remainingConversations[0];

          setSelectedId(nextConversation.id);
          fetchMessages(nextConversation.id);
        } else {
          setSelectedId(null);
          setMessages([]);
          setLoadingMessages(false);
        }
      }
    } catch (error: any) {
      console.error("Failed to delete conversation:", error);

      setConversationError(
        error.response?.data?.message ||
        "Failed to delete conversation."
      );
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

    // 2. Update request state.
    setSending(true);
    setChatError("");
    setFailedMessage(null);

    try {
      // 3. Send the request to the backend.
      const result = await sendMessage(conversationId, { content });

      // 4. Ignore stale responses after switching conversations.
      if (requestId !== messageRequestId.current) {
        return;
      }

      // 5. Replace the temporary message with persisted messages.
      setMessages((prev) => [
        ...prev.filter((message) => message.id !== temporaryId),
        result.userMessage,
        result.assistantMessage,
      ]);

      // 6. Clear input after successful response.
      setInputValue("");

      // 7. Update conversation activity.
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

      // 8. Generate a title from the first message.
      const currentConversation = conversations.find(
        (conversation) => conversation.id === conversationId
      );

      if (currentConversation?.title === "New conversation") {
        const title = generateConversationTitle(content);

        try {
          const updatedConversation = await updateConversation(
            conversationId,
            { title }
          );

          // Update the conversation list even if the user
          // has switched to another conversation.
          setConversations((prev) =>
            prev.map((conversation) =>
              conversation.id === conversationId
                ? updatedConversation
                : conversation
            )
          );
        } catch (error) {
          // Title update failure should not turn a successful
          // chat request into a failed chat request.
          console.error(
            "Failed to update conversation title:",
            error
          );
        }
      }
    } catch (error: any) {
      console.error("Failed to send message:", error);

      if (requestId === messageRequestId.current) {
        // 9. Roll back the temporary message.
        setMessages((prev) =>
          prev.filter((message) => message.id !== temporaryId)
        );

        // 10. Remember the failed message for retry.
        setFailedMessage(content);

        setChatError(
          error.response?.data?.message ||
          "Failed to send message. Please try again."
        );
      }

      // Let ChatInput handle the rejected request.
      throw error;
    } finally {
      setSending(false);
    }
  };

  // ================= Retry Message =================

  const handleRetry = async () => {
    if (!failedMessage || sending) {
      return;
    }

    try {
      await handleSend(failedMessage);
    } catch {
      // Error is already handled inside handleSend.
    }
  };

  // ================= Input Change =================

  const handleInputChange = (value: string) => {
    setInputValue(value);

    // If the user edits the failed message,
    // treat it as a new message instead of a retry.
    if (value.trim() !== failedMessage) {
      setFailedMessage(null);
      setChatError("");
    }
  };

  // ================= Example Prompt =================

  const handleExampleClick = (prompt: string) => {
    setInputValue(prompt);
    setFailedMessage(null);
    setChatError("");
  };

  // ================= Logout =================

  const handleLogout = () => {
    messageRequestId.current++;

    localStorage.removeItem("accessToken");
    navigate("/login");
  };

  // ================= Current Conversation =================

  const currentConversation = conversations.find(
    (conversation) => conversation.id === selectedId
  );

  // ================= Render =================

  return (
    <div className="chat-layout">
      <Sidebar
        conversations={conversations}
        selectedId={selectedId}
        onSelect={handleSelect}
        onCreate={handleCreate}
        onDelete={handleDelete}
        onProfile={() => navigate("/profile")}
        onLogout={handleLogout}
      />

      <main className="chat-main">
        <header className="chat-header">
          <h2>
            {currentConversation?.title || "Housing Intelligence"}
          </h2>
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
            <div className="chat-error-container">
              <div className="status-message error-message">
                {chatError}
              </div>

              {failedMessage && (
                <button
                  type="button"
                  className="retry-button"
                  onClick={handleRetry}
                  disabled={sending}
                >
                  Retry
                </button>
              )}
            </div>
          )}

          <ChatInput
            value={inputValue}
            onChange={handleInputChange}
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
