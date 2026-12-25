
import type { Conversation } from "../types/conversation";
import {
  UserRound,
  Settings,
  LogOut,
} from "lucide-react";

interface SidebarProps {
  conversations: Conversation[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onCreate: () => void;
  onDelete: (id: number) => void;
  onProfile: () => void;
  onLogout: () => void;
}

function Sidebar({
  conversations,
  selectedId,
  onSelect,
  onCreate,
  onDelete,
  onProfile,
  onLogout,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        HOUSING INTELLIGENCE
      </div>

      <button
        type="button"
        className="new-chat-button"
        onClick={onCreate}
      >
        + New Chat
      </button>

      <div className="sidebar-section-title">
        RECENT CONVERSATIONS
      </div>

      <div className="conversation-list">
        {conversations.map((conversation) => {
          const isActive = selectedId === conversation.id;

          return (
            <div
              key={conversation.id}
              className={`conversation-item-wrapper ${
                isActive ? "active" : ""
              }`}
            >
              <button
                type="button"
                className="conversation-item"
                onClick={() => onSelect(conversation.id)}
                title={conversation.title}
                aria-current={isActive ? "page" : undefined}
              >
                <span className="conversation-title">
                  {conversation.title}
                </span>
              </button>

              <button
                type="button"
                className="delete-conversation-button"
                title="Delete conversation"
                aria-label={`Delete ${conversation.title}`}
                onClick={() => onDelete(conversation.id)}
              >
                ×
              </button>
            </div>
          );
        })}
      </div>

      {/* User Account Section */}
      <div className="sidebar-account">
        <div className="sidebar-account-info">
          <div className="sidebar-account-avatar">
            <UserRound size={18} />
          </div>

          <div className="sidebar-account-text">
            <span className="sidebar-account-name">
              My Account
            </span>
            <span className="sidebar-account-subtitle">
              Personal settings
            </span>
          </div>
        </div>

        <button
          type="button"
          className="sidebar-account-button"
          onClick={onProfile}
        >
          <Settings size={16} />
          <span>Profile Settings</span>
        </button>

        <button
          type="button"
          className="sidebar-account-button logout-action"
          onClick={onLogout}
        >
          <LogOut size={16} />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
