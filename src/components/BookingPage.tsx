import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ArrowLeft, Calendar, Clock, MapPin, DollarSign, Users } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';

interface Ticket {
  id: string;
  name: string;
  from?: string;
  to?: string;
  venue?: string;
  city?: string;
  date: string;
  time: string;
  price: number;
  available: number;
  duration?: string;
  airline?: string;
  artist?: string;
  shipName?: string;
}

interface BookingPageProps {
  category: string;
  onBack: () => void;
}

export function BookingPage({ category, onBack }: BookingPageProps) {
  const { accessToken } = useAuth();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  
  // Booking form state
  const [passengerName, setPassengerName] = useState('');
  const [passengerEmail, setPassengerEmail] = useState('');
  const [passengerPhone, setPassengerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('credit-card');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchTickets();
  }, [category]);

  const fetchTickets = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fc848e98/tickets/${category}`,
        {
          headers: {
            Authorization: `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();
      if (response.ok) {
        setTickets(data.tickets || []);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!selectedTicket || !passengerName || !passengerEmail || !passengerPhone) {
      alert('Please fill in all passenger details');
      return;
    }

    setProcessing(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fc848e98/bookings`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            ticketId: selectedTicket.id,
            category,
            passengerDetails: {
              name: passengerName,
              email: passengerEmail,
              phone: passengerPhone,
            },
            paymentMethod,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setBookingSuccess(true);
        // Update ticket availability in local state
        setTickets(prev =>
          prev.map(t =>
            t.id === selectedTicket.id
              ? { ...t, available: t.available - 1 }
              : t
          )
        );
      } else {
        alert(data.error || 'Booking failed');
      }
    } catch (error) {
      console.error('Booking error:', error);
      alert('Failed to complete booking');
    } finally {
      setProcessing(false);
    }
  };

  const openBookingDialog = (ticket: Ticket) => {
    setSelectedTicket(ticket);
    setShowBookingDialog(true);
    setBookingSuccess(false);
  };

  const closeDialog = () => {
    setShowBookingDialog(false);
    setSelectedTicket(null);
    setPassengerName('');
    setPassengerEmail('');
    setPassengerPhone('');
    setPaymentMethod('credit-card');
  };

  const getCategoryTitle = () => {
    const titles: Record<string, string> = {
      trains: 'Train Tickets',
      flights: 'Flight Tickets',
      concerts: 'Concert Tickets',
      ships: 'Cruise Tickets',
      helicopters: 'Helicopter Tours',
    };
    return titles[category] || 'Tickets';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading tickets...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button variant="ghost" onClick={onBack} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>

        <h1 className="mb-8">{getCategoryTitle()}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {tickets.map((ticket) => (
            <Card key={ticket.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle>{ticket.name}</CardTitle>
                <CardDescription>
                  {ticket.from && ticket.to && `${ticket.from} → ${ticket.to}`}
                  {ticket.venue && `${ticket.venue}, ${ticket.city}`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-gray-500" />
                    <span>{ticket.date}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span>{ticket.time}</span>
                    {ticket.duration && <span className="text-gray-500">• {ticket.duration}</span>}
                  </div>
                  {ticket.airline && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span>{ticket.airline}</span>
                    </div>
                  )}
                  {ticket.artist && (
                    <div className="flex items-center gap-2 text-sm">
                      <Users className="h-4 w-4 text-gray-500" />
                      <span>{ticket.artist}</span>
                    </div>
                  )}
                  {ticket.shipName && (
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span>{ticket.shipName}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-4 border-t">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-green-600" />
                      <span className="text-2xl">${ticket.price}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {ticket.available} seats available
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={() => openBookingDialog(ticket)}
                    disabled={ticket.available === 0}
                  >
                    {ticket.available === 0 ? 'Sold Out' : 'Book Now'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {tickets.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No tickets available at the moment</p>
          </div>
        )}
      </div>

      {/* Booking Dialog */}
      <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
        <DialogContent className="max-w-md">
          {!bookingSuccess ? (
            <>
              <DialogHeader>
                <DialogTitle>Complete Your Booking</DialogTitle>
                <DialogDescription>
                  {selectedTicket?.name}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="passengerName">Passenger Name</Label>
                  <Input
                    id="passengerName"
                    value={passengerName}
                    onChange={(e) => setPassengerName(e.target.value)}
                    placeholder="Full name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="passengerEmail">Email</Label>
                  <Input
                    id="passengerEmail"
                    type="email"
                    value={passengerEmail}
                    onChange={(e) => setPassengerEmail(e.target.value)}
                    placeholder="email@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="passengerPhone">Phone Number</Label>
                  <Input
                    id="passengerPhone"
                    type="tel"
                    value={passengerPhone}
                    onChange={(e) => setPassengerPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Payment Method</Label>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="credit-card" id="credit-card" />
                      <Label htmlFor="credit-card">Credit Card</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="debit-card" id="debit-card" />
                      <Label htmlFor="debit-card">Debit Card</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="paypal" id="paypal" />
                      <Label htmlFor="paypal">PayPal</Label>
                    </div>
                  </RadioGroup>
                </div>
                <div className="pt-4 border-t">
                  <div className="flex justify-between mb-4">
                    <span>Total Amount:</span>
                    <span className="text-2xl">${selectedTicket?.price}</span>
                  </div>
                  <Button
                    className="w-full"
                    onClick={handleBooking}
                    disabled={processing}
                  >
                    {processing ? 'Processing...' : 'Confirm & Pay'}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>Booking Confirmed! 🎉</DialogTitle>
                <DialogDescription>
                  Your ticket has been booked successfully
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-800">
                    Confirmation email has been sent to {passengerEmail}
                  </p>
                </div>
                <div className="space-y-2 text-sm">
                  <p><strong>Booking Details:</strong></p>
                  <p>Passenger: {passengerName}</p>
                  <p>Ticket: {selectedTicket?.name}</p>
                  <p>Date: {selectedTicket?.date} at {selectedTicket?.time}</p>
                  <p>Amount Paid: ${selectedTicket?.price}</p>
                </div>
                <Button className="w-full" onClick={closeDialog}>
                  Close
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
