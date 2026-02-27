import React, { useState } from "react";
import axios from "../../config/axios";
import { useAuth } from "../../context/AuthContext";

const BookingForm = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    startTime: "",
    endTime: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [conflictDetails, setConflictDetails] = useState(null);
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear errors when user types
    setError("");
    setConflictDetails(null);
  };

  const validateForm = () => {
    if (!formData.startTime || !formData.endTime) {
      setError("Both start and end times are required");
      return false;
    }

    const start = new Date(formData.startTime);
    const end = new Date(formData.endTime);
    const now = new Date();

    if (start >= end) {
      setError("Start time must be before end time");
      return false;
    }

    if (start < now) {
      setError("Cannot create bookings in the past");
      return false;
    }

    const durationMinutes = (end - start) / (1000 * 60);
    if (durationMinutes < 15) {
      setError("Booking must be at least 15 minutes long");
      return false;
    }

    if (durationMinutes > 24 * 60) {
      setError("Booking cannot exceed 24 hours");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setError("");
    setConflictDetails(null);
    setSuccess("");

    try {
      const response = await axios.post("/bookings/create", {
        startTime: new Date(formData.startTime).toISOString(),
        endTime: new Date(formData.endTime).toISOString(),
      });

      setSuccess("Booking created successfully!");
      setFormData({ startTime: "", endTime: "" });

      // Refresh bookings list after 2 seconds
      setTimeout(() => {
        window.dispatchEvent(new Event("bookingCreated"));
      }, 2000);
    } catch (err) {
      // Check if this is a conflict error with details
      if (err.response?.data?.conflicts) {
        setConflictDetails(err.response.data);
        setError(""); // Clear general error
      } else {
        setError(err.formattedMessage || "Failed to create booking");
      }
    } finally {
      setLoading(false);
    }
  };

  // Format time for display
  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString([], {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-lg font-medium text-gray-900 mb-4">
        Create New Booking
      </h2>

      {/* Role Info */}
      <div className="mb-4 p-3 bg-blue-50 rounded-md">
        <p className="text-sm text-blue-700">
          <span className="font-medium">Note:</span> Back-to-back bookings are
          allowed (e.g., 9-10am and 10-11am)
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Start Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Start Time
          </label>
          <input
            type="datetime-local"
            name="startTime"
            value={formData.startTime}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            required
          />
          <p className="mt-1 text-xs text-gray-500">
            Times are in your local timezone
          </p>
        </div>

        {/* End Time */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            End Time
          </label>
          <input
            type="datetime-local"
            name="endTime"
            value={formData.endTime}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            required
          />
        </div>

        {/* Duration Preview */}
        {formData.startTime && formData.endTime && (
          <div className="text-sm text-gray-600">
            Duration:{" "}
            {(
              (new Date(formData.endTime) - new Date(formData.startTime)) /
              (1000 * 60)
            ).toFixed(0)}{" "}
            minutes
          </div>
        )}

        {/* Conflict Error Display - Beautiful Version */}
        {conflictDetails && (
          <div className="rounded-md bg-orange-50 border border-orange-200 overflow-hidden">
            {/* Header */}
            <div className="bg-orange-100 px-4 py-3 flex items-center space-x-2">
              <svg
                className="h-5 w-5 text-orange-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h3 className="text-sm font-medium text-orange-800">
                {conflictDetails.details || "Time slot unavailable"}
              </h3>
            </div>

            {/* Conflict details */}
            <div className="px-4 py-3">
              <p className="text-sm text-orange-700 mb-2">
                The following booking(s) conflict with your requested time:
              </p>

              <div className="space-y-2">
                {conflictDetails.conflicts.map((conflict, index) => (
                  <div
                    key={conflict.id || index}
                    className="bg-white rounded-md p-3 border border-orange-100"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        {/* Calendar icon */}
                        <svg
                          className="h-4 w-4 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                        <span className="text-sm font-medium text-gray-900">
                          {formatDate(conflict.start)}
                        </span>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          conflict.bookedBy === "you"
                            ? "bg-blue-100 text-blue-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {conflict.bookedBy === "you"
                          ? "Your booking"
                          : `Booked by ${conflict.bookedBy}`}
                      </span>
                    </div>

                    {/* Time range */}
                    <div className="mt-2 flex items-center space-x-2 text-sm">
                      <span className="text-gray-900 font-medium">
                        {formatTime(conflict.start)}
                      </span>
                      <span className="text-gray-400">→</span>
                      <span className="text-gray-900 font-medium">
                        {formatTime(conflict.end)}
                      </span>
                    </div>

                    {/* Duration */}
                    <div className="mt-1 text-xs text-gray-500">
                      Duration:{" "}
                      {Math.round(
                        (new Date(conflict.end) - new Date(conflict.start)) /
                          (1000 * 60),
                      )}{" "}
                      minutes
                    </div>
                  </div>
                ))}
              </div>

              {/* Suggestions */}
              <div className="mt-4 p-3 bg-orange-100 rounded-md">
                <p className="text-xs text-orange-800">
                  <span className="font-medium">💡 Suggestions:</span>
                  <br />
                  • Try a different time slot
                  <br />
                  • Remember back-to-back bookings are allowed (e.g., if this
                  ends at 10:30, you can book from 10:30)
                  <br />• Check the bookings list to see available slots
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Simple Error Message */}
        {error && !conflictDetails && (
          <div className="rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-red-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Success Message */}
        {success && (
          <div className="rounded-md bg-green-50 p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg
                  className="h-5 w-5 text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-800">{success}</p>
              </div>
            </div>
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Booking"}
        </button>
      </form>
    </div>
  );
};

export default BookingForm;
