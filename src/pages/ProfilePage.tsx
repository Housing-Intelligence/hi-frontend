import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, LogOut, Save } from "lucide-react";

import { getCurrentUser, updateCurrentUser } from "../api/userApi";
import { getUserProfile, updateUserProfile } from "../api/profileApi";

import type { UserResponse } from "../types/user";
import type {
  UserProfileResponse,
  HousingPreferences,
} from "../types/profile";

function ProfilePage() {
  const navigate = useNavigate();

  const [user, setUser] = useState<UserResponse | null>(null);
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingPreferences, setSavingPreferences] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [userData, profileData] = await Promise.all([
          getCurrentUser(),
          getUserProfile(),
        ]);

        setUser(userData);
        setProfile(profileData);
      } catch {
        setError("Failed to load profile information.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const handleAccountChange = (
    field: "email" | "username",
    value: string
  ) => {
    setUser((previous) =>
      previous ? { ...previous, [field]: value } : previous
    );
  };

  const handlePreferenceChange = (
    section: "budget" | "environment",
    field: string,
    value: string | number | boolean | null
  ) => {
    setProfile((previous) => {
      if (!previous) return previous;

      const currentPreferences = previous.explicitPreferences;

      const updatedPreferences: HousingPreferences = {
        ...currentPreferences,
        [section]: {
          ...currentPreferences[section],
          [field]: value,
        },
      };

      return {
        ...previous,
        explicitPreferences: updatedPreferences,
      };
    });
  };

  const handleSaveAccount = async () => {
    if (!user) return;

    setSavingAccount(true);
    setError("");
    setSuccess("");

    try {
      const updatedUser = await updateCurrentUser({
        email: user.email,
        username: user.username,
      });

      setUser(updatedUser);
      setSuccess("Account information saved successfully.");
    } catch {
      setError("Failed to save account information.");
    } finally {
      setSavingAccount(false);
    }
  };

  const handleSavePreferences = async () => {
    if (!profile) return;

    setSavingPreferences(true);
    setError("");
    setSuccess("");

    try {
      const updatedProfile = await updateUserProfile({
        explicitPreferences: profile.explicitPreferences,
      });

      setProfile(updatedProfile);
      setSuccess("Housing preferences saved successfully.");
    } catch {
      setError("Failed to save housing preferences.");
    } finally {
      setSavingPreferences(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    navigate("/login");
  };

  if (loading) {
    return <div className="profile-page">Loading profile...</div>;
  }

  if (!user || !profile) {
    return (
      <div className="profile-page">
        <p>{error || "Unable to load profile."}</p>
        <button onClick={() => navigate("/chat")}>
          Back to Chat
        </button>
      </div>
    );
  }

  const preferences = profile.explicitPreferences;
  const budget = preferences.budget ?? {};
  const environment = preferences.environment ?? {};

  return (
    <div className="profile-page">
      <header className="profile-header">
        <button
          className="profile-back-button"
          onClick={() => navigate("/chat")}
        >
          <ArrowLeft size={18} />
          Back to Chat
        </button>

        <h1>Profile Settings</h1>
        <p>Manage your account and housing preferences.</p>
      </header>

      <main className="profile-content">
        {error && <p className="profile-error">{error}</p>}
        {success && <p className="profile-success">{success}</p>}

        {/* Account Information */}
        <section className="profile-section">
          <div className="profile-section-heading">
            <h2>Account Information</h2>
            <p>Manage your account details.</p>
          </div>

          <div className="profile-form">
            <label>
              Email
              <input
                type="email"
                value={user.email}
                onChange={(event) =>
                  handleAccountChange("email", event.target.value)
                }
              />
            </label>

            <label>
              Username
              <input
                type="text"
                value={user.username}
                onChange={(event) =>
                  handleAccountChange("username", event.target.value)
                }
              />
            </label>

            <button
              className="profile-save-button"
              onClick={handleSaveAccount}
              disabled={savingAccount}
            >
              <Save size={16} />
              {savingAccount ? "Saving..." : "Save Account"}
            </button>
          </div>
        </section>

        {/* Explicit Preferences */}
        <section className="profile-section">
          <div className="profile-section-heading">
            <h2>Housing Preferences</h2>
            <p>Preferences you have explicitly provided.</p>
          </div>

          <div className="profile-form">
            <h3>Budget</h3>

            <label>
              Maximum Budget
              <input
                type="number"
                min="0"
                value={budget.max ?? ""}
                onChange={(event) =>
                  handlePreferenceChange(
                    "budget",
                    "max",
                    event.target.value === ""
                      ? null
                      : Number(event.target.value)
                  )
                }
              />
            </label>

            <label>
              Currency
              <select
                value={budget.currency ?? "EUR"}
                onChange={(event) =>
                  handlePreferenceChange(
                    "budget",
                    "currency",
                    event.target.value
                  )
                }
              >
                <option value="EUR">EUR</option>
                <option value="CNY">CNY</option>
                <option value="USD">USD</option>
              </select>
            </label>

            <label>
              Budget Period
              <select
                value={budget.period ?? "MONTHLY"}
                onChange={(event) =>
                  handlePreferenceChange(
                    "budget",
                    "period",
                    event.target.value
                  )
                }
              >
                <option value="MONTHLY">Monthly</option>
                <option value="YEARLY">Yearly</option>
                <option value="TOTAL">Total</option>
              </select>
            </label>

            <h3>Environment</h3>

            <label className="profile-checkbox">
              <input
                type="checkbox"
                checked={environment.quiet ?? false}
                onChange={(event) =>
                  handlePreferenceChange(
                    "environment",
                    "quiet",
                    event.target.checked
                  )
                }
              />
              Quiet environment
            </label>

            <label className="profile-checkbox">
              <input
                type="checkbox"
                checked={environment.green ?? false}
                onChange={(event) =>
                  handlePreferenceChange(
                    "environment",
                    "green",
                    event.target.checked
                  )
                }
              />
              Green environment
            </label>

            <button
              className="profile-save-button"
              onClick={handleSavePreferences}
              disabled={savingPreferences}
            >
              <Save size={16} />
              {savingPreferences
                ? "Saving..."
                : "Save Preferences"}
            </button>
          </div>
        </section>

        {/* Inferred Preferences */}
        <section className="profile-section">
          <div className="profile-section-heading">
            <h2>AI-Inferred Preferences</h2>
            <p>
              Preferences inferred by AI from your conversations.
              These are read-only.
            </p>
          </div>

          <pre className="profile-json">
            {JSON.stringify(profile.inferredPreferences, null, 2)}
          </pre>
        </section>

        <section className="profile-actions">
          <button
            className="profile-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={16} />
            Sign Out
          </button>
        </section>
      </main>
    </div>
  );
}

export default ProfilePage;
