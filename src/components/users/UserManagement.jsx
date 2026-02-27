import React, { useState, useEffect } from "react";
import axios from "../../config/axios";
import { useAuth } from "../../context/AuthContext";

const UserManagement = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "user",
    password: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionInProgress, setActionInProgress] = useState(null); // Track which user is being acted upon

  // Fetch users with filters
  const fetchUsers = async () => {
    try {
      const params = new URLSearchParams({
        includeDeleted: "true",
        sortBy: "created_at",
        sortOrder: "DESC",
      });

      const response = await axios.get(`/users?${params}`);
      setUsers(response.data.users || response.data);
    } catch (err) {
      setError(err.formattedMessage || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const validateUserForm = () => {
    const errors = {};

    // Name validation
    if (!formData.name.trim()) {
      errors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    } else if (formData.name.trim().length > 50) {
      errors.name = "Name must be less than 50 characters";
    } else if (!/^[a-zA-Z\s'-]+$/.test(formData.name.trim())) {
      errors.name =
        "Name can only contain letters, spaces, hyphens, and apostrophes";
    }

    // Email validation
    if (!formData.email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Please enter a valid email address";
    } else if (formData.email.length > 100) {
      errors.email = "Email must be less than 100 characters";
    }

    // Password validation
    if (!formData.password) {
      errors.password = "Password is required";
    } else if (formData.password.length < 8) {
      errors.password = "Password must be at least 8 characters";
    } else if (formData.password.length > 100) {
      errors.password = "Password must be less than 100 characters";
    } else {
      // Password strength checks
      const hasUpperCase = /[A-Z]/.test(formData.password);
      const hasLowerCase = /[a-z]/.test(formData.password);
      const hasNumbers = /\d/.test(formData.password);
      const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(formData.password);

      const strengthChecks = [
        hasUpperCase,
        hasLowerCase,
        hasNumbers,
        hasSpecialChar,
      ];
      const strengthCount = strengthChecks.filter(Boolean).length;

      if (strengthCount < 3) {
        errors.password =
          "Password must include at least 3 of: uppercase, lowercase, numbers, special characters";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError("");
    setFormErrors({});
    if (!validateUserForm()) {
      // Scroll to first error
      const firstErrorField = document.querySelector(".border-red-500");
      if (firstErrorField) {
        firstErrorField.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
      return;
    }
    setSubmitting(true);
    try {
      await axios.post("/auth/register", {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        role: formData.role,
        password: formData.password,
      });

      // Show success message
      setSuccess(`User ${formData.name} created successfully!`);

      // Reset form
      setShowCreateForm(false);
      setFormData({ name: "", email: "", role: "user", password: "" });

      // Refresh users list
      fetchUsers();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      if (err.response?.status === 400) {
        if (err.response.data?.details?.email) {
          setFormErrors({ email: "Email already exists" });
        } else {
          setError(err.response.data?.error || "Validation failed");
        }
      } else if (err.response?.status === 409) {
        setFormErrors({ email: "Email already in use" });
      } else {
        setError(err.formattedMessage || "Failed to create user");
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Handle soft delete (regular delete)
  const handleSoftDelete = async (userId, userName, bookingCount) => {
    if (
      !window.confirm(
        `Soft delete ${userName}?\n\n` +
          `⚠️ This will:\n` +
          `• Mark the user as deleted (they won't be able to log in)\n` +
          `• Keep their ${bookingCount} bookings in the system (for history)\n\n` +
          `You can permanently delete them later if needed.`,
      )
    )
      return;

    setActionInProgress(userId);
    try {
      await axios.delete(`/users/${userId}`);
      fetchUsers(); // Refresh list
    } catch (err) {
      setError(err.formattedMessage || "Failed to soft delete user");
    } finally {
      setActionInProgress(null);
    }
  };

  // Handle hard delete (permanent)
  const handleHardDelete = async (userId, userName, bookingCount) => {
    if (
      !window.confirm(
        `⚠️⚠️⚠️ PERMANENT DELETE ⚠️⚠️⚠️\n\n` +
          `Are you ABSOLUTELY sure you want to permanently delete ${userName}?\n\n` +
          `This will IRREVERSIBLY delete:\n` +
          `• The user account\n` +
          `• ALL ${bookingCount} of their bookings\n` +
          `• This action CANNOT be undone!\n\n` +
          `Type "PERMANENT" to confirm:`,
      )
    )
      return;

    const confirmation = prompt(
      'Type "PERMANENT" to confirm permanent deletion:',
    );
    if (confirmation !== "PERMANENT") {
      alert("Permanent deletion cancelled - incorrect confirmation");
      return;
    }

    setActionInProgress(userId);
    try {
      await axios.delete(`/users/${userId}/hard-delete`);
      fetchUsers(); // Refresh list
    } catch (err) {
      setError(err.formattedMessage || "Failed to permanently delete user");
    } finally {
      setActionInProgress(null);
    }
  };

  // Handle restore user (if you have this endpoint)
  const handleRestoreUser = async (userId) => {
    if (
      !window.confirm("Restore this user? They will be able to log in again.")
    )
      return;

    setActionInProgress(userId);
    try {
      await axios.patch(`/users/${userId}/restore`);
      fetchUsers();
    } catch (err) {
      setError(err.formattedMessage || "Failed to restore user");
    } finally {
      setActionInProgress(null);
    }
  };

  // Handle role change
  const handleRoleChange = async (userId, newRole) => {
    if (!window.confirm(`Change user role to ${newRole}?`)) return;

    setActionInProgress(userId);
    try {
      await axios.put(`/users/${userId}`, { role: newRole });
      fetchUsers(); // Refresh list
    } catch (err) {
      setError(err.formattedMessage || "Failed to change role");
    } finally {
      setActionInProgress(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">User Management</h2>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
          >
            {showCreateForm ? "Cancel" : "+ Create User"}
          </button>
        </div>

        {/* Create User Form */}
        {/* Create User Form */}
        {showCreateForm && (
          <form onSubmit={handleCreateUser} className="mt-6 border-t pt-6">
            <h3 className="text-md font-medium text-gray-900 mb-4">
              Create New User
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => {
                    setFormData({ ...formData, name: e.target.value });
                    setFormErrors({ ...formErrors, name: null });
                  }}
                  className={`w-full px-3 py-2 border rounded-md ${
                    formErrors.name
                      ? "border-red-500 bg-red-50"
                      : "border-gray-300"
                  }`}
                  placeholder="John Doe"
                />
                {formErrors.name && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.name}</p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                    setFormErrors({ ...formErrors, email: null });
                  }}
                  className={`w-full px-3 py-2 border rounded-md ${
                    formErrors.email
                      ? "border-red-500 bg-red-50"
                      : "border-gray-300"
                  }`}
                  placeholder="john@example.com"
                />
                {formErrors.email && (
                  <p className="mt-1 text-xs text-red-600">
                    {formErrors.email}
                  </p>
                )}
              </div>

              {/* Role Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Role <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => {
                    setFormData({ ...formData, role: e.target.value });
                    setFormErrors({ ...formErrors, role: null });
                  }}
                  className={`w-full px-3 py-2 border rounded-md ${
                    formErrors.role
                      ? "border-red-500 bg-red-50"
                      : "border-gray-300"
                  }`}
                >
                  <option value="user">User</option>
                  <option value="owner">Owner</option>
                  <option value="admin">Admin</option>
                </select>
                {formErrors.role && (
                  <p className="mt-1 text-xs text-red-600">{formErrors.role}</p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => {
                    setFormData({ ...formData, password: e.target.value });
                    setFormErrors({ ...formErrors, password: null });
                  }}
                  className={`w-full px-3 py-2 border rounded-md ${
                    formErrors.password
                      ? "border-red-500 bg-red-50"
                      : "border-gray-300"
                  }`}
                  placeholder="••••••••"
                />
                {formErrors.password && (
                  <p className="mt-1 text-xs text-red-600">
                    {formErrors.password}
                  </p>
                )}

                {/* Password strength indicator */}
                {formData.password && !formErrors.password && (
                  <div className="mt-2">
                    <div className="flex space-x-1">
                      {["Uppercase", "Lowercase", "Number", "Special"].map(
                        (req, index) => {
                          const checks = [
                            /[A-Z]/.test(formData.password),
                            /[a-z]/.test(formData.password),
                            /\d/.test(formData.password),
                            /[!@#$%^&*(),.?":{}|<>]/.test(formData.password),
                          ];
                          return (
                            <div
                              key={req}
                              className={`flex-1 h-1 rounded ${
                                checks[index] ? "bg-green-500" : "bg-gray-200"
                              }`}
                              title={`${req}: ${checks[index] ? "✓" : "✗"}`}
                            />
                          );
                        },
                      )}
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      Password must include at least 3 of: uppercase, lowercase,
                      numbers, special characters
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* General error message */}
            {error && (
              <div className="mt-4 rounded-md bg-red-50 p-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            )}

            {/* Success message */}
            {success && (
              <div className="mt-4 rounded-md bg-green-50 p-3">
                <p className="text-sm text-green-800">{success}</p>
              </div>
            )}

            {/* Form buttons */}
            <div className="mt-4 flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  setFormData({
                    name: "",
                    email: "",
                    role: "user",
                    password: "",
                  });
                  setFormErrors({});
                  setError("");
                }}
                className="px-4 py-2 border border-gray-300 text-sm font-medium rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center"
              >
                {submitting ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Creating...
                  </>
                ) : (
                  "Create User"
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Users List */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                User
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Role
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Bookings
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Created
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users?.data?.map((user) => (
              <tr key={user.id} className={user.is_deleted ? "bg-gray-50" : ""}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">
                    {user.name}
                  </div>
                  <div className="text-sm text-gray-500">{user.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {user.is_deleted ? (
                    <span className="text-sm text-gray-500">N/A</span>
                  ) : (
                    <select
                      value={user.role}
                      onChange={(e) =>
                        handleRoleChange(user.id, e.target.value)
                      }
                      disabled={
                        user.id === currentUser?.id ||
                        actionInProgress === user.id
                      }
                      className="text-sm border-gray-300 rounded-md disabled:opacity-50"
                    >
                      <option value="user">User</option>
                      <option value="owner">Owner</option>
                      <option value="admin">Admin</option>
                    </select>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.totalBookings || 0}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {user.is_deleted ? (
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                      Soft Deleted
                    </span>
                  ) : (
                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
                      Active
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(user.created_at).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  {actionInProgress === user.id ? (
                    <span className="text-gray-400">Processing...</span>
                  ) : (
                    <div className="flex justify-end space-x-2">
                      {user.is_deleted ? (
                        <>
                          {/* Show for soft-deleted users */}
                          <button
                            onClick={() => handleRestoreUser(user.id)}
                            className="text-green-600 hover:text-green-900"
                            title="Restore user"
                          >
                            Restore
                          </button>
                          <button
                            onClick={() =>
                              handleHardDelete(
                                user.id,
                                user.name,
                                user.totalBookings || 0,
                              )
                            }
                            className="text-red-600 hover:text-red-900 font-bold"
                            title="Permanently delete user and all bookings"
                          >
                            Delete Forever
                          </button>
                        </>
                      ) : (
                        <>
                          {/* Show for active users */}
                          {user.id !== currentUser?.id && (
                            <button
                              onClick={() =>
                                handleSoftDelete(
                                  user.id,
                                  user.name,
                                  user.totalBookings || 0,
                                )
                              }
                              className="text-orange-600 hover:text-orange-900"
                              title="Soft delete user (keeps bookings)"
                            >
                              Delete
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Info Box */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-medium text-blue-800 mb-2">
          About User Deletion:
        </h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>
            • <span className="font-medium">Delete</span> - Soft delete: User
            can't login but bookings remain for history
          </li>
          <li>
            • <span className="font-medium">Delete Forever</span> - Hard delete:
            Permanently removes user AND all their bookings
          </li>
          <li>
            • <span className="font-medium">Restore</span> - Bring back a
            soft-deleted user
          </li>
          <li>• Once permanently deleted, data cannot be recovered</li>
        </ul>
      </div>
    </div>
  );
};

export default UserManagement;
