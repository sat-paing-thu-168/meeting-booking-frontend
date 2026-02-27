import React, { useState, useEffect } from "react";
import axios from "../../config/axios";

const GroupedBookings = () => {
  const [groupedData, setGroupedData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedUser, setExpandedUser] = useState(null);

  useEffect(() => {
    fetchGroupedBookings();
  }, []);

  const fetchGroupedBookings = async () => {
    try {
      const response = await axios.get("/bookings/grouped-by-user");
      setGroupedData(response.data.data || response.data);
    } catch (err) {
      setError(err.formattedMessage || "Failed to load grouped bookings");
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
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
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">
        Bookings Grouped by User
      </h2>

      <div className="space-y-4">
        {groupedData.map((user) => (
          <div
            key={user.userId}
            className="border border-gray-200 rounded-lg overflow-hidden"
          >
            {/* User Header */}
            <div
              onClick={() =>
                setExpandedUser(
                  expandedUser === user.userId ? null : user.userId,
                )
              }
              className="bg-gray-50 px-4 py-3 cursor-pointer hover:bg-gray-100 flex justify-between items-center"
            >
              <div className="flex items-center space-x-3">
                <div
                  className={`w-2 h-2 rounded-full ${
                    user.userRole === "admin"
                      ? "bg-red-500"
                      : user.userRole === "owner"
                        ? "bg-yellow-500"
                        : "bg-green-500"
                  }`}
                />
                <div>
                  <span className="font-medium text-gray-900">
                    {user.userName}
                  </span>
                  <span className="ml-2 text-sm text-gray-500">
                    ({user.userEmail})
                  </span>
                </div>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    user.userRole === "admin"
                      ? "bg-red-100 text-red-800"
                      : user.userRole === "owner"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-green-100 text-green-800"
                  }`}
                >
                  {user.userRole}
                </span>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-sm text-gray-600">
                  {user.totalBookings} bookings
                </span>
                <svg
                  className={`w-5 h-5 text-gray-500 transform transition-transform ${
                    expandedUser === user.userId ? "rotate-180" : ""
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>

            {/* User's Bookings */}
            {expandedUser === user.userId && (
              <div className="px-4 py-3 bg-white">
                {user.bookings?.length === 0 ? (
                  <p className="text-sm text-gray-500 py-2">No bookings yet</p>
                ) : (
                  <div className="space-y-2">
                    {user.bookings.map((booking) => (
                      <div
                        key={booking.id}
                        className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0"
                      >
                        <div className="text-sm">
                          <span className="text-gray-900">
                            {formatDateTime(
                              booking.startTime || booking.start_time,
                            )}
                          </span>
                          <span className="text-gray-500 mx-2">→</span>
                          <span className="text-gray-900">
                            {formatDateTime(
                              booking.endTime || booking.end_time,
                            )}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {booking.durationMinutes ||
                            Math.round(
                              (new Date(booking.end_time || booking.endTime) -
                                new Date(
                                  booking.start_time || booking.startTime,
                                )) /
                                60000,
                            )}{" "}
                          min
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default GroupedBookings;
