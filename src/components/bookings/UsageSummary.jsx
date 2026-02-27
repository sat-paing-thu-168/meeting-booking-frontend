import React, { useState, useEffect } from "react";
import axios from "../../config/axios";

const UsageSummary = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("month");

  useEffect(() => {
    fetchSummary();
  }, [period]);

  const fetchSummary = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `/bookings/usage-summary?period=${period}`,
      );
      setSummary(response.data.summary);
    } catch (err) {
      setError(err.formattedMessage || "Failed to load usage summary");
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalHours = (users = []) => {
    return users.reduce((sum, user) => {
      return sum + (Number(user?.totalHours) || 0);
    }, 0);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 p-4 rounded-md">
        <p className="text-red-800">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-medium text-gray-900">Usage Summary</h2>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="week">Last 7 Days</option>
            <option value="month">Last 30 Days</option>
            <option value="year">Last 365 Days</option>
            <option value="all">All Time</option>
          </select>
        </div>

        {/* Overview Stats */}
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3">
          <div className="bg-blue-50 overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-blue-600 truncate">
                Total Bookings
              </dt>
              <dd className="mt-1 text-3xl font-semibold text-blue-900">
                {summary?.summary?.overview?.totalBookings ||
                  summary?.totalBookings ||
                  0}
              </dd>
            </div>
          </div>

          <div className="bg-green-50 overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-green-600 truncate">
                Active Users
              </dt>
              <dd className="mt-1 text-3xl font-semibold text-green-900">
                {summary?.summary?.overview?.usersWithBookings ||
                  summary?.activeUsers ||
                  0}
              </dd>
            </div>
          </div>

          <div className="bg-yellow-50 overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <dt className="text-sm font-medium text-yellow-600 truncate">
                Total Hours
              </dt>
              <dd className="mt-1 text-3xl font-semibold text-yellow-900">
                {calculateTotalHours(summary.users)}
              </dd>
            </div>
          </div>
        </div>
      </div>

      {/* Per-User Breakdown */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-md font-medium text-gray-900 mb-4">
          User Breakdown
        </h3>

        <div className="overflow-x-auto">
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
                  Total Bookings
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Total Hours
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {(summary?.summary?.userUsage || summary?.users || []).map(
                (user) => (
                  <tr key={user.userId || user.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {user.userName || user.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {user.userEmail || user.email}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          user.userRole === "admin"
                            ? "bg-red-100 text-red-800"
                            : user.userRole === "owner"
                              ? "bg-yellow-100 text-yellow-800"
                              : "bg-green-100 text-green-800"
                        }`}
                      >
                        {user.userRole || user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user?.totalBookings || user.totalBookings || 0}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user?.totalHours ||
                        Math.round((user.totalMinutes || 0) / 60) ||
                        0}
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Peak Hours & Day Distribution */}
      {summary?.summary?.highlights && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Peak Hours */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-md font-medium text-gray-900 mb-4">
              Peak Booking Hours
            </h3>
            <div className="space-y-2">
              {summary.summary.highlights.peakBookingHours.map(
                (peak, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center"
                  >
                    <span className="text-sm text-gray-600">{peak.hour}</span>
                    <span className="text-sm font-medium text-gray-900">
                      {peak.bookingCount} bookings
                    </span>
                  </div>
                ),
              )}
            </div>
          </div>

          {/* Day Distribution */}
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-md font-medium text-gray-900 mb-4">
              Bookings by Day
            </h3>
            <div className="space-y-2">
              {summary.summary.highlights.dayDistribution.map((day) => (
                <div
                  key={day.day}
                  className="flex justify-between items-center"
                >
                  <span className="text-sm text-gray-600">{day.day}</span>
                  <span className="text-sm font-medium text-gray-900">
                    {day.bookingCount} bookings
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UsageSummary;
