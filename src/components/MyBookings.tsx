import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ArrowLeft, Calendar, Clock, MapPin, DollarSign, AlertCircle } from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

interface Booking {
  id: string;
  ticketId: string;
  category: string;
  ticket: any;
  passengerDetails: {
    name: string;
    email: string;
    phone: string;
  };
  paymentMethod: string;
  status: string;
  bookingDate: string;
  cancelledDate?: string;
  amount: number;
}

interface MyBookingsProps {
  onBack: () => void;
}

export function MyBookings({ onBack }: MyBookingsProps) {
  const { accessToken } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fc848e98/bookings`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();
      if (response.ok) {
        setBookings(data.bookings || []);
      } else {
        console.error('Failed to fetch bookings:', data.error);
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const openCancelDialog = (booking: Booking) => {
    setSelectedBooking(booking);
    setShowCancelDialog(true);
  };

  const handleCancelBooking = async () => {
    if (!selectedBooking) return;

    setCancellingId(selectedBooking.id);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-fc848e98/bookings/${selectedBooking.id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        // Update local state
        setBookings(prev =>
          prev.map(b =>
            b.id === selectedBooking.id
              ? { ...b, status: 'cancelled', cancelledDate: new Date().toISOString() }
              : b
          )
        );
      } else {
        alert(data.error || 'Failed to cancel booking');
      }
    } catch (error) {
      console.error('Cancellation error:', error);
      alert('Failed to cancel booking');
    } finally {
      setCancellingId(null);
      setShowCancelDialog(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Button variant="ghost" onClick={onBack} className="mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>

        <h1 className="mb-8">My Bookings</h1>

        {bookings.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="h-12 w-12 text-gray-400 mb-4" />
              <p className="text-gray-500">You don't have any bookings yet</p>
              <Button className="mt-4" onClick={onBack}>
                Browse Tickets
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <Card key={booking.id} className="overflow-hidden">
                <CardHeader className="bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle>{booking.ticket.name}</CardTitle>
                      <CardDescription className="mt-1">
                        Booked on {formatDate(booking.bookingDate)}
                      </CardDescription>
                    </div>
                    <Badge
                      variant={booking.status === 'confirmed' ? 'default' : 'secondary'}
                      className={
                        booking.status === 'confirmed'
                          ? 'bg-green-500'
                          : 'bg-gray-500'
                      }
                    >
                      {booking.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <h3 className="text-sm">Ticket Details</h3>
                      {booking.ticket.from && booking.ticket.to && (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-gray-500" />
                          <span>{booking.ticket.from} → {booking.ticket.to}</span>
                        </div>
                      )}
                      {booking.ticket.venue && (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="h-4 w-4 text-gray-500" />
                          <span>{booking.ticket.venue}, {booking.ticket.city}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span>{booking.ticket.date}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-gray-500" />
                        <span>{booking.ticket.time}</span>
                      </div>
                      {booking.ticket.duration && (
                        <div className="text-sm text-gray-600">
                          Duration: {booking.ticket.duration}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <h3 className="text-sm">Passenger Details</h3>
                      <div className="text-sm space-y-1">
                        <p><strong>Name:</strong> {booking.passengerDetails.name}</p>
                        <p><strong>Email:</strong> {booking.passengerDetails.email}</p>
                        <p><strong>Phone:</strong> {booking.passengerDetails.phone}</p>
                      </div>
                      <div className="pt-3 border-t">
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-5 w-5 text-green-600" />
                          <span className="text-xl">${booking.amount}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Paid via {booking.paymentMethod}
                        </p>
                      </div>
                    </div>
                  </div>

                  {booking.status === 'confirmed' && (
                    <div className="mt-6 pt-6 border-t">
                      <Button
                        variant="destructive"
                        onClick={() => openCancelDialog(booking)}
                        disabled={cancellingId === booking.id}
                      >
                        {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
                      </Button>
                    </div>
                  )}

                  {booking.status === 'cancelled' && booking.cancelledDate && (
                    <div className="mt-6 pt-6 border-t">
                      <p className="text-sm text-gray-500">
                        Cancelled on {formatDate(booking.cancelledDate)}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Cancel Confirmation Dialog */}
      <AlertDialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel Booking?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this booking? This action cannot be undone.
              A refund will be processed according to our cancellation policy.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep Booking</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleCancelBooking}
              className="bg-red-600 hover:bg-red-700"
            >
              Yes, Cancel Booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
