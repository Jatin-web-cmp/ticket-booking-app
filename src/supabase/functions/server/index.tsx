import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "jsr:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Initialize Supabase client for auth
const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Health check endpoint
app.get("/make-server-fc848e98/health", (c) => {
  return c.json({ status: "ok" });
});

// Sign up endpoint
app.post("/make-server-fc848e98/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name } = body;

    if (!email || !password || !name) {
      return c.json({ error: 'Email, password, and name are required' }, 400);
    }

    // Create user with admin privileges
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ message: 'User created successfully', user: data.user });
  } catch (error) {
    console.log('Signup server error:', error);
    return c.json({ error: 'Internal server error during signup' }, 500);
  }
});

// Get available tickets for a category
app.get("/make-server-fc848e98/tickets/:category", async (c) => {
  try {
    const category = c.req.param('category');
    const tickets = await kv.getByPrefix(`tickets:${category}:`);
    
    if (!tickets || tickets.length === 0) {
      // Initialize sample tickets for the category
      const sampleTickets = generateSampleTickets(category);
      for (const ticket of sampleTickets) {
        await kv.set(`tickets:${category}:${ticket.id}`, ticket);
      }
      return c.json({ tickets: sampleTickets });
    }
    
    return c.json({ tickets });
  } catch (error) {
    console.log('Error fetching tickets:', error);
    return c.json({ error: 'Failed to fetch tickets' }, 500);
  }
});

// Create a booking (requires auth)
app.post("/make-server-fc848e98/bookings", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const body = await c.req.json();
    const { ticketId, category, passengerDetails, paymentMethod } = body;

    if (!ticketId || !category || !passengerDetails || !paymentMethod) {
      return c.json({ error: 'Missing required fields' }, 400);
    }

    // Get ticket details
    const ticket = await kv.get(`tickets:${category}:${ticketId}`);
    if (!ticket) {
      return c.json({ error: 'Ticket not found' }, 404);
    }

    // Check availability
    if (ticket.available <= 0) {
      return c.json({ error: 'Ticket not available' }, 400);
    }

    // Create booking
    const bookingId = crypto.randomUUID();
    const booking = {
      id: bookingId,
      userId: user.id,
      ticketId,
      category,
      ticket,
      passengerDetails,
      paymentMethod,
      status: 'confirmed',
      bookingDate: new Date().toISOString(),
      amount: ticket.price,
    };

    await kv.set(`bookings:${user.id}:${bookingId}`, booking);

    // Update ticket availability
    ticket.available -= 1;
    await kv.set(`tickets:${category}:${ticketId}`, ticket);

    return c.json({ message: 'Booking confirmed', booking });
  } catch (error) {
    console.log('Booking error:', error);
    return c.json({ error: 'Failed to create booking' }, 500);
  }
});

// Get user bookings (requires auth)
app.get("/make-server-fc848e98/bookings", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const bookings = await kv.getByPrefix(`bookings:${user.id}:`);
    return c.json({ bookings: bookings || [] });
  } catch (error) {
    console.log('Error fetching bookings:', error);
    return c.json({ error: 'Failed to fetch bookings' }, 500);
  }
});

// Cancel booking (requires auth)
app.delete("/make-server-fc848e98/bookings/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const bookingId = c.req.param('id');
    const booking = await kv.get(`bookings:${user.id}:${bookingId}`);

    if (!booking) {
      return c.json({ error: 'Booking not found' }, 404);
    }

    if (booking.status === 'cancelled') {
      return c.json({ error: 'Booking already cancelled' }, 400);
    }

    // Update booking status
    booking.status = 'cancelled';
    booking.cancelledDate = new Date().toISOString();
    await kv.set(`bookings:${user.id}:${bookingId}`, booking);

    // Restore ticket availability
    const ticket = await kv.get(`tickets:${booking.category}:${booking.ticketId}`);
    if (ticket) {
      ticket.available += 1;
      await kv.set(`tickets:${booking.category}:${booking.ticketId}`, ticket);
    }

    return c.json({ message: 'Booking cancelled successfully', booking });
  } catch (error) {
    console.log('Cancellation error:', error);
    return c.json({ error: 'Failed to cancel booking' }, 500);
  }
});

// Helper function to generate sample tickets
function generateSampleTickets(category: string) {
  const baseTickets: Record<string, any[]> = {
    trains: [
      { id: 'train1', name: 'Express Train to New York', from: 'Boston', to: 'New York', date: '2025-11-15', time: '08:00 AM', price: 75, available: 50, duration: '4h 30m' },
      { id: 'train2', name: 'Coastal Route', from: 'Los Angeles', to: 'San Francisco', date: '2025-11-16', time: '09:30 AM', price: 89, available: 40, duration: '8h 15m' },
      { id: 'train3', name: 'Night Express', from: 'Chicago', to: 'Denver', date: '2025-11-17', time: '10:00 PM', price: 120, available: 30, duration: '15h' },
    ],
    flights: [
      { id: 'flight1', name: 'Flight to Paris', from: 'New York JFK', to: 'Paris CDG', date: '2025-11-20', time: '06:00 PM', price: 650, available: 120, duration: '7h 30m', airline: 'Air France' },
      { id: 'flight2', name: 'Flight to Tokyo', from: 'Los Angeles LAX', to: 'Tokyo NRT', date: '2025-11-18', time: '11:00 AM', price: 890, available: 95, duration: '11h 45m', airline: 'Japan Airlines' },
      { id: 'flight3', name: 'Flight to London', from: 'Boston BOS', to: 'London LHR', date: '2025-11-22', time: '08:30 PM', price: 720, available: 80, duration: '6h 50m', airline: 'British Airways' },
    ],
    concerts: [
      { id: 'concert1', name: 'Rock Night Festival', venue: 'Madison Square Garden', city: 'New York', date: '2025-12-01', time: '07:00 PM', price: 150, available: 500, artist: 'The Electric Band' },
      { id: 'concert2', name: 'Jazz Evening', venue: 'Hollywood Bowl', city: 'Los Angeles', date: '2025-11-25', time: '08:00 PM', price: 95, available: 300, artist: 'Smooth Jazz Ensemble' },
      { id: 'concert3', name: 'Pop Extravaganza', venue: 'Red Rocks', city: 'Denver', date: '2025-12-10', time: '06:30 PM', price: 180, available: 400, artist: 'Star Performer' },
    ],
    ships: [
      { id: 'ship1', name: 'Caribbean Cruise', from: 'Miami', to: 'Bahamas', date: '2025-12-15', time: '02:00 PM', price: 1200, available: 200, duration: '7 days', shipName: 'Ocean Princess' },
      { id: 'ship2', name: 'Mediterranean Journey', from: 'Barcelona', to: 'Rome', date: '2025-11-28', time: '04:00 PM', price: 1500, available: 150, duration: '10 days', shipName: 'Sea Explorer' },
      { id: 'ship3', name: 'Alaska Adventure', from: 'Seattle', to: 'Alaska', date: '2026-06-01', time: '10:00 AM', price: 1800, available: 180, duration: '14 days', shipName: 'Northern Star' },
    ],
    helicopters: [
      { id: 'heli1', name: 'City Tour', from: 'Manhattan Heliport', to: 'Manhattan Heliport', date: '2025-11-15', time: '10:00 AM', price: 300, available: 4, duration: '30 min' },
      { id: 'heli2', name: 'Grand Canyon Experience', from: 'Las Vegas', to: 'Grand Canyon', date: '2025-11-20', time: '09:00 AM', price: 450, available: 6, duration: '2h' },
      { id: 'heli3', name: 'Coastal Scenic Flight', from: 'Santa Monica', to: 'Malibu', date: '2025-11-18', time: '03:00 PM', price: 350, available: 4, duration: '45 min' },
    ],
  };

  return baseTickets[category] || [];
}

Deno.serve(app.fetch);