# Admin Functionality Test Guide

## Prerequisites
1. Backend server running on `http://localhost:8060`
2. Database connected and configured
3. Frontend server running
4. Admin user account created

## Test Scenarios

### 1. Authentication Test
- [ ] Register as admin user with role "admin"
- [ ] Login with admin credentials
- [ ] Verify admin badge appears in dashboard
- [ ] Verify admin controls are visible

### 2. Create Event Test
- [ ] Click "Create Event" button
- [ ] Fill in all required fields:
  - Title: "Test Event"
  - Description: "This is a test event"
  - Category: "music"
  - Date: Future date
  - Location: "Test Location"
  - Seats: "100"
  - Price: "25.00"
- [ ] Submit form
- [ ] Verify success message appears
- [ ] Verify event appears in list
- [ ] Verify event persists after page refresh

### 3. Update Event Test
- [ ] Click "Edit" button on an existing event
- [ ] Modify event details
- [ ] Submit update form
- [ ] Verify success message appears
- [ ] Verify changes are reflected
- [ ] Verify changes persist after page refresh

### 4. Delete Event Test
- [ ] Click "Delete" button on an event
- [ ] Confirm deletion in popup
- [ ] Verify success message appears
- [ ] Verify event is removed from list
- [ ] Verify event is deleted from database (refresh page)

### 5. Database Integration Test
- [ ] Create multiple events through UI
- [ ] Refresh page completely
- [ ] Verify all events are loaded from database
- [ ] Verify search and filter work correctly
- [ ] Verify event IDs are displayed for admin users

## Expected API Endpoints

### GET /api/events
- Should return all events from database
- Response should include event details and seats

### POST /api/events (Admin only)
- Should create new event in database
- Requires authentication token
- Should return created event with ID

### PUT /api/events/:id (Admin only) 
- Should update existing event
- Requires authentication token
- Should return updated event

### DELETE /api/events/:id (Admin only)
- Should delete event and related data
- Requires authentication token
- Should return success message

## Troubleshooting

### Events not persisting after refresh
- Check if backend server is running
- Verify database connection
- Check browser console for API errors
- Verify authentication tokens are being sent

### Admin controls not showing
- Verify user role is set to "admin"
- Check if authentication cookies are set
- Refresh page after login

### CRUD operations failing
- Check network tab for API call status
- Verify authentication headers
- Check backend logs for errors
- Ensure proper CORS configuration