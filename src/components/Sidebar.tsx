import type { Conversation } from "../types/conversation";

interface SidebarProps {
  conversations: Conversation[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onCreate: () => void;
  onLogout: () => void;
}

function Sidebar({
  conversations,
  selectedId,
  onSelect,
  onCreate,
  onLogout,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        HOUSING INTELLIGENCE
      </div>

      <button className="new-chat-button" onClick={onCreate}>
        + New Chat
      </button>

      <div className="sidebar-section-title">
        RECENT CONVERSATIONS
      </div>

      <div className="conversation-list">
        {conversations.map((conversation) => (
          <button
            key={conversation.id}
            className={`conversation-item ${
              selectedId === conversation.id ? "active" : ""
            }`}
            onClick={() => onSelect(conversation.id)}
            title={conversation.title}
          >
            {conversation.title}
          </button>
        ))}
      </div>

      <button className="logout-button" onClick={onLogout}>
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;