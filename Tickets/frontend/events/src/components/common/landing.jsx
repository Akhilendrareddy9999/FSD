import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Shield, Star, Settings, MapPin, Clock, Users, Award, Zap, LogOut } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);

  // Check if user is authenticated on component mount
  useEffect(() => {
    const checkAuthStatus = () => {
      const token = getCookie('token');
      const userData = getCookie('user');
      
      if (token && userData) {
        setIsAuthenticated(true);
        try {
          setUser(JSON.parse(userData));
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      }
    };
    
    checkAuthStatus();
  }, []);

  // Helper function to get cookie value
  const getCookie = (name) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  };

  // Function to clear cookies and logout
  const handleLogout = () => {
    document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie = 'user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    setIsAuthenticated(false);
    setUser(null);
  };

  const handleSignInClick = () => {
    if (isAuthenticated) {
      // If authenticated, navigate to dashboard for all users
      navigate('/dashboard');
    } else {
      navigate('/signin');
    }
  };

  const handleSignUpClick = () => {
    if (isAuthenticated) {
      // If authenticated, navigate to dashboard for all users
      navigate('/dashboard');
    } else {
      navigate('/signin');
    }
  };

  return (
    <div className="min-h-screen h-full w-full bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 relative overflow-hidden">
      {/* Background animated orbs */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/30 to-purple-400/30 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-pink-400/30 to-orange-400/30 rounded-full blur-xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-gradient-to-br from-purple-400/20 to-blue-400/20 rounded-full blur-xl animate-pulse delay-500"></div>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-2 h-2 bg-blue-400 rounded-full animate-bounce delay-300"></div>
        <div className="absolute top-40 right-32 w-1 h-1 bg-purple-400 rounded-full animate-bounce delay-700"></div>
        <div className="absolute bottom-40 left-32 w-3 h-3 bg-pink-400 rounded-full animate-bounce delay-1000"></div>
        <div className="absolute bottom-20 right-20 w-1 h-1 bg-orange-400 rounded-full animate-bounce delay-500"></div>
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Glassmorphism Navbar */}
        <nav className="fixed top-0 left-0 right-0 z-50 bg-white/70 backdrop-blur-lg border-b border-white/30 shadow-xl">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <div className="flex-shrink-0 flex items-center">
                  <Calendar className="h-8 w-8 text-blue-600" />
                  <span className="ml-2 text-xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                    EventHub
                  </span>
                </div>
              </div>
              
              <div className="hidden md:block">
                <div className="ml-10 flex items-baseline space-x-6">
                  <a href="#" className="text-gray-900 hover:text-blue-600 px-3 py-2 text-sm font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 rounded-lg transform hover:scale-105">
                    Home
                  </a>
                  <button onClick={() => navigate('/dashboard')} className="text-gray-600 hover:text-purple-600 px-3 py-2 text-sm font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-purple-50 hover:to-purple-100 rounded-lg transform hover:scale-105">
                    Browse Events
                  </button>
                  <a href="#" className="text-gray-600 hover:text-green-600 px-3 py-2 text-sm font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-green-50 hover:to-green-100 rounded-lg transform hover:scale-105">
                    About
                  </a>
                  <a href="#" className="text-gray-600 hover:text-orange-600 px-3 py-2 text-sm font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-orange-50 hover:to-orange-100 rounded-lg transform hover:scale-105">
                    Contact
                  </a>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                {isAuthenticated ? (
                  // Authenticated user menu
                  <>
                    <div className="flex items-center space-x-3">
                      <div className="text-sm">
                        <span className="text-gray-600">Welcome back,</span>
                        <span className="font-medium text-gray-900 ml-1">{user?.name}</span>
                      </div>
                      <button 
                        onClick={() => navigate('/profile')}
                        className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold text-sm hover:scale-110 transition-transform cursor-pointer"
                        title="View Profile"
                      >
                        {user?.name?.charAt(0).toUpperCase()}
                      </button>
                    </div>
                    <button 
                      onClick={() => navigate('/dashboard')}
                      className="text-gray-700 hover:text-blue-600 px-4 py-2 text-sm font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 rounded-lg transform hover:scale-105"
                    >
                      Browse Events
                    </button>
                    <button 
                      onClick={handleLogout}
                      className="flex items-center text-gray-600 hover:text-red-600 px-4 py-2 text-sm font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-red-50 hover:to-red-100 rounded-lg transform hover:scale-105"
                    >
                      <LogOut className="h-4 w-4 mr-1" />
                      Logout
                    </button>
                  </>
                ) : (
                  // Non-authenticated user menu
                  <>
                    <button 
                      onClick={handleSignInClick}
                      className="text-gray-700 hover:text-blue-600 px-4 py-2 text-sm font-medium transition-all duration-300 hover:bg-gradient-to-r hover:from-blue-50 hover:to-blue-100 rounded-lg transform hover:scale-105"
                    >
                      Sign In
                    </button>
                    <button 
                      onClick={handleSignUpClick}
                      className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 shadow-lg hover:shadow-2xl transform hover:scale-105 border border-white/20"
                    >
                      Get Started
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 pt-16">
          {/* Hero Section */}
          <section className="py-20 px-4 sm:px-6 lg:px-8 text-center">
            <div className="max-w-7xl mx-auto">
              <div className="animate-fade-in">
                <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-8 leading-tight">
                  {isAuthenticated ? (
                    <>
                      Welcome Back
                      <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                        {user?.name}!
                      </span>
                    </>
                  ) : (
                    <>
                      Discover Amazing
                      <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                        Events Near You
                      </span>
                    </>
                  )}
                </h1>
                <p className="text-xl md:text-2xl text-gray-600 mb-12 max-w-4xl mx-auto leading-relaxed">
                  {isAuthenticated ? (
                    `Ready to explore more amazing events? You're logged in as ${user?.role === 'admin' ? 'an administrator' : 'a member'}. 
                    Discover new experiences and book tickets instantly!`
                  ) : (
                    'Join thousands of event enthusiasts and create unforgettable memories. Book tickets instantly, discover new experiences, and connect with your community.'
                  )}
                </p>
                
                <div className="flex flex-col sm:flex-row gap-6 justify-center mb-16">
                  {isAuthenticated ? (
                    <>
                      <button 
                        onClick={() => navigate('/dashboard')}
                        className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-white px-10 py-4 rounded-2xl text-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-3xl"
                      >
                        Browse Events
                      </button>
                      <button 
                        onClick={() => navigate('/dashboard')}
                        className="border-2 border-transparent bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-0.5 rounded-2xl hover:scale-105 transition-all duration-300"
                      >
                        <span className="block bg-white/80 backdrop-blur-lg hover:bg-white/90 text-gray-700 hover:text-gray-900 px-10 py-4 rounded-2xl text-lg font-semibold transition-all duration-300">
                          View All Events
                        </span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={handleSignUpClick}
                        className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 hover:from-blue-600 hover:via-purple-600 hover:to-pink-600 text-white px-10 py-4 rounded-2xl text-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-2xl hover:shadow-3xl"
                      >
                        Explore Events
                      </button>
                      <button className="border-2 border-transparent bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-0.5 rounded-2xl hover:scale-105 transition-all duration-300">
                        <span className="block bg-white/80 backdrop-blur-lg hover:bg-white/90 text-gray-700 hover:text-gray-900 px-10 py-4 rounded-2xl text-lg font-semibold transition-all duration-300">
                          Learn More
                        </span>
                      </button>
                    </>
                  )}
                </div>

                {/* Stats Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
                  <div className="bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-white/30 transform hover:scale-105 transition-all duration-300">
                    <div className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
                      50K+
                    </div>
                    <div className="text-gray-600 font-medium">Happy Customers</div>
                  </div>
                  <div className="bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-white/30 transform hover:scale-105 transition-all duration-300">
                    <div className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                      1000+
                    </div>
                    <div className="text-gray-600 font-medium">Events Monthly</div>
                  </div>
                  <div className="bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-white/30 transform hover:scale-105 transition-all duration-300">
                    <div className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-orange-600 bg-clip-text text-transparent mb-2">
                      98%
                    </div>
                    <div className="text-gray-600 font-medium">Satisfaction Rate</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Features Section */}
          <section className="py-20 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                  Why Choose EventHub?
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Experience the future of event discovery and booking with our cutting-edge platform
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="group bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-white/30 hover:shadow-2xl hover:scale-105 transition-all duration-500">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Zap className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">Instant Booking</h3>
                  <p className="text-gray-600 text-center leading-relaxed">
                    Book tickets in seconds with our lightning-fast booking system. No queues, no hassle.
                  </p>
                </div>

                <div className="group bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-white/30 hover:shadow-2xl hover:scale-105 transition-all duration-500">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Shield className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">Secure Payments</h3>
                  <p className="text-gray-600 text-center leading-relaxed">
                    Your transactions are protected with military-grade encryption and fraud protection.
                  </p>
                </div>

                <div className="group bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-white/30 hover:shadow-2xl hover:scale-105 transition-all duration-500">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Star className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">Smart Recommendations</h3>
                  <p className="text-gray-600 text-center leading-relaxed">
                    AI-powered recommendations based on your preferences and past event history.
                  </p>
                </div>

                <div className="group bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-white/30 hover:shadow-2xl hover:scale-105 transition-all duration-500">
                  <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Users className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">Community</h3>
                  <p className="text-gray-600 text-center leading-relaxed">
                    Connect with like-minded people and build lasting relationships through shared experiences.
                  </p>
                </div>

                <div className="group bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-white/30 hover:shadow-2xl hover:scale-105 transition-all duration-500">
                  <div className="w-16 h-16 bg-gradient-to-br from-pink-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Settings className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">Event Management</h3>
                  <p className="text-gray-600 text-center leading-relaxed">
                    Organize your own events with our comprehensive suite of management tools.
                  </p>
                </div>

                <div className="group bg-white/80 backdrop-blur-lg p-8 rounded-2xl shadow-xl border border-white/30 hover:shadow-2xl hover:scale-105 transition-all duration-500">
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Award className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-4 text-center">Premium Experience</h3>
                  <p className="text-gray-600 text-center leading-relaxed">
                    Enjoy exclusive perks, early access to tickets, and VIP customer support.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Featured Events Section */}
          <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white/50 backdrop-blur-sm">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-16">
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                  Featured Events
                </h2>
                <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Don't miss out on these incredible upcoming events happening near you
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div className="group bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 border border-gray-100">
                  <div className="h-64 bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/20"></div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1 text-sm font-semibold text-blue-600 inline-block">
                        Technology
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Tech Innovation Summit 2025</h3>
                    <div className="flex items-center text-gray-600 mb-2">
                      <Clock className="h-4 w-4 mr-2" />
                      <span className="text-sm">March 15, 2025 • 9:00 AM</span>
                    </div>
                    <div className="flex items-center text-gray-600 mb-4">
                      <MapPin className="h-4 w-4 mr-2" />
                      <span className="text-sm">San Francisco, CA</span>
                    </div>
                    <button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 px-6 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
                      Get Tickets
                    </button>
                  </div>
                </div>

                <div className="group bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 border border-gray-100">
                  <div className="h-64 bg-gradient-to-br from-green-400 via-green-500 to-green-600 relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/20"></div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1 text-sm font-semibold text-green-600 inline-block">
                        Music
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Summer Music Festival</h3>
                    <div className="flex items-center text-gray-600 mb-2">
                      <Clock className="h-4 w-4 mr-2" />
                      <span className="text-sm">June 20, 2025 • 6:00 PM</span>
                    </div>
                    <div className="flex items-center text-gray-600 mb-4">
                      <MapPin className="h-4 w-4 mr-2" />
                      <span className="text-sm">Austin, TX</span>
                    </div>
                    <button className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white py-3 px-6 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
                      Get Tickets
                    </button>
                  </div>
                </div>

                <div className="group bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-all duration-500 transform hover:scale-105 border border-gray-100">
                  <div className="h-64 bg-gradient-to-br from-purple-400 via-purple-500 to-purple-600 relative overflow-hidden">
                    <div className="absolute inset-0 bg-black/20"></div>
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1 text-sm font-semibold text-purple-600 inline-block">
                        Art & Culture
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Creative Arts Workshop</h3>
                    <div className="flex items-center text-gray-600 mb-2">
                      <Clock className="h-4 w-4 mr-2" />
                      <span className="text-sm">May 10, 2025 • 2:00 PM</span>
                    </div>
                    <div className="flex items-center text-gray-600 mb-4">
                      <MapPin className="h-4 w-4 mr-2" />
                      <span className="text-sm">New York, NY</span>
                    </div>
                    <button className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white py-3 px-6 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl">
                      Get Tickets
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Glassmorphism Footer */}
        <footer className="bg-white/80 backdrop-blur-lg border-t border-white/30 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="flex items-center justify-center mb-6">
                <Calendar className="h-8 w-8 text-blue-600" />
                <span className="ml-2 text-2xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                  EventHub
                </span>
              </div>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                Your gateway to amazing experiences. Join millions of event enthusiasts and discover what makes life extraordinary.
              </p>
              <div className="flex justify-center space-x-6 text-gray-500">
                <a href="#" className="hover:text-blue-600 transition-colors duration-300">Privacy</a>
                <a href="#" className="hover:text-blue-600 transition-colors duration-300">Terms</a>
                <a href="#" className="hover:text-blue-600 transition-colors duration-300">Support</a>
              </div>
              <div className="mt-6 text-sm text-gray-500">
                © 2025 EventHub. All rights reserved.
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Landing;