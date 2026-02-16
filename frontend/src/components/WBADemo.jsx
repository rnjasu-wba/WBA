import React, { useState } from 'react';
import { Users, Home, Calendar, Music, Gift, CheckCircle, Star, Trophy, Heart } from 'lucide-react';

export default function WBAMembershipDemo() {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [showBenefits, setShowBenefits] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block bg-gradient-to-r from-amber-500 to-orange-500 text-white px-8 py-4 rounded-full mb-4">
            <span className="text-4xl mr-3">🏛️</span>
            <span className="text-2xl font-bold">Webcity Bengali Association</span>
          </div>
          <p className="text-gray-700 text-lg mt-4">Celebrating Bengali Culture & Community</p>
        </div>

        {/* Plan Comparison */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Basic Plan */}
          <div 
            onClick={() => setSelectedPlan('basic')}
            className={`bg-white rounded-2xl shadow-xl p-8 cursor-pointer transition-all hover:scale-105 ${
              selectedPlan === 'basic' ? 'ring-4 ring-indigo-500' : ''
            }`}
          >
            <div className="text-center mb-6">
              <div className="inline-block bg-indigo-100 p-4 rounded-full mb-4">
                <Home className="w-12 h-12 text-indigo-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Basic Plan</h3>
              <div className="text-4xl font-bold text-indigo-600 mb-2">₹2,001</div>
              <p className="text-gray-600">Event Access Only</p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-gray-700">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span>Max 4 coupons (5+ years)</span>
              </div>
              <div className="flex items-center gap-3 text-gray-700">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span>FREE coupons for 0-5 years</span>
              </div>
              <div className="flex items-center gap-3 text-gray-700">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span>Event entry passes</span>
              </div>
              <div className="flex items-center gap-3 text-gray-700">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span>WhatsApp delivery</span>
              </div>
            </div>
          </div>

          {/* WBA Membership */}
          <div 
            onClick={() => {
              setSelectedPlan('wba');
              setShowBenefits(true);
            }}
            className={`bg-gradient-to-br from-amber-500 to-orange-500 text-white rounded-2xl shadow-2xl p-8 cursor-pointer transition-all hover:scale-105 relative ${
              selectedPlan === 'wba' ? 'ring-4 ring-amber-300 scale-105' : ''
            }`}
          >
            <div className="absolute top-4 right-4 bg-white text-orange-600 px-4 py-2 rounded-full font-bold text-sm animate-pulse">
              RECOMMENDED
            </div>
            
            <div className="text-center mb-6">
              <div className="inline-block bg-white bg-opacity-30 p-4 rounded-full mb-4">
                <span className="text-5xl">🏛️</span>
              </div>
              <h3 className="text-2xl font-bold mb-2">WBA Membership</h3>
              <div className="text-4xl font-bold mb-2">₹6,501</div>
              <p className="text-amber-100">Annual Full Membership</p>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Star className="w-5 h-5 flex-shrink-0" />
                <span className="font-semibold">Annual Membership Benefits</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <span>Coupons for ALL family members</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <span>Saraswati Puja - Full Access</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <span>Bijoya Sammilani - Complete Entry</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <span>All Cultural Events Year-Round</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <span>Member Privileges & Discounts</span>
              </div>
            </div>
          </div>
        </div>

        {/* Cultural Events Details */}
        {showBenefits && selectedPlan === 'wba' && (
          <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8 animate-fadeIn">
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
              <span className="text-4xl mr-3">🎭</span>
              Annual Cultural Events & Benefits
            </h2>
            
            <div className="grid md:grid-cols-3 gap-6">
              {/* Saraswati Puja */}
              <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border-2 border-yellow-200">
                <div className="text-center mb-4">
                  <div className="text-5xl mb-3">📚</div>
                  <h3 className="text-xl font-bold text-orange-800">Saraswati Puja</h3>
                  <p className="text-sm text-gray-600 mt-2">January/February</p>
                </div>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Complete puja access</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Prasad distribution</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Cultural programs</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Kids' activities</span>
                  </li>
                </ul>
              </div>

              {/* Bijoya Sammilani */}
              <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border-2 border-red-200">
                <div className="text-center mb-4">
                  <div className="text-5xl mb-3">🎊</div>
                  <h3 className="text-xl font-bold text-red-800">Bijoya Sammilani</h3>
                  <p className="text-sm text-gray-600 mt-2">October/November</p>
                </div>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Post-Durga Puja celebration</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Cultural performances</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Traditional games</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Community feast</span>
                  </li>
                </ul>
              </div>

              {/* Year-Round Events */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border-2 border-blue-200">
                <div className="text-center mb-4">
                  <div className="text-5xl mb-3">🎪</div>
                  <h3 className="text-xl font-bold text-blue-800">Year-Round Events</h3>
                  <p className="text-sm text-gray-600 mt-2">Throughout the Year</p>
                </div>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li className="flex items-start gap-2">
                    <Music className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <span>Rabindra Jayanti</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <span>Poila Baisakh (Bengali New Year)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Gift className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <span>Kali Puja celebrations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Heart className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <span>Community gatherings</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Additional Benefits */}
            <div className="mt-8 bg-gradient-to-r from-amber-100 to-orange-100 rounded-xl p-6 border-2 border-amber-300">
              <h3 className="text-xl font-bold text-amber-900 mb-4 flex items-center gap-2">
                <Trophy className="w-6 h-6" />
                Exclusive Member Privileges
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <div className="bg-amber-500 text-white p-2 rounded-lg">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">Priority Access</div>
                    <div className="text-sm text-gray-600">Front-row seating at cultural programs</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-amber-500 text-white p-2 rounded-lg">
                    <Gift className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">Special Discounts</div>
                    <div className="text-sm text-gray-600">10-20% off on association merchandise</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-amber-500 text-white p-2 rounded-lg">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">Event Participation</div>
                    <div className="text-sm text-gray-600">Participate in organizing committees</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="bg-amber-500 text-white p-2 rounded-lg">
                    <Star className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-800">Member Recognition</div>
                    <div className="text-sm text-gray-600">Special acknowledgment at events</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Coupon Display Example */}
        {selectedPlan === 'wba' && (
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fadeIn">
            <h3 className="text-2xl font-bold text-center mb-6 text-gray-800">Sample Member Coupon</h3>
            <div className="max-w-md mx-auto border-2 border-amber-200 rounded-xl p-6 bg-gradient-to-br from-amber-50 to-orange-50 relative">
              <div className="absolute top-3 right-3 bg-amber-500 text-white text-xs px-3 py-1 rounded-full font-bold flex items-center gap-1">
                🏛️ MEMBER
              </div>
              
              <div className="mb-4">
                <div className="text-xs text-gray-500">Coupon #1</div>
                <div className="font-bold text-2xl text-indigo-900">A-101</div>
                <div className="text-sm text-amber-600 font-medium mt-1">10+ years</div>
                <div className="text-xs text-gray-500 mt-1">WBA Member</div>
              </div>
              
              <div className="bg-white p-3 rounded-lg mb-4">
                <svg width="200" height="200" viewBox="0 0 200 200" className="mx-auto">
                  <rect width="200" height="200" fill="white"/>
                  <rect x="20" y="20" width="60" height="60" fill="black"/>
                  <rect x="30" y="30" width="40" height="40" fill="white"/>
                  <rect x="120" y="20" width="60" height="60" fill="black"/>
                  <rect x="20" y="120" width="60" height="60" fill="black"/>
                  {[...Array(50)].map((_, i) => (
                    <rect key={i} x={90 + (i % 5) * 10} y={90 + Math.floor(i / 5) * 10} width="8" height="8" fill={i % 2 === 0 ? "black" : "white"}/>
                  ))}
                </svg>
              </div>
              
              <div className="text-center">
                <div className="text-xs font-mono text-gray-600 mb-3">A101-WBA-MEMBER-001</div>
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-4 py-2 rounded-lg text-sm font-semibold">
                  Valid for All WBA Events 2026
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Call to Action */}
        <div className="text-center mt-12">
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-2xl p-8 shadow-2xl">
            <h2 className="text-3xl font-bold mb-4">Join Webcity Bengali Association Today!</h2>
            <p className="text-xl text-amber-100 mb-6">
              Preserve our heritage, celebrate our culture, strengthen our community
            </p>
            <div className="flex items-center justify-center gap-8 text-lg">
              <div>
                <div className="text-3xl font-bold">500+</div>
                <div className="text-amber-100 text-sm">Active Members</div>
              </div>
              <div>
                <div className="text-3xl font-bold">15+</div>
                <div className="text-amber-100 text-sm">Annual Events</div>
              </div>
              <div>
                <div className="text-3xl font-bold">20+</div>
                <div className="text-amber-100 text-sm">Years Legacy</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out;
        }
      `}</style>
    </div>
  );
}
