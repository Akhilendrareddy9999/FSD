import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, MapPin, Tag, Users, DollarSign, Clock, ArrowLeft, X } from 'lucide-react';
import axios from 'axios';

const Booking = ({ 
  event = {
    id: 1,
    title: "Summer Music Festival 2024",
    category: "concert",
    date: "2024-07-15T19:00:00Z",
    location: "Central Park, New York",
    description: "Join us for an unforgettable evening of music under the stars with top artists from around the world.",
    price: 75.00,
    image: null
  },
  bookedSeats = [],
  onBack = () => {},
  totalSeats = 50,
  onBookingUpdate = () => {}
}) => {
  const navigate = useNavigate();
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentBooking, setCurrentBooking] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  // Ensure minimum 50 seats for every event
  const minimumSeats = Math.max(totalSeats, 50);
  const effectiveBookedSeats = bookedSeats.filter(seat => seat <= minimumSeats);

  // Get cookie function
  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  };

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

  // Handle seat selection
  const handleSeatClick = (seatNumber) => {
    if (effectiveBookedSeats.includes(seatNumber)) return; // Can't select booked seats
    
    setSelectedSeats(prev => {
      if (prev.includes(seatNumber)) {
        // Remove seat if already selected
        return prev.filter(seat => seat !== seatNumber);
      } else {
        // Add seat if not selected
        return [...prev, seatNumber];
      }
    });
  };

  // Get seat status
  const getSeatStatus = (seatNumber) => {
    if (effectiveBookedSeats.includes(seatNumber)) return 'booked';
    if (selectedSeats.includes(seatNumber)) return 'selected';
    return 'available';
  };

  // Get seat styling
  const getSeatStyling = (seatNumber) => {
    const status = getSeatStatus(seatNumber);
    const baseClasses = "w-8 h-8 m-1 rounded text-xs font-medium flex items-center justify-center transition-all duration-200 cursor-pointer";
    
    switch (status) {
      case 'booked':
        return `${baseClasses} bg-red-200 text-red-800 cursor-not-allowed opacity-50`;
      case 'selected':
        return `${baseClasses} bg-blue-500 text-white hover:bg-blue-600 transform scale-110 shadow-lg`;
      case 'available':
      default:
        return `${baseClasses} bg-gray-200 text-gray-700 hover:bg-gray-300 hover:scale-105`;
    }
  };

  // Calculate total price
  const calculateTotal = () => {
    if (event.category?.toLowerCase() === 'concert') {
      return event.price || 0;
    }
    return (selectedSeats.length * (event.price || 0));
  };

  // Handle booking confirmation
  const handleBooking = async () => {
    setLoading(true);
    
    try {
      const token = getCookie('token');
      if (!token) {
        alert('Please login to book events');
        setLoading(false);
        return;
      }

      // Prepare booking data based on event type
      const isGeneralAdmission = event.category?.toLowerCase() === 'concert';
      
      // For seat selection events, format seat numbers as strings
      // Backend expects seat numbers like "S1", "S2", etc.
      const seatsToBook = isGeneralAdmission ? [] : selectedSeats.map(seat => `S${seat}`);
      
      const bookingData = {
        eventId: event.id,
        seats: seatsToBook
      };
      
      console.log('Creating booking with data:', bookingData);
      console.log('Selected seats for booking:', selectedSeats);
      console.log('Formatted seats for API:', seatsToBook);
      
      const response = await axios.post(
        'http://localhost:8060/api/bookings',
        bookingData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      console.log('Booking created:', response.data);
      
      // Store the booking with proper seat information
      const bookingWithSeats = {
        ...response.data,
        bookedSeats: isGeneralAdmission ? [] : selectedSeats,
        seatNumbers: isGeneralAdmission ? [] : seatsToBook
      };
      
      setCurrentBooking(bookingWithSeats);
      
      // Navigate to PaymentDetails page with booking and event data
      navigate('/payment-details', {
        state: {
          booking: bookingWithSeats,
          event: event
        }
      });
      
      // Call the callback to refresh event data in parent component
      if (onBookingUpdate) {
        await onBookingUpdate();
      }
      
    } catch (error) {
      console.error('Booking error:', error);
      const errorMessage = error.response?.data?.message || 'Booking failed. Please try again.';
      alert(`Booking failed: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel booking
  const handleCancelBooking = async () => {
    if (!currentBooking || !currentBooking.id) {
      alert('No booking to cancel');
      return;
    }

    setCancelLoading(true);
    
    try {
      const token = getCookie('token');
      if (!token) {
        alert('Please login to cancel bookings');
        setCancelLoading(false);
        return;
      }

      console.log('Canceling booking:', currentBooking.id);
      
      await axios.delete(
        `http://localhost:8060/api/bookings/${currentBooking.id}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      alert('Booking cancelled successfully!');
      setCurrentBooking(null);
      setShowCancelModal(false);
      setSelectedSeats([]);
      
      // Refresh event data to update seat availability
      if (onBookingUpdate) {
        await onBookingUpdate();
      }
      
      // Optionally refresh the page or go back to events
      // onBack();
      
    } catch (error) {
      console.error('Cancel booking error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to cancel booking. Please try again.';
      alert(`Cancel failed: ${errorMessage}`);
    } finally {
      setCancelLoading(false);
    }
  };

  const eventDateTime = formatDate(event.date);
  const showSeatSelection = event.category?.toLowerCase() !== 'concert';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={onBack}
            className="flex items-center text-gray-600 hover:text-gray-800 transition-colors mb-4"
          >
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Events
          </button>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
            Book Your Experience
          </h1>
          <p className="text-gray-600 mt-2">
            Complete your booking for this amazing event
          </p>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Event Details Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              {/* Event Image */}
              <div className="relative h-64 md:h-80 bg-gray-200 overflow-hidden">
                {event.image ? (
                  <img
                    src={event.image}
                    alt={event.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
                    <svg
                      className="w-24 h-24 text-white opacity-50"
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
                
                {/* Price Badge */}
                <div className="absolute top-4 right-4">
                  <span className="bg-white bg-opacity-90 backdrop-blur-sm text-gray-800 px-4 py-2 rounded-full font-bold text-lg shadow-lg">
                    {formatPrice(event.price)}
                  </span>
                </div>
              </div>

              {/* Event Information */}
              <div className="p-6 md:p-8">
                <div className="mb-6">
                  <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                    {event.title}
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {/* Category */}
                    <div className="flex items-center text-gray-600">
                      <Tag className="h-5 w-5 mr-3 text-blue-500" />
                      <span className="font-medium capitalize">{event.category}</span>
                    </div>

                    {/* Date */}
                    <div className="flex items-center text-gray-600">
                      <Calendar className="h-5 w-5 mr-3 text-green-500" />
                      <div>
                        <div className="font-medium">{eventDateTime.date}</div>
                        <div className="text-sm text-gray-500">{eventDateTime.time}</div>
                      </div>
                    </div>

                    {/* Location */}
                    <div className="flex items-center text-gray-600">
                      <MapPin className="h-5 w-5 mr-3 text-red-500" />
                      <span className="font-medium">{event.location}</span>
                    </div>

                    {/* Duration/Type Info */}
                    <div className="flex items-center text-gray-600">
                      <Clock className="h-5 w-5 mr-3 text-purple-500" />
                      <span className="font-medium">
                        {showSeatSelection ? 'Reserved Seating' : 'General Admission'}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">About this Event</h3>
                    <p className="text-gray-600 leading-relaxed">
                      {event.description}
                    </p>
                  </div>
                </div>

                {/* Seat Selection Section */}
                {showSeatSelection && (
                  <div className="border-t pt-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                      <Users className="h-6 w-6 mr-2 text-blue-500" />
                      Select Your Seats
                    </h3>
                    
                    {/* Seat Legend */}
                    <div className="flex flex-wrap gap-4 mb-6 text-sm">
                      <div className="flex items-center">
                        <div className="w-4 h-4 bg-gray-200 rounded mr-2"></div>
                        <span>Available</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-4 h-4 bg-blue-500 rounded mr-2"></div>
                        <span>Selected</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-4 h-4 bg-red-200 rounded mr-2"></div>
                        <span>Booked</span>
                      </div>
                    </div>

                    {/* Stage/Screen Indicator */}
                    <div className="text-center mb-6">
                      <div className="inline-block bg-gray-800 text-white px-8 py-2 rounded-lg font-medium">
                        STAGE
                      </div>
                    </div>

                    {/* Seat Grid */}
                    <div className="bg-gray-50 p-6 rounded-xl">
                      <div className="grid grid-cols-10 gap-1 max-w-md mx-auto">
                        {Array.from({ length: minimumSeats }, (_, index) => {
                          const seatNumber = index + 1;
                          return (
                            <button
                              key={seatNumber}
                              onClick={() => handleSeatClick(seatNumber)}
                              className={getSeatStyling(seatNumber)}
                              disabled={effectiveBookedSeats.includes(seatNumber) || currentBooking}
                              title={`Seat ${seatNumber} ${effectiveBookedSeats.includes(seatNumber) ? '(Booked)' : currentBooking ? '(Booking Confirmed)' : '(Available)'}`}
                            >
                              {seatNumber}
                            </button>
                          );
                        })}
                      </div>
                      
                      {/* Seat Count Info */}
                      <div className="mt-4 text-center text-sm text-gray-600">
                        <p>Total Seats Available: {minimumSeats}</p>
                        <p>Seats Booked: {effectiveBookedSeats.length}</p>
                        <p>Seats Available: {minimumSeats - effectiveBookedSeats.length}</p>
                      </div>
                      
                      {/* Debug info for development */}
                      {process.env.NODE_ENV === 'development' && (
                        <div className="mt-4 text-xs text-gray-500">
                          <p>Original Total Seats: {totalSeats}</p>
                          <p>Minimum Seats Applied: {minimumSeats}</p>
                          <p>Booked Seats: [{effectiveBookedSeats.join(', ')}]</p>
                          <p>Selected Seats: [{selectedSeats.join(', ')}]</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Booking Summary Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-6">
              <h3 className="text-xl font-bold text-gray-900 mb-6">Booking Summary</h3>
              
              {/* Current Booking Status */}
              {currentBooking && (
                <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
                  <div className="flex items-center mb-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                    <span className="font-semibold text-green-800">Booking Confirmed</span>
                  </div>
                  <div className="text-sm text-green-700 space-y-1">
                    <p>Booking ID: {currentBooking.id}</p>
                    {currentBooking.seats && currentBooking.seats.length > 0 && (
                      <p>Seats: {currentBooking.seats.map(seat => seat.number).join(', ')}</p>
                    )}
                  </div>
                </div>
              )}
              
              {/* Event Summary */}
              <div className="space-y-3 mb-6 pb-6 border-b">
                <div className="flex justify-between">
                  <span className="text-gray-600">Event</span>
                  <span className="font-medium text-right">{event.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Date</span>
                  <span className="font-medium">{eventDateTime.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Time</span>
                  <span className="font-medium">{eventDateTime.time}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Category</span>
                  <span className="font-medium capitalize">{event.category}</span>
                </div>
              </div>

              {/* Seat Selection Summary */}
              {showSeatSelection ? (
                <div className="space-y-3 mb-6 pb-6 border-b">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Selected Seats</span>
                    <span className="font-medium">
                      {selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Quantity</span>
                    <span className="font-medium">{selectedSeats.length} seat(s)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Price per seat</span>
                    <span className="font-medium">{formatPrice(event.price)}</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 mb-6 pb-6 border-b">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Admission Type</span>
                    <span className="font-medium">General Admission</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Quantity</span>
                    <span className="font-medium">1 ticket</span>
                  </div>
                </div>
              )}

              {/* Total */}
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-blue-600">{formatPrice(calculateTotal())}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {/* Confirm Booking Button */}
                {!currentBooking && (
                  <button
                    onClick={handleBooking}
                    disabled={loading || (showSeatSelection && selectedSeats.length === 0)}
                    className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold py-4 px-6 rounded-xl hover:from-blue-700 hover:to-purple-700 transform transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-2"></div>
                        Processing...
                      </div>
                    ) : (
                      <div className="flex items-center justify-center">
                        <DollarSign className="h-5 w-5 mr-2" />
                        Confirm Booking
                      </div>
                    )}
                  </button>
                )}
                
                {/* Cancel Booking Button */}
                {currentBooking && (
                  <button
                    onClick={() => setShowCancelModal(true)}
                    disabled={cancelLoading}
                    className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white font-bold py-4 px-6 rounded-xl hover:from-red-600 hover:to-red-700 transform transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                  >
                    <div className="flex items-center justify-center">
                      <X className="h-5 w-5 mr-2" />
                      Cancel Booking
                    </div>
                  </button>
                )}
              </div>

              {/* Booking Requirements */}
              {!currentBooking && showSeatSelection && selectedSeats.length === 0 && (
                <p className="text-sm text-gray-500 text-center mt-3">
                  Please select at least one seat to continue
                </p>
              )}

              {/* Additional Info */}
              <div className="mt-6 pt-6 border-t">
                <div className="text-xs text-gray-500 space-y-2">
                  <p>• Booking confirmation will be sent via email</p>
                  <p>• Tickets are non-refundable</p>
                  <p>• Please arrive 30 minutes before event time</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Cancel Booking Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">Cancel Booking</h3>
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="mb-6">
                <p className="text-gray-600 mb-4">
                  Are you sure you want to cancel your booking for <strong>{event.title}</strong>?
                </p>
                
                {currentBooking && (
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="text-sm text-gray-700 space-y-1">
                      <p><strong>Booking ID:</strong> {currentBooking.id}</p>
                      {currentBooking.seats && currentBooking.seats.length > 0 && (
                        <p><strong>Seats:</strong> {currentBooking.seats.map(seat => seat.number).join(', ')}</p>
                      )}
                      <p><strong>Amount:</strong> {formatPrice(calculateTotal())}</p>
                    </div>
                  </div>
                )}
                
                <p className="text-sm text-red-600 mt-3">
                  <strong>Warning:</strong> This action cannot be undone. Your seats will be released and available for other users.
                </p>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Keep Booking
                </button>
                <button
                  onClick={handleCancelBooking}
                  disabled={cancelLoading}
                  className="flex-1 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center"
                >
                  {cancelLoading ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Canceling...
                    </div>
                  ) : (
                    'Yes, Cancel Booking'
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Booking;