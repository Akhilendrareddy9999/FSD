import React, { useState, useEffect } from 'react';
import sampleEvents from '../data/sampleEvents';
import axios from 'axios';
import { Plus, Edit2, Trash2, X, Calendar, MapPin, Users, DollarSign } from 'lucide-react';
import Booking from './Booking';
import Profile from './Profile';

const Dashboard = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [allEvents, setAllEvents] = useState([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState(''); // 'success' or 'error'
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard', 'booking', or 'profile'
  const [selectedEventForBooking, setSelectedEventForBooking] = useState(null);
  const [createEventData, setCreateEventData] = useState({
    title: '',
    description: '',
    category: '',
    date: '',
    location: '',
    seats: '',
    price: ''
  });
  const [updateEventData, setUpdateEventData] = useState({
    title: '',
    description: '',
    category: '',
    date: '',
    location: '',
    price: ''
  });

  // Get cookie function
  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  };

  // Debounce search term for better performance
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch events from database
  const fetchEvents = async () => {
    try {
      setEventsLoading(true);
      const response = await axios.get('http://localhost:8060/api/events');
      setAllEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
      showMessage('Failed to fetch events from database', 'error');
      // Fallback to sample events if database is not available
      setAllEvents(sampleEvents);
    } finally {
      setEventsLoading(false);
    }
  };

  // Check authentication and admin status
  useEffect(() => {
    const userCookie = getCookie('user');
    const token = getCookie('token');
    
    if (userCookie && token) {
      try {
        const userData = JSON.parse(userCookie);
        setUser(userData);
        setIsAdmin(userData.role === 'admin');
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
    
    // Fetch events on component mount
    fetchEvents();
  }, []);

  // Handle booking navigation
  const handleBook = (eventId) => {
    const event = allEvents.find(e => e.id === eventId);
    if (event) {
      setSelectedEventForBooking(event);
      setCurrentView('booking');
    } else {
      showMessage('Event not found', 'error');
    }
  };

  // Handle back to dashboard
  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setSelectedEventForBooking(null);
  };

  // Handle profile navigation
  const handleProfileClick = () => {
    setCurrentView('profile');
  };

  // Show message function
  const showMessage = (msg, type) => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => {
      setMessage('');
      setMessageType('');
    }, 3000);
  };

  // Handle create event
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const token = getCookie('token');
      const response = await axios.post(
        'http://localhost:8060/api/events',
        {
          title: createEventData.title,
          description: createEventData.description,
          category: createEventData.category,
          date: new Date(createEventData.date).toISOString(),
          location: createEventData.location,
          seats: parseInt(createEventData.seats),
          price: parseFloat(createEventData.price) || 0
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      showMessage('Event created successfully!', 'success');
      setShowCreateModal(false);
      setCreateEventData({
        title: '',
        description: '',
        category: '',
        date: '',
        location: '',
        seats: '',
        price: ''
      });
      
      // Refresh events list from database
      await fetchEvents();
    } catch (error) {
      console.error('Error creating event:', error);
      showMessage(error.response?.data?.message || 'Failed to create event', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handle update event
  const handleUpdateEvent = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const token = getCookie('token');
      
      const updateData = {
        ...updateEventData,
        date: updateEventData.date ? new Date(updateEventData.date).toISOString() : undefined,
        price: updateEventData.price ? parseFloat(updateEventData.price) : undefined
      };
      
      console.log('Updating event with data:', updateData);
      console.log('Price value being sent:', updateEventData.price, 'Parsed:', parseFloat(updateEventData.price));
      
      const response = await axios.put(
        `http://localhost:8060/api/events/${selectedEvent.id}`,
        updateData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      console.log('Event updated successfully:', response.data);
      showMessage('Event updated successfully!', 'success');
      setShowUpdateModal(false);
      setSelectedEvent(null);
      
      // Refresh events list from database
      await fetchEvents();
    } catch (error) {
      console.error('Error updating event:', error);
      showMessage(error.response?.data?.message || 'Failed to update event', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete event
  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }
    
    setLoading(true);
    
    try {
      const token = getCookie('token');
      await axios.delete(
        `http://localhost:8060/api/events/${eventId}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }
      );
      
      showMessage('Event deleted successfully!', 'success');
      
      // Refresh events list from database
      await fetchEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
      showMessage(error.response?.data?.message || 'Failed to delete event', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Open update modal
  const openUpdateModal = (event) => {
    setSelectedEvent(event);
    setUpdateEventData({
      title: event.title,
      description: event.description || '',
      category: event.category,
      date: event.date ? new Date(event.date).toISOString().split('T')[0] : '',
      location: event.location,
      price: event.price ? event.price.toString() : ''
    });
    setShowUpdateModal(true);
  };

  // Filter events based on search and category
  const filteredEvents = allEvents.filter(event => {
    // Ensure event has required properties
    if (!event || !event.title) return false;
    
    // Search logic - check title, location, description, and category
    const searchLower = debouncedSearchTerm.toLowerCase().trim();
    const matchesSearch = debouncedSearchTerm === '' || (
      (event.title && event.title.toLowerCase().includes(searchLower)) ||
      (event.location && event.location.toLowerCase().includes(searchLower)) ||
      (event.description && event.description.toLowerCase().includes(searchLower)) ||
      (event.category && event.category.toLowerCase().includes(searchLower))
    );
    
    // Category logic - case insensitive comparison
    const eventCategory = event.category ? event.category.toLowerCase().trim() : '';
    const selectedCategory = filterCategory.toLowerCase().trim();
    const matchesCategory = filterCategory === 'all' || eventCategory === selectedCategory;
    
    return matchesSearch && matchesCategory;
  });

  // Sort filtered events by date (upcoming first)
  const sortedAndFilteredEvents = filteredEvents.sort((a, b) => {
    const dateA = new Date(a.date);
    const dateB = new Date(b.date);
    return dateA - dateB;
  });

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Format price for display
  const formatPrice = (price) => {
    if (price === 0 || price === '0') return 'Free';
    return `$${parseFloat(price).toFixed(2)}`;
  };

  // If viewing profile page, render Profile component
  if (currentView === 'profile') {
    return (
      <Profile 
        onBack={handleBackToDashboard}
      />
    );
  }

  // If viewing booking page, render Booking component
  if (currentView === 'booking' && selectedEventForBooking) {
    // Calculate booked seats from the event's seats data
    const bookedSeatNumbers = selectedEventForBooking.seats 
      ? selectedEventForBooking.seats
          .filter(seat => seat.isBooked)
          .map(seat => {
            // Extract number from seat.number (e.g., "S1" -> 1)
            const seatNum = seat.number.replace('S', '');
            return parseInt(seatNum);
          })
      : [];
    
    // Ensure minimum 50 seats, but use more if event has more
    const eventSeatCount = selectedEventForBooking.seats ? selectedEventForBooking.seats.length : 0;
    const totalSeats = Math.max(eventSeatCount, 50);
    
    return (
      <Booking 
        event={selectedEventForBooking}
        onBack={handleBackToDashboard}
        bookedSeats={bookedSeatNumbers}
        totalSeats={totalSeats}
        onBookingUpdate={fetchEvents} // Refresh events after booking
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                Upcoming Events
              </h1>
              <p className="text-gray-600 text-lg">
                Discover and book amazing events happening near you
              </p>
            </div>
            
            {/* Admin Controls */}
            {isAdmin && (
              <div className="mt-4 md:mt-0">
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-xl hover:from-green-600 hover:to-green-700 transform transition-all duration-200 hover:scale-105 shadow-lg hover:shadow-xl flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Create Event
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {/* User Info */}
          {user && (
            <div className="mt-4 p-4 bg-white rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">
                    Welcome back, <span className="font-semibold text-gray-800">{user.name}</span>
                    {isAdmin && <span className="ml-2 px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">Admin</span>}
                  </p>
                </div>
                
                {/* Profile Icon Button */}
                <button
                  onClick={handleProfileClick}
                  className="flex items-center space-x-2 text-gray-600 hover:text-blue-600 transition-colors group"
                  title="View Profile"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm group-hover:scale-110 transition-transform">
                    {user.name?.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium">Profile</span>
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* Message Display */}
        {message && (
          <div className={`mb-6 p-4 rounded-xl text-center ${
            messageType === 'success' 
              ? 'bg-green-100 text-green-700 border border-green-200' 
              : 'bg-red-100 text-red-700 border border-red-200'
          }`}>
            {message}
          </div>
        )}

        {/* Search and Filter Section */}
        <div className="mb-8 bg-white rounded-2xl shadow-lg p-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Bar */}
            <div className="flex-1">
              <label htmlFor="search" className="sr-only">
                Search events
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg
                    className="h-5 w-5 text-gray-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <input
                  id="search"
                  type="text"
                  placeholder="Search by title, location, description, or category..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl leading-5 bg-gray-50 placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
                />
              </div>
            </div>

            {/* Filter Dropdown */}
            <div className="md:w-48">
              <label htmlFor="filter" className="sr-only">
                Filter events
              </label>
              <select
                id="filter"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="block w-full px-3 py-3 border border-gray-300 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200"
              >
                <option value="all">All Categories</option>
                <option value="music">Music</option>
                <option value="sports">Sports</option>
                <option value="arts">Arts & Culture</option>
                <option value="business">Business</option>
                <option value="food">Food & Drink</option>
              </select>
            </div>
            
            {/* Refresh Button */}
            <div>
              <button
                onClick={fetchEvents}
                disabled={eventsLoading}
                className="px-4 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                <svg
                  className={`h-4 w-4 ${eventsLoading ? 'animate-spin' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
                Refresh
              </button>
            </div>
          </div>
          
          {/* Results Count and Clear Filters */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="text-sm text-gray-600">
              Showing {sortedAndFilteredEvents.length} of {allEvents.length} events
              {searchTerm && ` matching "${searchTerm}"`}
              {filterCategory !== 'all' && ` in ${filterCategory.charAt(0).toUpperCase() + filterCategory.slice(1)}`}
            </div>
            
            {/* Clear Filters Button */}
            {(searchTerm || filterCategory !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterCategory('all');
                }}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Events Grid */}
        {eventsLoading ? (
          <div className="text-center py-12">
            <div className="mx-auto h-24 w-24 text-gray-400 mb-4">
              <svg
                className="animate-spin w-full h-full"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Loading Events...
            </h3>
            <p className="text-gray-500">
              Fetching events from database
            </p>
          </div>
        ) : sortedAndFilteredEvents.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto h-24 w-24 text-gray-400 mb-4">
              <svg
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                className="w-full h-full"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {(searchTerm || filterCategory !== 'all') ? 'No matching events found' : 'No events found'}
            </h3>
            <p className="text-gray-500">
              {(searchTerm || filterCategory !== 'all') 
                ? 'Try adjusting your search criteria or filters' 
                : 'Check back soon for exciting upcoming events!'}
            </p>
            {(searchTerm || filterCategory !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilterCategory('all');
                }}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {sortedAndFilteredEvents.map((event) => (
              <div
                key={event.id}
                className="bg-white rounded-2xl shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-xl"
              >
                {/* Event Image */}
                <div className="relative h-48 bg-gray-200 overflow-hidden">
                  {event.image ? (
                    <img
                      src={event.image}
                      alt={event.title}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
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
                  
                  {/* Price Badge */}
                  <div className="absolute top-3 right-3">
                    <span className="bg-white bg-opacity-90 backdrop-blur-sm text-gray-800 px-3 py-1 rounded-full text-sm font-semibold shadow-md">
                      {formatPrice(event.price || 0)}
                    </span>
                  </div>
                  
                  {/* Event ID Badge for debugging */}
                  {isAdmin && (
                    <div className="absolute top-3 left-3">
                      <span className="bg-blue-500 bg-opacity-90 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs font-semibold shadow-md">
                        ID: {event.id}
                      </span>
                    </div>
                  )}
                </div>

                {/* Event Details */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                    {event.title}
                  </h3>
                  
                  <div className="space-y-2 mb-4">
                    {/* Category */}
                    {event.category && (
                      <div className="flex items-center text-gray-600">
                        <svg
                          className="w-4 h-4 mr-2 flex-shrink-0"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                          />
                        </svg>
                        <span className="text-sm capitalize font-medium text-blue-600">
                          {event.category}
                        </span>
                      </div>
                    )}
                    
                    {/* Date */}
                    <div className="flex items-center text-gray-600">
                      <svg
                        className="w-4 h-4 mr-2 flex-shrink-0"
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
                      <span className="text-sm">{formatDate(event.date)}</span>
                    </div>

                    {/* Location */}
                    <div className="flex items-center text-gray-600">
                      <svg
                        className="w-4 h-4 mr-2 flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      <span className="text-sm line-clamp-1">{event.location}</span>
                    </div>
                    
                    {/* Description Preview */}
                    {event.description && (
                      <div className="text-sm text-gray-500 line-clamp-2 mt-2">
                        {event.description}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    {/* Book Button */}
                    <button
                      onClick={() => handleBook(event.id)}
                      className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 px-4 rounded-xl hover:from-blue-700 hover:to-purple-700 transform transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 shadow-lg hover:shadow-xl"
                    >
                      Book Now
                    </button>
                    
                    {/* Admin Action Buttons */}
                    {isAdmin && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => openUpdateModal(event)}
                          className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-semibold py-2 px-3 rounded-lg hover:from-yellow-600 hover:to-orange-600 transform transition-all duration-200 hover:scale-[1.02] flex items-center justify-center gap-1"
                        >
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteEvent(event.id)}
                          className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold py-2 px-3 rounded-lg hover:from-red-600 hover:to-red-700 transform transition-all duration-200 hover:scale-[1.02] flex items-center justify-center gap-1"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Create Event Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Create New Event</h2>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Event Title
                  </label>
                  <input
                    type="text"
                    value={createEventData.title}
                    onChange={(e) => setCreateEventData({...createEventData, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={createEventData.description}
                    onChange={(e) => setCreateEventData({...createEventData, description: e.target.value})}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={createEventData.category}
                    onChange={(e) => setCreateEventData({...createEventData, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select Category</option>
                    <option value="music">Music</option>
                    <option value="sports">Sports</option>
                    <option value="arts">Arts & Culture</option>
                    <option value="business">Business</option>
                    <option value="food">Food & Drink</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="datetime-local"
                    value={createEventData.date}
                    onChange={(e) => setCreateEventData({...createEventData, date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={createEventData.location}
                    onChange={(e) => setCreateEventData({...createEventData, location: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Number of Seats
                  </label>
                  <input
                    type="number"
                    value={createEventData.seats}
                    onChange={(e) => setCreateEventData({...createEventData, seats: e.target.value})}
                    min="1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price (Leave empty for free)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={createEventData.price}
                    onChange={(e) => setCreateEventData({...createEventData, price: e.target.value})}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-green-700 transition-all disabled:opacity-50"
                  >
                    {loading ? 'Creating...' : 'Create Event'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      
      {/* Update Event Modal */}
      {showUpdateModal && selectedEvent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-800">Update Event</h2>
                <button
                  onClick={() => setShowUpdateModal(false)}
                  className="text-gray-500 hover:text-gray-700 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <form onSubmit={handleUpdateEvent} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Event Title
                  </label>
                  <input
                    type="text"
                    value={updateEventData.title}
                    onChange={(e) => setUpdateEventData({...updateEventData, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    value={updateEventData.description}
                    onChange={(e) => setUpdateEventData({...updateEventData, description: e.target.value})}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={updateEventData.category}
                    onChange={(e) => setUpdateEventData({...updateEventData, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select Category</option>
                    <option value="music">Music</option>
                    <option value="sports">Sports</option>
                    <option value="arts">Arts & Culture</option>
                    <option value="business">Business</option>
                    <option value="food">Food & Drink</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={updateEventData.date}
                    onChange={(e) => setUpdateEventData({...updateEventData, date: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={updateEventData.location}
                    onChange={(e) => setUpdateEventData({...updateEventData, location: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price (Leave empty for free)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={updateEventData.price}
                    onChange={(e) => setUpdateEventData({...updateEventData, price: e.target.value})}
                    min="0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="0.00"
                  />
                </div>
                
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowUpdateModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-2 rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all disabled:opacity-50"
                  >
                    {loading ? 'Updating...' : 'Update Event'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;