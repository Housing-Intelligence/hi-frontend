
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  House,
  LogOut,
} from "lucide-react";

function ProfilePage() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    navigate("/login", { replace: true });
  };

  return (
    <div className="profile-page">
      <header className="profile-header">
        <button
          type="button"
          className="profile-back-button"
          onClick={() => navigate("/chat")}
        >
          <ArrowLeft size={17} />
          <span>Back to Chat</span>
        </button>

        <h1>Profile Settings</h1>
        <p>Manage your account and housing preferences.</p>
      </header>

      <main className="profile-content">
        <section className="profile-section">
          <div className="profile-section-heading">
            <div className="profile-section-icon">
              <UserRound size={19} />
            </div>

            <div>
              <h2>Account Information</h2>
              <p>Your personal account details.</p>
            </div>
          </div>

          <div className="profile-placeholder">
            <p>
              Account information will be loaded from your user profile.
            </p>
          </div>
        </section>

        <section className="profile-section">
          <div className="profile-section-heading">
            <div className="profile-section-icon">
              <House size={19} />
            </div>

            <div>
              <h2>Housing Preferences</h2>
              <p>
                Preferences that help Housing Intelligence provide
                more relevant recommendations.
              </p>
            </div>
          </div>

          <div className="profile-placeholder">
            <p>
              Your housing preferences will appear here.
            </p>
          </div>
        </section>

        <section className="profile-actions">
          <button
            type="button"
            className="profile-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Sign out
          </button>
        </section>
      </main>
    </div>
  );
}

export default ProfilePage;
