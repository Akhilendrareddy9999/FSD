import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Tag, Users, ArrowLeft, CheckCircle, Clock } from 'lucide-react';

const PaymentDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  // Get booking data from navigation state
  const bookingData = location.state?.booking;
  const eventData = location.state?.event;

  useEffect(() => {
    if (!bookingData || !eventData) {
      // Redirect back to dashboard if no booking data
      navigate('/dashboard');
      return;
    }

    setBooking(bookingData);
    setLoading(false);
  }, [bookingData, eventData, navigate]);



  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }),
      time: date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      })
    };
  };

  // Format price for display
  const formatPrice = (price) => {
    if (price === 0 || price === '0') return 'Free';
    return `$${parseFloat(price).toFixed(2)}`;
  };

  // Calculate total price
  const calculateTotal = () => {
    if (!booking || !eventData) return 0;
    
    if (eventData.category?.toLowerCase() === 'concert') {
      return eventData.price || 0;
    }
    return (booking.seats?.length || 1) * (eventData.price || 0);
  };



  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading payment details...</p>
        </div>
      </div>
    );
  }

  if (!booking || !eventData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No booking data found</p>
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const eventDateTime = formatDate(eventData.date);
  const showSeatSelection = eventData.category?.toLowerCase() !== 'concert';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-gray-600 hover:text-gray-800 transition-colors mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Dashboard
          </button>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
            Payment Confirmation
          </h1>
          <p className="text-gray-600 mt-2">
            Your booking has been confirmed successfully!
          </p>
        </div>

        {/* Success Status */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-center mb-4">
            <CheckCircle className="h-16 w-16 text-green-500" />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Confirmed!</h2>
            <p className="text-gray-600 mb-4">
              Your booking ID is: <span className="font-mono font-bold text-blue-600">{booking.id}</span>
            </p>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-800 text-sm">
                ✓ Booking confirmation email has been sent<br />
                ✓ Your seats have been reserved<br />
                ✓ Payment completed successfully
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Event Details */}
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            {/* Event Image */}
            <div className="relative h-48 bg-gray-200 overflow-hidden">
              {eventData.image ? (
                <img
                  src={eventData.image}
                  alt={eventData.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
                  <svg
                    className="w-16 h-16 text-white opacity-50"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
              )}
            </div>

            {/* Event Information */}
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Event Details</h3>
              
              <div className="space-y-3 mb-4">
                <div className="flex items-center text-gray-600">
                  <Tag className="h-5 w-5 mr-3 text-blue-500" />
                  <div>
                    <div className="font-medium">{eventData.title}</div>
                    <div className="text-sm text-gray-500 capitalize">{eventData.category}</div>
                  </div>
                </div>

                <div className="flex items-center text-gray-600">
                  <Calendar className="h-5 w-5 mr-3 text-green-500" />
                  <div>
                    <div className="font-medium">{eventDateTime.date}</div>
                    <div className="text-sm text-gray-500">{eventDateTime.time}</div>
                  </div>
                </div>

                <div className="flex items-center text-gray-600">
                  <MapPin className="h-5 w-5 mr-3 text-red-500" />
                  <span className="font-medium">{eventData.location}</span>
                </div>

                <div className="flex items-center text-gray-600">
                  <Clock className="h-5 w-5 mr-3 text-purple-500" />
                  <span className="font-medium">
                    {showSeatSelection ? 'Reserved Seating' : 'General Admission'}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="border-t pt-4">
                <h4 className="font-semibold text-gray-900 mb-2">About this Event</h4>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {eventData.description}
                </p>
              </div>
            </div>
          </div>

          {/* Booking Summary */}
          <div className="space-y-6">
            {/* Booking Summary */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Booking Summary</h3>
              
              <div className="space-y-3 mb-4 pb-4 border-b">
                <div className="flex justify-between">
                  <span className="text-gray-600">Booking ID</span>
                  <span className="font-mono font-medium">{booking.id}</span>
                </div>
                
                {showSeatSelection && booking.seats && booking.seats.length > 0 ? (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Seats</span>
                      <span className="font-medium">
                        {booking.seats.map(seat => seat.number).join(', ')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Quantity</span>
                      <span className="font-medium">{booking.seats.length} seat(s)</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Admission Type</span>
                      <span className="font-medium">General Admission</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Quantity</span>
                      <span className="font-medium">1 ticket</span>
                    </div>
                  </>
                )}
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Price per ticket</span>
                  <span className="font-medium">{formatPrice(eventData.price)}</span>
                </div>
              </div>

              <div className="flex justify-between text-lg font-bold">
                <span>Total Paid</span>
                <span className="text-green-600">{formatPrice(calculateTotal())}</span>
              </div>
            </div>



            {/* Important Information */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
              <h4 className="font-semibold text-yellow-800 mb-3">Important Information</h4>
              <div className="text-sm text-yellow-700 space-y-2">
                <p>• Please arrive 30 minutes before the event start time</p>
                <p>• Bring a valid ID for event entry</p>
                <p>• Keep your booking confirmation email handy</p>
                <p>• This booking is non-refundable</p>
                <p>• Contact support for any questions about your booking</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentDetails;