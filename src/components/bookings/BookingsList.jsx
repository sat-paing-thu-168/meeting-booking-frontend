import React, { useState, useEffect } from "react";
import axios from "../../config/axios";
import { useAuth } from "../../context/AuthContext";

const BookingsList = () => {
  const { user, isAdmin, isOwner } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    userId: "",
    page: 1,
    limit: 10,
  });
  const [pagination, setPagination] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  // In your BookingsList component, update the fetchBookings function
  const fetchBookings = async () => {
    setLoading(true);
    try {
      // Build query params - backend expects offset, not page
      const params = new URLSearchParams();
      if (filters.startDate) params.append("startDate", filters.startDate);
      if (filters.endDate) params.append("endDate", filters.endDate);
      if (filters.userId) params.append("userId", filters.userId);

      // Use offset calculation from page
      const offset = (filters.page - 1) * filters.limit;
      params.append("limit", filters.limit);
      params.append("offset", offset);

      const response = await axios.get(`/bookings?${params.toString()}`);

      // Handle different response structures
      const bookingsData = response.data.bookings || response.data;
      setBookings(bookingsData);

      // Transform backend pagination to frontend format
      if (response.data.pagination) {
        const backendPagination = response.data.pagination;

        // Calculate frontend pagination values
        const currentPage =
          Math.floor(backendPagination.offset / backendPagination.limit) + 1;
        const totalPages = Math.ceil(
          backendPagination.total / backendPagination.limit,
        );

        setPagination({
          // Original backend values
          limit: backendPagination.limit,
          offset: backendPagination.offset,
          total: backendPagination.total,
          remaining: backendPagination.remaining,

          // Calculated frontend values
          page: currentPage,
          totalPages: totalPages,
          hasNextPage: backendPagination.remaining > 0,
          hasPrevPage: currentPage > 1,
        });
      }
    } catch (err) {
      setError(err.formattedMessage || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();

    // Refresh when new booking created
    window.addEventListener("bookingCreated", fetchBookings);
    return () => window.removeEventListener("bookingCreated", fetchBookings);
  }, [filters.page, filters.startDate, filters.endDate, filters.userId]);

  // Handle delete booking
  const handleDelete = async (bookingId) => {
    if (!window.confirm("Are you sure you want to delete this booking?"))
      return;

    setDeletingId(bookingId);
    setError("");

    try {
      await axios.delete(`/bookings/${bookingId}`);
      // Remove from list
      fetchBookings();
      // setBookings(bookings.filter((b) => b.id !== bookingId));
    } catch (err) {
      setError(err.formattedMessage || "Failed to delete booking");
    } finally {
      setDeletingId(null);
    }
  };

  // Check if user can delete a booking
  const canDelete = (booking) => {
    if (isAdmin || isOwner) return true;
    return booking.userId === user?.id;
  };

  // Format date for display
  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium text-gray-900">All Bookings</h2>

        {/* Filters */}
        <div className="flex space-x-2">
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) =>
              setFilters({ ...filters, startDate: e.target.value, page: 1 })
            }
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
            placeholder="Start Date"
          />
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) =>
              setFilters({ ...filters, endDate: e.target.value, page: 1 })
            }
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
            placeholder="End Date"
          />
          {(filters.startDate || filters.endDate) && (
            <button
              onClick={() =>
                setFilters({
                  startDate: "",
                  endDate: "",
                  userId: "",
                  page: 1,
                  limit: 10,
                })
              }
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-900"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-4">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
        </div>
      ) : bookings.length === 0 ? (
        <p className="text-center py-8 text-gray-500">No bookings found</p>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Start Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    End Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {booking.userName || booking.user?.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {booking.userRole || booking.user?.role}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDateTime(booking.startTime || booking.start_time)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {formatDateTime(booking.endTime || booking.end_time)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {booking.durationMinutes ||
                        Math.round(
                          (new Date(booking.end_time || booking.endTime) -
                            new Date(booking.start_time || booking.startTime)) /
                            60000,
                        )}{" "}
                      min
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(
                        booking.createdAt || booking.created_at,
                      ).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      {canDelete(booking) && (
                        <button
                          onClick={() => handleDelete(booking.id)}
                          disabled={deletingId === booking.id}
                          className="text-red-600 hover:text-red-900 disabled:opacity-50"
                        >
                          {deletingId === booking.id ? "Deleting..." : "Delete"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!!pagination && (
            <div className="flex justify-between items-center mt-4">
              {/* Results info */}
              <div className="text-sm text-gray-700">
                Showing{" "}
                <span className="font-medium">
                  {pagination.offset + 1} -{" "}
                  {Math.min(
                    pagination.offset + pagination.limit,
                    pagination.total,
                  )}
                </span>{" "}
                of <span className="font-medium">{pagination.total}</span>{" "}
                results
              </div>

              {/* Pagination controls */}
              <div className="flex space-x-2">
                <button
                  onClick={() =>
                    setFilters({ ...filters, page: filters.page - 1 })
                  }
                  disabled={!pagination.hasPrevPage}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>

                {/* Page numbers */}
                <div className="flex space-x-1">
                  {Array.from(
                    { length: pagination.totalPages },
                    (_, i) => i + 1,
                  )
                    .filter((pageNum) => {
                      // Show current page, first, last, and pages around current
                      const currentPage = pagination.page;
                      return (
                        pageNum === 1 ||
                        pageNum === pagination.totalPages ||
                        Math.abs(pageNum - currentPage) <= 2
                      );
                    })
                    .map((pageNum, index, array) => {
                      // Add ellipsis
                      if (index > 0 && pageNum - array[index - 1] > 1) {
                        return (
                          <React.Fragment key={`ellipsis-${pageNum}`}>
                            <span className="px-3 py-1 text-gray-500">...</span>
                            <button
                              key={pageNum}
                              onClick={() =>
                                setFilters({ ...filters, page: pageNum })
                              }
                              className={`px-3 py-1 border rounded-md text-sm ${
                                pagination.page === pageNum
                                  ? "bg-blue-600 text-white border-blue-600"
                                  : "border-gray-300 hover:bg-gray-50"
                              }`}
                            >
                              {pageNum}
                            </button>
                          </React.Fragment>
                        );
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() =>
                            setFilters({ ...filters, page: pageNum })
                          }
                          className={`px-3 py-1 border rounded-md text-sm ${
                            pagination.page === pageNum
                              ? "bg-blue-600 text-white border-blue-600"
                              : "border-gray-300 hover:bg-gray-50"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                </div>

                <button
                  onClick={() =>
                    setFilters({ ...filters, page: filters.page + 1 })
                  }
                  disabled={!pagination.hasNextPage}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BookingsList;
