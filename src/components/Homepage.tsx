import { useState } from 'react';
import { useAuth } from './AuthContext';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Train, Plane, Music, Ship, Plane as Helicopter, User, LogOut, Ticket } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface HomepageProps {
  onSelectCategory: (category: string) => void;
  onViewBookings: () => void;
}

const categories = [
  {
    id: 'trains',
    name: 'Trains',
    icon: Train,
    description: 'Book train tickets for comfortable travel',
    image: 'https://images.unsplash.com/photo-1527839321757-ad3a2f2be351?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0cmFpbiUyMHN0YXRpb258ZW58MXx8fHwxNzYyNjcwMzU5fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  },
  {
    id: 'flights',
    name: 'Flights',
    icon: Plane,
    description: 'Find the best flight deals worldwide',
    image: 'https://images.unsplash.com/photo-1661382457762-8358aed91dd4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxhaXJwbGFuZSUyMGZsaWdodHxlbnwxfHx8fDE3NjI2NzAzNTl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  },
  {
    id: 'concerts',
    name: 'Concerts',
    icon: Music,
    description: 'Get tickets to your favorite events',
    image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25jZXJ0JTIwY3Jvd2R8ZW58MXx8fHwxNzYyNTc0MTAwfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  },
  {
    id: 'ships',
    name: 'Cruise Ships',
    icon: Ship,
    description: 'Book your dream cruise vacation',
    image: 'https://images.unsplash.com/photo-1554254648-2d58a1bc3fd5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcnVpc2UlMjBzaGlwfGVufDF8fHx8MTc2MjY3MDM2MHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  },
  {
    id: 'helicopters',
    name: 'Helicopters',
    icon: Helicopter,
    description: 'Experience scenic helicopter tours',
    image: 'https://images.unsplash.com/photo-1524508268646-56d1359f5167?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoZWxpY29wdGVyJTIwdG91cnxlbnwxfHx8fDE3NjI2NzAzNjB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral',
  },
];

export function Homepage({ onSelectCategory, onViewBookings }: HomepageProps) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Plane className="h-6 w-6 text-white" />
              </div>
              <span className="text-xl">TravelBook</span>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-gray-600" />
                <span className="text-sm">{user?.name}</span>
              </div>
              <Button variant="outline" size="sm" onClick={onViewBookings}>
                <Ticket className="h-4 w-4 mr-2" />
                My Bookings
              </Button>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="mb-4">Book Your Next Adventure</h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto">
            Find and book tickets for trains, flights, concerts, cruises, and helicopter tours all in one place
          </p>
        </div>
      </div>

      {/* Categories */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="mb-8">Browse Categories</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => (
            <Card
              key={category.id}
              className="hover:shadow-lg transition-shadow cursor-pointer overflow-hidden"
              onClick={() => onSelectCategory(category.id)}
            >
              <div className="h-48 overflow-hidden">
                <ImageWithFallback
                  src={category.image}
                  alt={category.name}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
              </div>
              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <category.icon className="h-6 w-6 text-blue-600" />
                  </div>
                  <CardTitle>{category.name}</CardTitle>
                </div>
                <CardDescription>{category.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full">Browse {category.name}</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Features */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-center mb-12">Why Choose TravelBook?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Ticket className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="mb-2">Easy Booking</h3>
              <p className="text-gray-600">Book tickets in just a few clicks with our simple interface</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Ship className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="mb-2">Multiple Options</h3>
              <p className="text-gray-600">Choose from trains, flights, concerts, cruises, and more</p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <LogOut className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="mb-2">Easy Cancellation</h3>
              <p className="text-gray-600">Cancel your bookings hassle-free whenever needed</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
