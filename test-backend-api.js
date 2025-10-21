// Backend API Test Script
// Run this in a browser console or Node.js environment to test API endpoints

const API_BASE = 'http://localhost:8060';

// Test data
const testUser = {
  name: 'Admin User',
  email: 'admin@test.com',
  password: 'password123',
  role: 'admin'
};

const testEvent = {
  title: 'Test Event from API',
  description: 'This event was created via API test',
  category: 'music',
  date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
  location: 'Test Venue',
  seats: 50,
  price: 29.99
};

// Test functions
async function testRegisterAdmin() {
  try {
    const response = await fetch(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testUser)
    });
    
    const data = await response.json();
    console.log('✅ Register Admin:', data);
    return data;
  } catch (error) {
    console.error('❌ Register Admin Error:', error);
  }
}

async function testLogin() {
  try {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: testUser.email,
        password: testUser.password
      })
    });
    
    const data = await response.json();
    console.log('✅ Login:', data);
    return data;
  } catch (error) {
    console.error('❌ Login Error:', error);
  }
}

async function testGetEvents() {
  try {
    const response = await fetch(`${API_BASE}/api/events`);
    const data = await response.json();
    console.log('✅ Get Events:', data);
    return data;
  } catch (error) {
    console.error('❌ Get Events Error:', error);
  }
}

async function testCreateEvent(token) {
  try {
    const response = await fetch(`${API_BASE}/api/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(testEvent)
    });
    
    const data = await response.json();
    console.log('✅ Create Event:', data);
    return data;
  } catch (error) {
    console.error('❌ Create Event Error:', error);
  }
}

async function testUpdateEvent(eventId, token) {
  try {
    const updateData = {
      title: 'Updated Test Event',
      description: 'This event was updated via API test',
      category: 'sports',
      location: 'Updated Venue'
    };
    
    const response = await fetch(`${API_BASE}/api/events/${eventId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(updateData)
    });
    
    const data = await response.json();
    console.log('✅ Update Event:', data);
    return data;
  } catch (error) {
    console.error('❌ Update Event Error:', error);
  }
}

async function testDeleteEvent(eventId, token) {
  try {
    const response = await fetch(`${API_BASE}/api/events/${eventId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const data = await response.json();
    console.log('✅ Delete Event:', data);
    return data;
  } catch (error) {
    console.error('❌ Delete Event Error:', error);
  }
}

// Run all tests
async function runAllTests() {
  console.log('🧪 Starting Backend API Tests...\n');
  
  // Test basic connectivity
  console.log('1. Testing GET /api/events (public)');
  await testGetEvents();
  
  // Test authentication
  console.log('\n2. Testing user registration');
  const registerResult = await testRegisterAdmin();
  
  console.log('\n3. Testing user login');
  const loginResult = await testLogin();
  
  if (!loginResult?.token) {
    console.error('❌ Cannot proceed without valid token');
    return;
  }
  
  const token = loginResult.token;
  
  // Test event CRUD operations
  console.log('\n4. Testing event creation');
  const createdEvent = await testCreateEvent(token);
  
  if (createdEvent?.id) {
    console.log('\n5. Testing event update');
    await testUpdateEvent(createdEvent.id, token);
    
    console.log('\n6. Testing events list after update');
    await testGetEvents();
    
    console.log('\n7. Testing event deletion');
    await testDeleteEvent(createdEvent.id, token);
    
    console.log('\n8. Testing events list after deletion');
    await testGetEvents();
  }
  
  console.log('\n✅ All tests completed!');
}

// Export for use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    runAllTests,
    testGetEvents,
    testCreateEvent,
    testUpdateEvent,
    testDeleteEvent,
    testLogin,
    testRegisterAdmin
  };
}

// Auto-run if in browser
if (typeof window !== 'undefined') {
  console.log('To run tests, execute: runAllTests()');
}