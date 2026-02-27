// pages/Dashboard.jsx
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import BookingForm from "../components/bookings/BookingForm";
import BookingsList from "../components/bookings/BookingsList";
import UserManagement from "../components/users/UserManagement";
import UsageSummary from "../components/bookings/UsageSummary";
import GroupedBookings from "../components/bookings/GroupedBookings";

const Dashboard = () => {
  const { user, isAdmin, isOwner } = useAuth();
  const [activeTab, setActiveTab] = useState("bookings");

  const tabs = [
    { id: "bookings", name: "All Bookings", roles: ["admin", "owner", "user"] },
    { id: "create", name: "Create Booking", roles: ["admin", "owner", "user"] },
    ...(isOwner || isAdmin
      ? [
          { id: "grouped", name: "Grouped by User", roles: ["owner", "admin"] },
          { id: "summary", name: "Usage Summary", roles: ["owner", "admin"] },
        ]
      : []),
    ...(isAdmin
      ? [{ id: "users", name: "User Management", roles: ["admin"] }]
      : []),
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header with Role Badge */}
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <div className="flex items-center space-x-3">
          <span className="text-sm text-gray-500">Logged in as:</span>
          <span
            className={`px-3 py-1 text-sm font-medium rounded-full ${
              user?.role === "admin"
                ? "bg-red-100 text-red-800"
                : user?.role === "owner"
                  ? "bg-yellow-100 text-yellow-800"
                  : "bg-green-100 text-green-800"
            }`}
          >
            {user?.role}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                py-2 px-1 border-b-2 font-medium text-sm
                ${
                  activeTab === tab.id
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }
              `}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === "create" && <BookingForm />}
        {activeTab === "bookings" && <BookingsList />}
        {activeTab === "grouped" && (isOwner || isAdmin) && <GroupedBookings />}
        {activeTab === "summary" && (isOwner || isAdmin) && <UsageSummary />}
        {activeTab === "users" && isAdmin && <UserManagement />}
      </div>
    </div>
  );
};

export default Dashboard;
