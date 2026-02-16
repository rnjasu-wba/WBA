import React, { useState } from 'react';
import { Camera, Users, Home, CreditCard, Download, CheckCircle, Send } from 'lucide-react';

export default function SubscriptionApp() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    flatNumber: '',
    mobile: '',
    whatsapp: '',
    members0_5: 0,
    members6_9: 0,
    members10Plus: 0,
    subscription: '',
    additionalGuests0_5: 0,
    additionalGuests6_9: 0,
    additionalGuests10Plus: 0,
    familyFood0_5: [],
    familyFood6_9: [],
    familyFood10Plus: [],
    guestFood0_5: [],
    guestFood6_9: [],
    guestFood10Plus: []
  });
  const [coupons, setCoupons] = useState([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [sameAsWhatsApp, setSameAsWhatsApp] = useState(false);
  const [showGuestForm, setShowGuestForm] = useState(false);
  const [showFamilyFoodForm, setShowFamilyFoodForm] = useState(false);
  const [hasAdditionalGuests, setHasAdditionalGuests] = useState(false);
  const [isExistingWBAMember, setIsExistingWBAMember] = useState(false);
  const [checkingMembership, setCheckingMembership] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // If mobile number changes and checkbox is checked, update WhatsApp too
    if (field === 'mobile' && sameAsWhatsApp) {
      setFormData(prev => ({ ...prev, whatsapp: value }));
    }
    
    // When family member count changes, update food arrays
    if (field === 'members0_5') {
      updateFoodArray('familyFood0_5', parseInt(value) || 0);
    } else if (field === 'members6_9') {
      updateFoodArray('familyFood6_9', parseInt(value) || 0);
    } else if (field === 'members10Plus') {
      updateFoodArray('familyFood10Plus', parseInt(value) || 0);
    }
    
    // When additional guest count changes, update guest food arrays
    if (field === 'additionalGuests0_5') {
      updateFoodArray('guestFood0_5', parseInt(value) || 0);
    } else if (field === 'additionalGuests6_9') {
      updateFoodArray('guestFood6_9', parseInt(value) || 0);
    } else if (field === 'additionalGuests10Plus') {
      updateFoodArray('guestFood10Plus', parseInt(value) || 0);
    }
  };

  const updateFoodArray = (foodField, count) => {
    setFormData(prev => {
      const currentFood = prev[foodField] || [];
      if (count > currentFood.length) {
        // Add new food preferences (default to veg)
        const newFood = [...currentFood];
        for (let i = currentFood.length; i < count; i++) {
          newFood.push('veg');
        }
        return { ...prev, [foodField]: newFood };
      } else if (count < currentFood.length) {
        // Remove food preferences
        return { ...prev, [foodField]: currentFood.slice(0, count) };
      }
      return prev;
    });
  };

  const updateFoodPreference = (category, index, value, isGuest = false) => {
    const foodField = isGuest ? `guestFood${category}` : `familyFood${category}`;
    setFormData(prev => {
      const updatedFood = [...prev[foodField]];
      updatedFood[index] = value;
      return { ...prev, [foodField]: updatedFood };
    });
  };

  const handleSameAsWhatsAppToggle = (checked) => {
    setSameAsWhatsApp(checked);
    if (checked) {
      setFormData(prev => ({ ...prev, whatsapp: prev.mobile }));
    }
  };

  // Check for existing WBA membership
  const checkWBAMembership = async (flatNumber) => {
    if (!flatNumber || flatNumber.length < 2) return;
    
    setCheckingMembership(true);
    try {
      const currentYear = new Date().getFullYear();
      const response = await fetch(`http://localhost:4000/api/wba/members/flat/${flatNumber}?year=${currentYear}`);
      const data = await response.json();
      
      if (data.success && data.members && data.members.length > 0) {
        const activeMember = data.members.find(m => m.is_active);
        if (activeMember) {
          setIsExistingWBAMember(true);
          // Auto-select WBA membership plan
          setFormData(prev => ({ ...prev, subscription: '6501' }));
          // Show notification
          alert(`Welcome back ${activeMember.member_name}! You are an existing WBA member. Annual Membership plan has been pre-selected.`);
        }
      } else {
        setIsExistingWBAMember(false);
      }
    } catch (error) {
      console.error('Error checking WBA membership:', error);
      setIsExistingWBAMember(false);
    } finally {
      setCheckingMembership(false);
    }
  };

  // Handle subscription selection with confirmation for existing WBA members
  const handleSubscriptionSelect = (amount) => {
    // If existing WBA member trying to select basic plan, ask for confirmation
    if (isExistingWBAMember && amount === '2001') {
      const confirmed = window.confirm(
        '⚠️ You are currently a WBA Annual Member!\n\n' +
        'Switching to Basic Plan (₹2,001) means you will:\n' +
        '❌ Lose access to Saraswati Puja\n' +
        '❌ Lose access to Bijoya Sammilani\n' +
        '❌ Lose access to all cultural events\n' +
        '❌ Lose WBA member privileges\n' +
        '❌ Get only 4 coupons instead of unlimited\n\n' +
        'Are you sure you want to downgrade from your Annual Membership?'
      );
      
      if (!confirmed) {
        // User cancelled, keep WBA membership selected
        return;
      }
    }
    
    setFormData(prev => ({ ...prev, subscription: amount }));
    setStep(2);
  };

  const totalMembers = parseInt(formData.members0_5 || 0) + 
                       parseInt(formData.members6_9 || 0) + 
                       parseInt(formData.members10Plus || 0);

  const totalAdditionalGuests = parseInt(formData.additionalGuests0_5 || 0) + 
                                 parseInt(formData.additionalGuests6_9 || 0) + 
                                 parseInt(formData.additionalGuests10Plus || 0);

  const members5Plus = parseInt(formData.members6_9 || 0) + parseInt(formData.members10Plus || 0);
  
  // For display purposes - show total coupons including 0-5 years and additional guests
  const maxCoupons = formData.subscription === '2001' 
    ? parseInt(formData.members0_5 || 0) + Math.min(4, members5Plus) + totalAdditionalGuests
    : totalMembers + totalAdditionalGuests;

  // Calculate additional costs based ONLY on additional guests (not family members)
  const calculateTotalAmount = () => {
    if (!formData.subscription) return 0;
    
    const baseAmount = parseInt(formData.subscription);
    
    // Additional costs ONLY for additional guests: ₹200 for 6-9 years, ₹350 for 10+ years
    const cost6_9 = parseInt(formData.additionalGuests6_9 || 0) * 200;
    const cost10Plus = parseInt(formData.additionalGuests10Plus || 0) * 350;
    
    return baseAmount + cost6_9 + cost10Plus;
  };

  const getAdditionalCostBreakdown = () => {
    const cost6_9 = parseInt(formData.additionalGuests6_9 || 0) * 200;
    const cost10Plus = parseInt(formData.additionalGuests10Plus || 0) * 350;
    
    return {
      guests6_9: parseInt(formData.additionalGuests6_9 || 0),
      cost6_9,
      guests10Plus: parseInt(formData.additionalGuests10Plus || 0),
      cost10Plus,
      totalAdditional: cost6_9 + cost10Plus
    };
  };

  const generateCouponCode = () => {
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${formData.flatNumber}-${random}-${timestamp.toString(36).toUpperCase()}`;
  };

  const sendCouponViaWhatsApp = (coupon) => {
    const membershipText = formData.subscription === '6501' 
      ? `🏛️ Webcity Bengali Association Member

Annual Membership Benefits:
✓ Saraswati Puja Access
✓ Bijoya Sammilani Entry
✓ All Cultural Events
✓ Member Privileges

` 
      : '';

    const guestLabel = coupon.guestType === 'guest' ? 'Guest' : 'Member';

    const message = `🎫 Your Subscription Coupon

Hello ${formData.name}!

${membershipText}Flat Number: ${coupon.flatNumber}
${guestLabel} #${coupon.id}
Age Category: ${coupon.ageCategory}
Food: ${coupon.foodPreference === 'veg' ? '🥗 Vegetarian' : '🍗 Non-Vegetarian'}

Coupon Code: ${coupon.code}
Plan: ₹${coupon.subscription}
${coupon.isComplimentary ? 'Type: Complimentary (FREE)' : ''}

${coupon.note}

Please save this coupon for your records.

Thank you for subscribing!`;

    const whatsappNumber = formData.whatsapp.replace(/\D/g, '');
    const url = `https://wa.me/91${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const sendAllCouponsViaWhatsApp = () => {
    const complimentaryCoupons = coupons.filter(c => c.isComplimentary);
    const regularCoupons = coupons.filter(c => !c.isComplimentary);
    
    let couponsList = '';
    
    if (regularCoupons.length > 0) {
      couponsList += 'Regular Coupons:\n';
      couponsList += regularCoupons.map(c => {
        const label = c.guestType === 'guest' ? 'Guest' : 'Member';
        return `#${c.id} ${label} (${c.ageCategory}) ${c.foodPreference === 'veg' ? '🥗' : '🍗'}\nCode: ${c.code}`;
      }).join('\n\n');
    }
    
    if (complimentaryCoupons.length > 0) {
      if (regularCoupons.length > 0) couponsList += '\n\n';
      couponsList += 'Complimentary Coupons:\n';
      couponsList += complimentaryCoupons.map(c => {
        const label = c.guestType === 'guest' ? 'Guest' : 'Member';
        return `#${c.id} ${label} (${c.ageCategory}) ${c.foodPreference === 'veg' ? '🥗' : '🍗'}\nCode: ${c.code}`;
      }).join('\n\n');
    }

    const vegCount = coupons.filter(c => c.foodPreference === 'veg').length;
    const nonVegCount = coupons.filter(c => c.foodPreference === 'non-veg').length;
    const totalAmount = calculateTotalAmount();
    const breakdown = getAdditionalCostBreakdown();

    const membershipText = formData.subscription === '6501' 
      ? `
🏛️ WEBCITY BENGALI ASSOCIATION
Annual Membership Activated!

Your Membership Benefits:
✓ Saraswati Puja - Full Access
✓ Bijoya Sammilani - Entry for All
✓ Cultural Events - Year Round
✓ Member Privileges & Discounts

` 
      : '';

    const message = `🎫 Your Subscription Coupons

Hello ${formData.name}!
${membershipText}
Flat Number: ${formData.flatNumber}
Base Plan: ₹${formData.subscription}
${breakdown.totalAdditional > 0 ? `Additional Charges: ₹${breakdown.totalAdditional}` : ''}
Total Amount: ₹${totalAmount}
Total Coupons: ${coupons.length}

Food Summary:
🥗 Vegetarian: ${vegCount}
🍗 Non-Vegetarian: ${nonVegCount}

${couponsList}

${formData.subscription === '2001' ? '* Max 4 coupons for 5+ years, plus FREE coupons for 0-5 years' : '* Full family membership with all cultural event access'}

Please save these coupons for your records.

${formData.subscription === '6501' ? 'Welcome to Webcity Bengali Association! 🙏' : 'Thank you for subscribing!'}`;

    const whatsappNumber = formData.whatsapp.replace(/\D/g, '');
    const url = `https://wa.me/91${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handlePaymentComplete = async () => {
    const generatedCoupons = [];
    let couponId = 1;
    
    if (formData.subscription === '2001') {
      // For 2001 plan: Generate coupons for 0-5 years (not counted in limit)
      for (let i = 0; i < parseInt(formData.members0_5 || 0); i++) {
        const foodPreference = formData.familyFood0_5[i] || 'veg';
        generatedCoupons.push({
          id: couponId++,
          code: generateCouponCode(),
          flatNumber: formData.flatNumber,
          name: formData.name,
          guestType: 'family',
          foodPreference: foodPreference,
          subscription: formData.subscription,
          ageCategory: '0-5 years',
          note: 'For members 0-5 years (Complimentary)',
          isComplimentary: true
        });
      }
      
      // Max 4 coupons for 5+ years age group only
      const members5Plus = parseInt(formData.members6_9 || 0) + parseInt(formData.members10Plus || 0);
      const couponsToGenerate = Math.min(4, members5Plus);
      
      // Add 6-9 years coupons (counted in limit)
      const coupons6_9 = Math.min(parseInt(formData.members6_9 || 0), couponsToGenerate);
      for (let i = 0; i < coupons6_9; i++) {
        const foodPreference = formData.familyFood6_9[i] || 'veg';
        generatedCoupons.push({
          id: couponId++,
          code: generateCouponCode(),
          flatNumber: formData.flatNumber,
          name: formData.name,
          guestType: 'family',
          foodPreference: foodPreference,
          subscription: formData.subscription,
          ageCategory: '6-9 years',
          note: 'For members 6-9 years',
          isComplimentary: false
        });
      }
      
      // Add remaining slots for 10+ years
      const remaining = couponsToGenerate - coupons6_9;
      const coupons10Plus = Math.min(parseInt(formData.members10Plus || 0), remaining);
      for (let i = 0; i < coupons10Plus; i++) {
        const foodPreference = formData.familyFood10Plus[i] || 'veg';
        generatedCoupons.push({
          id: couponId++,
          code: generateCouponCode(),
          flatNumber: formData.flatNumber,
          name: formData.name,
          guestType: 'family',
          foodPreference: foodPreference,
          subscription: formData.subscription,
          ageCategory: '10+ years',
          note: 'For members 10+ years',
          isComplimentary: false
        });
      }
      
      // Add additional guest coupons
      for (let i = 0; i < parseInt(formData.additionalGuests0_5 || 0); i++) {
        const foodPreference = formData.guestFood0_5[i] || 'veg';
        generatedCoupons.push({
          id: couponId++,
          code: generateCouponCode(),
          flatNumber: formData.flatNumber,
          name: formData.name,
          guestType: 'guest',
          foodPreference: foodPreference,
          subscription: formData.subscription,
          ageCategory: '0-5 years',
          note: 'Additional guest 0-5 years (FREE)',
          isComplimentary: true
        });
      }
      for (let i = 0; i < parseInt(formData.additionalGuests6_9 || 0); i++) {
        const foodPreference = formData.guestFood6_9[i] || 'veg';
        generatedCoupons.push({
          id: couponId++,
          code: generateCouponCode(),
          flatNumber: formData.flatNumber,
          name: formData.name,
          guestType: 'guest',
          foodPreference: foodPreference,
          subscription: formData.subscription,
          ageCategory: '6-9 years',
          note: 'Additional guest 6-9 years (+₹200)',
          isComplimentary: false
        });
      }
      for (let i = 0; i < parseInt(formData.additionalGuests10Plus || 0); i++) {
        const foodPreference = formData.guestFood10Plus[i] || 'veg';
        generatedCoupons.push({
          id: couponId++,
          code: generateCouponCode(),
          flatNumber: formData.flatNumber,
          name: formData.name,
          guestType: 'guest',
          foodPreference: foodPreference,
          subscription: formData.subscription,
          ageCategory: '10+ years',
          note: 'Additional guest 10+ years (+₹350)',
          isComplimentary: false
        });
      }
    } else {
      // For 6501 plan: Generate coupons for all members with age category
      // Family members first
      for (let i = 0; i < parseInt(formData.members0_5 || 0); i++) {
        const foodPreference = formData.familyFood0_5[i] || 'veg';
        generatedCoupons.push({
          id: couponId++,
          code: generateCouponCode(),
          flatNumber: formData.flatNumber,
          name: formData.name,
          guestType: 'family',
          foodPreference: foodPreference,
          subscription: formData.subscription,
          ageCategory: '0-5 years',
          note: 'For members 0-5 years',
          isComplimentary: false
        });
      }
      
      for (let i = 0; i < parseInt(formData.members6_9 || 0); i++) {
        const foodPreference = formData.familyFood6_9[i] || 'veg';
        generatedCoupons.push({
          id: couponId++,
          code: generateCouponCode(),
          flatNumber: formData.flatNumber,
          name: formData.name,
          guestType: 'family',
          foodPreference: foodPreference,
          subscription: formData.subscription,
          ageCategory: '6-9 years',
          note: 'For members 6-9 years',
          isComplimentary: false
        });
      }
      
      for (let i = 0; i < parseInt(formData.members10Plus || 0); i++) {
        const foodPreference = formData.familyFood10Plus[i] || 'veg';
        generatedCoupons.push({
          id: couponId++,
          code: generateCouponCode(),
          flatNumber: formData.flatNumber,
          name: formData.name,
          guestType: 'family',
          foodPreference: foodPreference,
          subscription: formData.subscription,
          ageCategory: '10+ years',
          note: 'For members 10+ years',
          isComplimentary: false
        });
      }
      
      // Additional guests
      for (let i = 0; i < parseInt(formData.additionalGuests0_5 || 0); i++) {
        const foodPreference = formData.guestFood0_5[i] || 'veg';
        generatedCoupons.push({
          id: couponId++,
          code: generateCouponCode(),
          flatNumber: formData.flatNumber,
          name: formData.name,
          guestType: 'guest',
          foodPreference: foodPreference,
          subscription: formData.subscription,
          ageCategory: '0-5 years',
          note: 'Additional guest 0-5 years (FREE)',
          isComplimentary: true
        });
      }
      for (let i = 0; i < parseInt(formData.additionalGuests6_9 || 0); i++) {
        const foodPreference = formData.guestFood6_9[i] || 'veg';
        generatedCoupons.push({
          id: couponId++,
          code: generateCouponCode(),
          flatNumber: formData.flatNumber,
          name: formData.name,
          guestType: 'guest',
          foodPreference: foodPreference,
          subscription: formData.subscription,
          ageCategory: '6-9 years',
          note: 'Additional guest 6-9 years (+₹200)',
          isComplimentary: false
        });
      }
      for (let i = 0; i < parseInt(formData.additionalGuests10Plus || 0); i++) {
        const foodPreference = formData.guestFood10Plus[i] || 'veg';
        generatedCoupons.push({
          id: couponId++,
          code: generateCouponCode(),
          flatNumber: formData.flatNumber,
          name: formData.name,
          guestType: 'guest',
          foodPreference: foodPreference,
          subscription: formData.subscription,
          ageCategory: '10+ years',
          note: 'Additional guest 10+ years (+₹350)',
          isComplimentary: false
        });
      }
    }
    
    setCoupons(generatedCoupons);
    
    // Save to backend
    try {
      const response = await fetch('http://localhost:4000/api/subscriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          flatNumber: formData.flatNumber,
          mobile: formData.mobile,
          whatsapp: formData.whatsapp,
          members0_5: formData.members0_5,
          members6_9: formData.members6_9,
          members10Plus: formData.members10Plus,
          subscription: formData.subscription,
          foodPreferences: {
            familyFood0_5: formData.familyFood0_5,
            familyFood6_9: formData.familyFood6_9,
            familyFood10Plus: formData.familyFood10Plus,
            guestFood0_5: formData.guestFood0_5,
            guestFood6_9: formData.guestFood6_9,
            guestFood10Plus: formData.guestFood10Plus
          },
          coupons: generatedCoupons
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        console.log('Subscription saved to database:', data.subscriptionId);
      } else {
        console.error('Error saving subscription:', data.message);
      }
    } catch (error) {
      console.error('Error connecting to backend:', error);
      // Continue even if backend fails - coupons are still generated
    }
    
    setShowSuccess(true);
    setStep(3);
  };

  const resetForm = () => {
    setStep(1);
    setFormData({
      name: '',
      flatNumber: '',
      mobile: '',
      whatsapp: '',
      members0_5: 0,
      members6_9: 0,
      members10Plus: 0,
      subscription: '',
      additionalGuests0_5: 0,
      additionalGuests6_9: 0,
      additionalGuests10Plus: 0,
      familyFood0_5: [],
      familyFood6_9: [],
      familyFood10Plus: [],
      guestFood0_5: [],
      guestFood6_9: [],
      guestFood10Plus: []
    });
    setCoupons([]);
    setShowSuccess(false);
    setSameAsWhatsApp(false);
    setShowGuestForm(false);
    setShowFamilyFoodForm(false);
    setHasAdditionalGuests(false);
  };

  const downloadCoupon = (coupon) => {
    // Simulate download
    alert(`Downloading coupon ${coupon.code} for Flat ${coupon.flatNumber}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-indigo-900 flex items-center gap-3">
            <Home className="w-8 h-8" />
            Flat Subscription System
          </h1>
          <p className="text-gray-600 mt-2">Manage your community subscriptions and coupons</p>
        </div>

        {/* Progress Indicator */}
        <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className={`flex items-center gap-2 ${step >= 1 ? 'text-indigo-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 1 ? 'bg-indigo-600 text-white' : 'bg-gray-300'}`}>1</div>
              <span className="font-medium">Details</span>
            </div>
            <div className="flex-1 h-1 mx-4 bg-gray-300">
              <div className={`h-full transition-all ${step >= 2 ? 'bg-indigo-600 w-full' : 'w-0'}`}></div>
            </div>
            <div className={`flex items-center gap-2 ${step >= 2 ? 'text-indigo-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 2 ? 'bg-indigo-600 text-white' : 'bg-gray-300'}`}>2</div>
              <span className="font-medium">Payment</span>
            </div>
            <div className="flex-1 h-1 mx-4 bg-gray-300">
              <div className={`h-full transition-all ${step >= 3 ? 'bg-indigo-600 w-full' : 'w-0'}`}></div>
            </div>
            <div className={`flex items-center gap-2 ${step >= 3 ? 'text-indigo-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step >= 3 ? 'bg-indigo-600 text-white' : 'bg-gray-300'}`}>3</div>
              <span className="font-medium">Coupons</span>
            </div>
          </div>
        </div>

        {/* Step 1: Form Input */}
        {step === 1 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Registration Details</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="Enter your name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Flat Number</label>
                <input
                  type="text"
                  value={formData.flatNumber}
                  onChange={(e) => handleInputChange('flatNumber', e.target.value)}
                  onBlur={(e) => checkWBAMembership(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  placeholder="e.g., A-101"
                />
                {checkingMembership && (
                  <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                    <span className="animate-pulse">●</span> Checking for existing WBA membership...
                  </p>
                )}
                {isExistingWBAMember && (
                  <div className="mt-1 bg-green-50 border border-green-200 rounded px-2 py-1">
                    <p className="text-xs text-green-700 font-semibold flex items-center gap-1">
                      ✓ Existing WBA Member - Annual Membership Pre-selected
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
                  <input
                    type="tel"
                    value={formData.mobile}
                    onChange={(e) => handleInputChange('mobile', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="e.g., 9876543210"
                    maxLength="10"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp Number</label>
                  <input
                    type="tel"
                    value={formData.whatsapp}
                    onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                    disabled={sameAsWhatsApp}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                    placeholder="e.g., 9876543210"
                    maxLength="10"
                  />
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="sameAsWhatsApp"
                      checked={sameAsWhatsApp}
                      onChange={(e) => handleSameAsWhatsAppToggle(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                    />
                    <label htmlFor="sameAsWhatsApp" className="text-sm text-gray-600 cursor-pointer">
                      Same as mobile number
                    </label>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Coupons will be sent to this number</p>
                </div>
              </div>

              <div className="bg-indigo-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Family Members (from your flat)
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">0-5 years</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.members0_5}
                      onChange={(e) => handleInputChange('members0_5', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">6-9 years</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.members6_9}
                      onChange={(e) => handleInputChange('members6_9', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">10+ years</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.members10Plus}
                      onChange={(e) => handleInputChange('members10Plus', e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
                
                <div className="mt-3 text-right">
                  <span className="text-sm font-medium text-gray-700">
                    Family Members: <span className="text-indigo-600 text-lg">{totalMembers}</span>
                  </span>
                </div>
              </div>

              {/* Family Food Preferences */}
              {totalMembers > 0 && (
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setShowFamilyFoodForm(!showFamilyFoodForm)}
                    className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-between border border-indigo-200"
                  >
                    <span className="flex items-center gap-2">
                      🍽️ {showFamilyFoodForm ? 'Hide' : 'Add'} Family Food Preferences
                    </span>
                    <span className="text-sm">({totalMembers} member{totalMembers > 1 ? 's' : ''})</span>
                  </button>

                  {showFamilyFoodForm && (
                    <div className="mt-4 space-y-4 bg-gray-50 p-4 rounded-lg border border-indigo-200">
                      {/* Quick Action Buttons */}
                      <div className="flex gap-2 pb-3 border-b border-indigo-200">
                        <button
                          type="button"
                          onClick={() => {
                            // Mark all family members as veg
                            setFormData(prev => ({
                              ...prev,
                              familyFood0_5: prev.familyFood0_5.map(() => 'veg'),
                              familyFood6_9: prev.familyFood6_9.map(() => 'veg'),
                              familyFood10Plus: prev.familyFood10Plus.map(() => 'veg')
                            }));
                          }}
                          className="flex-1 px-4 py-2 bg-green-100 hover:bg-green-200 text-green-800 font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
                        >
                          🥗 Mark All Veg
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            // Mark all family members as non-veg
                            setFormData(prev => ({
                              ...prev,
                              familyFood0_5: prev.familyFood0_5.map(() => 'non-veg'),
                              familyFood6_9: prev.familyFood6_9.map(() => 'non-veg'),
                              familyFood10Plus: prev.familyFood10Plus.map(() => 'non-veg')
                            }));
                          }}
                          className="flex-1 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-800 font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
                        >
                          🍗 Mark All Non-Veg
                        </button>
                      </div>

                      {/* 0-5 years family food */}
                      {formData.members0_5 > 0 && (
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">0-5 years</span>
                            <span className="text-sm text-gray-600">({formData.members0_5} member{formData.members0_5 > 1 ? 's' : ''})</span>
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {formData.familyFood0_5.map((food, idx) => (
                              <div key={idx} className="bg-white p-3 rounded-lg border">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Member {idx + 1}
                                </label>
                                <select
                                  value={food}
                                  onChange={(e) => updateFoodPreference('0_5', idx, e.target.value, false)}
                                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                >
                                  <option value="veg">🥗 Veg</option>
                                  <option value="non-veg">🍗 Non-Veg</option>
                                </select>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 6-9 years family food */}
                      {formData.members6_9 > 0 && (
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">6-9 years</span>
                            <span className="text-sm text-gray-600">({formData.members6_9} member{formData.members6_9 > 1 ? 's' : ''})</span>
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {formData.familyFood6_9.map((food, idx) => (
                              <div key={idx} className="bg-white p-3 rounded-lg border">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Member {idx + 1}
                                </label>
                                <select
                                  value={food}
                                  onChange={(e) => updateFoodPreference('6_9', idx, e.target.value, false)}
                                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                >
                                  <option value="veg">🥗 Veg</option>
                                  <option value="non-veg">🍗 Non-Veg</option>
                                </select>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 10+ years family food */}
                      {formData.members10Plus > 0 && (
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                            <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm">10+ years</span>
                            <span className="text-sm text-gray-600">({formData.members10Plus} member{formData.members10Plus > 1 ? 's' : ''})</span>
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {formData.familyFood10Plus.map((food, idx) => (
                              <div key={idx} className="bg-white p-3 rounded-lg border">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Member {idx + 1}
                                </label>
                                <select
                                  value={food}
                                  onChange={(e) => updateFoodPreference('10Plus', idx, e.target.value, false)}
                                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                >
                                  <option value="veg">🥗 Veg</option>
                                  <option value="non-veg">🍗 Non-Veg</option>
                                </select>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Family Food Summary */}
                      <div className="bg-indigo-100 p-4 rounded-lg">
                        <h4 className="font-semibold text-indigo-900 mb-2">Family Food Summary</h4>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-700">🥗 Veg:</span>
                            <span className="font-semibold text-green-700">
                              {[...formData.familyFood0_5, ...formData.familyFood6_9, ...formData.familyFood10Plus].filter(f => f === 'veg').length}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-700">🍗 Non-Veg:</span>
                            <span className="font-semibold text-red-700">
                              {[...formData.familyFood0_5, ...formData.familyFood6_9, ...formData.familyFood10Plus].filter(f => f === 'non-veg').length}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Additional Guests Checkbox Question */}
              {totalMembers > 0 && (
                <div className="mt-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="hasAdditionalGuests"
                      checked={hasAdditionalGuests}
                      onChange={(e) => {
                        setHasAdditionalGuests(e.target.checked);
                        if (!e.target.checked) {
                          // Reset additional guest counts when unchecked
                          setFormData(prev => ({
                            ...prev,
                            additionalGuests0_5: 0,
                            additionalGuests6_9: 0,
                            additionalGuests10Plus: 0,
                            guests0_5: [],
                            guests6_9: [],
                            guests10Plus: []
                          }));
                          setShowGuestForm(false);
                        }
                      }}
                      className="mt-1 w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor="hasAdditionalGuests" className="cursor-pointer flex-1">
                      <div className="font-semibold text-gray-800 mb-1">
                        Will additional guests be joining? (Non-family members)
                      </div>
                      <div className="text-sm text-gray-600">
                        Check this box if relatives, friends, or other guests need coupons
                        <div className="text-xs text-orange-600 mt-1">
                          • 0-5 years: FREE • 6-9 years: +₹200 each • 10+ years: +₹350 each
                        </div>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {/* Additional Guests Section - Only show if checkbox is checked */}
              {hasAdditionalGuests && (
                <div className="bg-orange-50 p-4 rounded-lg border-2 border-orange-200">
                  <h3 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                    <Users className="w-5 h-5 text-orange-600" />
                    Additional Guests (₹200 for 6-9 yrs, ₹350 for 10+ yrs)
                  </h3>
                  <p className="text-xs text-gray-600 mb-3">Non-family members who need coupons</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">0-5 years (FREE)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.additionalGuests0_5}
                      onChange={(e) => handleInputChange('additionalGuests0_5', e.target.value)}
                      className="w-full px-4 py-2 border border-orange-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">6-9 years (+₹200)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.additionalGuests6_9}
                      onChange={(e) => handleInputChange('additionalGuests6_9', e.target.value)}
                      className="w-full px-4 py-2 border border-orange-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">10+ years (+₹350)</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.additionalGuests10Plus}
                      onChange={(e) => handleInputChange('additionalGuests10Plus', e.target.value)}
                      className="w-full px-4 py-2 border border-orange-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
                
                <div className="mt-3 text-right">
                  <span className="text-sm font-medium text-gray-700">
                    Additional Guests: <span className="text-orange-600 text-lg">{totalAdditionalGuests}</span>
                  </span>
                </div>

                {/* Guest Details Section */}
                {totalAdditionalGuests > 0 && (
                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setShowGuestForm(!showGuestForm)}
                    className="w-full bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold py-3 px-4 rounded-lg transition-all flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      {showGuestForm ? 'Hide' : 'Add'} Guest Food Preferences
                    </span>
                    <span className="text-sm">({totalAdditionalGuests} guest{totalAdditionalGuests > 1 ? 's' : ''})</span>
                  </button>

                  {showGuestForm && (
                    <div className="mt-4 space-y-6 bg-gray-50 p-4 rounded-lg">
                      {/* Quick Action Buttons */}
                      <div className="flex gap-2 pb-3 border-b border-gray-300">
                        <button
                          type="button"
                          onClick={() => {
                            // Mark all guests as veg
                            setFormData(prev => ({
                              ...prev,
                              guestFood0_5: prev.guestFood0_5.map(() => 'veg'),
                              guestFood6_9: prev.guestFood6_9.map(() => 'veg'),
                              guestFood10Plus: prev.guestFood10Plus.map(() => 'veg')
                            }));
                          }}
                          className="flex-1 px-4 py-2 bg-green-100 hover:bg-green-200 text-green-800 font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
                        >
                          🥗 Mark All Guests Veg
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            // Mark all guests as non-veg
                            setFormData(prev => ({
                              ...prev,
                              guestFood0_5: prev.guestFood0_5.map(() => 'non-veg'),
                              guestFood6_9: prev.guestFood6_9.map(() => 'non-veg'),
                              guestFood10Plus: prev.guestFood10Plus.map(() => 'non-veg')
                            }));
                          }}
                          className="flex-1 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-800 font-semibold rounded-lg transition-all flex items-center justify-center gap-2"
                        >
                          🍗 Mark All Guests Non-Veg
                        </button>
                      </div>

                      {/* 0-5 years guests */}
                      {formData.additionalGuests0_5 > 0 && (
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">0-5 years</span>
                            <span className="text-sm text-gray-600">({formData.additionalGuests0_5} guest{formData.additionalGuests0_5 > 1 ? 's' : ''})</span>
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {formData.guestFood0_5.map((food, idx) => (
                              <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Guest {idx + 1}
                                </label>
                                <select
                                  value={food}
                                  onChange={(e) => updateFoodPreference('0_5', idx, e.target.value, true)}
                                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                >
                                  <option value="veg">🥗 Veg</option>
                                  <option value="non-veg">🍗 Non-Veg</option>
                                </select>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 6-9 years guests */}
                      {formData.additionalGuests6_9 > 0 && (
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                            <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">6-9 years</span>
                            <span className="text-sm text-gray-600">({formData.additionalGuests6_9} guest{formData.additionalGuests6_9 > 1 ? 's' : ''})</span>
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {formData.guestFood6_9.map((food, idx) => (
                              <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Guest {idx + 1}
                                </label>
                                <select
                                  value={food}
                                  onChange={(e) => updateFoodPreference('6_9', idx, e.target.value, true)}
                                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                >
                                  <option value="veg">🥗 Veg</option>
                                  <option value="non-veg">🍗 Non-Veg</option>
                                </select>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 10+ years guests */}
                      {formData.additionalGuests10Plus > 0 && (
                        <div>
                          <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                            <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm">10+ years</span>
                            <span className="text-sm text-gray-600">({formData.additionalGuests10Plus} guest{formData.additionalGuests10Plus > 1 ? 's' : ''})</span>
                          </h4>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {formData.guestFood10Plus.map((food, idx) => (
                              <div key={idx} className="bg-white p-3 rounded-lg border border-gray-200">
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Guest {idx + 1}
                                </label>
                                <select
                                  value={food}
                                  onChange={(e) => updateFoodPreference('10Plus', idx, e.target.value, true)}
                                  className="w-full px-2 py-1 border border-gray-300 rounded text-sm"
                                >
                                  <option value="veg">🥗 Veg</option>
                                  <option value="non-veg">🍗 Non-Veg</option>
                                </select>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Guest Food Summary */}
                      <div className="bg-indigo-100 p-4 rounded-lg">
                        <h4 className="font-semibold text-indigo-900 mb-2">Guest Food Summary</h4>
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-700">🥗 Veg:</span>
                            <span className="font-semibold text-green-700">
                              {[...formData.guestFood0_5, ...formData.guestFood6_9, ...formData.guestFood10Plus].filter(f => f === 'veg').length}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-700">🍗 Non-Veg:</span>
                            <span className="font-semibold text-red-700">
                              {[...formData.guestFood0_5, ...formData.guestFood6_9, ...formData.guestFood10Plus].filter(f => f === 'non-veg').length}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              </div>
              )}

              <div className="pt-4">
                <h3 className="font-semibold text-gray-800 mb-3">Choose Subscription Plan</h3>
                {isExistingWBAMember && (
                  <div className="mb-4 bg-green-50 border-2 border-green-500 rounded-lg p-3">
                    <p className="text-sm text-green-800 font-semibold flex items-center gap-2">
                      <span className="text-xl">🏛️</span>
                      You are an existing WBA Member! Annual Membership is recommended to continue your benefits.
                    </p>
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    onClick={() => handleSubscriptionSelect('2001')}
                    disabled={!formData.name || !formData.flatNumber || !formData.mobile || !formData.whatsapp || totalMembers === 0}
                    className={`p-6 border-2 rounded-lg hover:border-indigo-600 hover:bg-indigo-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                      isExistingWBAMember ? 'border-gray-300 opacity-75' : 'border-indigo-300'
                    }`}
                  >
                    {isExistingWBAMember && (
                      <div className="bg-yellow-100 border border-yellow-400 rounded px-2 py-1 mb-2">
                        <p className="text-xs text-yellow-800 font-semibold">⚠️ Downgrade from WBA</p>
                      </div>
                    )}
                    <div className="text-3xl font-bold text-indigo-600">₹2,001</div>
                    <div className="text-sm text-gray-600 mt-2">Basic Plan</div>
                    <div className="text-xs text-gray-500 mt-1">Max 4 coupons (5+ yrs)</div>
                    <div className="text-xs text-green-600 font-medium mt-1">+ Free coupons for 0-5 yrs</div>
                    <div className="bg-blue-50 rounded p-2 mt-3 text-xs text-gray-700">
                      <div className="font-semibold mb-1">Additional Guest Charges:</div>
                      <div>+ ₹200 per guest (6-9 yrs)</div>
                      <div>+ ₹350 per guest (10+ yrs)</div>
                    </div>
                  </button>
                  
                  <button
                    onClick={() => handleSubscriptionSelect('6501')}
                    disabled={!formData.name || !formData.flatNumber || !formData.mobile || !formData.whatsapp || totalMembers === 0}
                    className={`p-6 border-2 rounded-lg hover:border-amber-600 hover:bg-amber-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed relative overflow-hidden ${
                      isExistingWBAMember ? 'border-green-500 ring-2 ring-green-300' : 'border-amber-300'
                    }`}
                  >
                    <div className="absolute top-2 right-2 bg-amber-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                      {isExistingWBAMember ? 'RENEW' : 'MEMBERSHIP'}
                    </div>
                    {isExistingWBAMember && (
                      <div className="bg-green-100 border border-green-400 rounded px-2 py-1 mb-2">
                        <p className="text-xs text-green-800 font-semibold">✓ Your Current Plan</p>
                      </div>
                    )}
                    <div className="text-3xl font-bold text-amber-600">₹6,501</div>
                    <div className="text-sm font-semibold text-amber-800 mt-2">Webcity Bengali Association</div>
                    <div className="text-xs text-gray-600 mt-2 space-y-1">
                      <div>✓ Annual Membership</div>
                      <div>✓ Saraswati Puja Access</div>
                      <div>✓ Bijoya Sammilani Entry</div>
                      <div>✓ All Cultural Events</div>
                      <div>✓ Coupons for All Members</div>
                    </div>
                    <div className="bg-amber-50 rounded p-2 mt-3 text-xs text-gray-700">
                      <div className="font-semibold mb-1">Additional Guest Charges:</div>
                      <div>+ ₹200 per guest (6-9 yrs)</div>
                      <div>+ ₹350 per guest (10+ yrs)</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Payment */}
        {step === 2 && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Payment</h2>
            
            <div className="bg-gray-50 p-4 rounded-lg mb-6">
              <h3 className="font-semibold text-gray-800 mb-2">Order Summary</h3>
              
              {formData.subscription === '6501' && (
                <div className="bg-gradient-to-r from-amber-100 to-orange-100 p-3 rounded-lg mb-3 border border-amber-300">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xl">🏛️</span>
                    <span className="font-bold text-amber-800">Webcity Bengali Association</span>
                  </div>
                  <div className="text-xs text-amber-700 space-y-1">
                    <div>✓ Annual Membership</div>
                    <div>✓ Saraswati Puja & Bijoya Sammilani</div>
                    <div>✓ All Cultural Events</div>
                  </div>
                </div>
              )}
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Name:</span>
                  <span className="font-medium">{formData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Flat Number:</span>
                  <span className="font-medium">{formData.flatNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span>Mobile:</span>
                  <span className="font-medium">{formData.mobile}</span>
                </div>
                <div className="flex justify-between">
                  <span>WhatsApp:</span>
                  <span className="font-medium">{formData.whatsapp}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Members:</span>
                  <span className="font-medium">{totalMembers}</span>
                </div>
                <div className="flex justify-between">
                  <span>Coupons to be issued:</span>
                  <span className="font-medium">{maxCoupons}</span>
                </div>
                
                {/* Cost Breakdown */}
                <div className="border-t pt-2 mt-2">
                  <div className="flex justify-between text-gray-700">
                    <span>Base Amount:</span>
                    <span className="font-medium">₹{formData.subscription}</span>
                  </div>
                  
                  {(() => {
                    const breakdown = getAdditionalCostBreakdown();
                    return (
                      <>
                        {breakdown.guests6_9 > 0 && (
                          <div className="flex justify-between text-gray-700 text-xs mt-1">
                            <span>Additional Guests 6-9 yrs ({breakdown.guests6_9} × ₹200):</span>
                            <span className="font-medium">₹{breakdown.cost6_9}</span>
                          </div>
                        )}
                        {breakdown.guests10Plus > 0 && (
                          <div className="flex justify-between text-gray-700 text-xs mt-1">
                            <span>Additional Guests 10+ yrs ({breakdown.guests10Plus} × ₹350):</span>
                            <span className="font-medium">₹{breakdown.cost10Plus}</span>
                          </div>
                        )}
                        {breakdown.totalAdditional > 0 && (
                          <div className="flex justify-between text-gray-600 text-xs mt-1 pb-2 border-b">
                            <span>Additional Guest Charges:</span>
                            <span className="font-medium">₹{breakdown.totalAdditional}</span>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
                
                <div className="border-t pt-2 mt-2 flex justify-between text-lg">
                  <span className="font-bold">
                    {formData.subscription === '6501' ? 'Total Membership Fee:' : 'Total Amount:'}
                  </span>
                  <span className="font-bold text-indigo-600">₹{calculateTotalAmount()}</span>
                </div>
              </div>
            </div>

            <div className="text-center mb-6">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center justify-center gap-2">
                <Camera className="w-5 h-5" />
                Scan QR Code to Pay
              </h3>
              <div className="inline-block bg-white p-4 rounded-lg border-2 border-gray-300">
                <svg width="200" height="200" viewBox="0 0 200 200">
                  <rect width="200" height="200" fill="white"/>
                  <rect x="20" y="20" width="60" height="60" fill="black"/>
                  <rect x="30" y="30" width="40" height="40" fill="white"/>
                  <rect x="40" y="40" width="20" height="20" fill="black"/>
                  
                  <rect x="120" y="20" width="60" height="60" fill="black"/>
                  <rect x="130" y="30" width="40" height="40" fill="white"/>
                  <rect x="140" y="40" width="20" height="20" fill="black"/>
                  
                  <rect x="20" y="120" width="60" height="60" fill="black"/>
                  <rect x="30" y="130" width="40" height="40" fill="white"/>
                  <rect x="40" y="140" width="20" height="20" fill="black"/>
                  
                  {[...Array(8)].map((_, i) => (
                    <rect key={i} x={90 + (i % 4) * 10} y={90 + Math.floor(i / 4) * 10} width="8" height="8" fill={i % 2 === 0 ? "black" : "white"}/>
                  ))}
                  
                  {[...Array(12)].map((_, i) => (
                    <rect key={i} x={120 + (i % 6) * 10} y={120 + Math.floor(i / 6) * 10} width="8" height="8" fill={i % 3 === 0 ? "black" : "white"}/>
                  ))}
                </svg>
              </div>
              <p className="text-sm text-gray-600 mt-3">Payment QR Code</p>
              <p className="text-xs text-gray-500">UPI ID: subscription@bank</p>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
              >
                Back
              </button>
              <button
                onClick={handlePaymentComplete}
                className="flex-1 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
              >
                <CreditCard className="w-5 h-5" />
                Confirm Payment
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Coupons */}
        {step === 3 && (
          <div className="space-y-4">
            {showSuccess && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
                <CheckCircle className="w-6 h-6 text-green-600" />
                <div>
                  <h3 className="font-semibold text-green-800">Payment Successful!</h3>
                  <p className="text-sm text-green-700">Your coupons have been generated below.</p>
                </div>
              </div>
            )}

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Coupons</h2>
              
              {formData.subscription === '6501' && (
                <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg p-6 mb-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                      <span className="text-3xl">🏛️</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">Webcity Bengali Association</h3>
                      <p className="text-amber-100">Annual Membership Activated</p>
                    </div>
                  </div>
                  
                  <div className="bg-white bg-opacity-20 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Your Membership Benefits:</h4>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="flex items-center gap-2">
                        <span>✓</span>
                        <span>Saraswati Puja Access</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>✓</span>
                        <span>Bijoya Sammilani Entry</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>✓</span>
                        <span>Cultural Events Year-Round</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>✓</span>
                        <span>Member Privileges</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 text-center text-amber-100 text-sm">
                    Welcome to our Bengali cultural community! 🙏
                  </div>
                </div>
              )}
              
              <p className="text-gray-600 mb-4">
                {maxCoupons} coupon{maxCoupons > 1 ? 's' : ''} generated for Flat {formData.flatNumber}
              </p>

              {/* Food Summary */}
              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4 mb-4 border border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-2 text-sm">Food Preference Summary</h3>
                <div className="flex gap-6">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🥗</span>
                    <div>
                      <div className="text-sm text-gray-600">Vegetarian</div>
                      <div className="text-xl font-bold text-green-700">
                        {coupons.filter(c => c.foodPreference === 'veg').length}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">🍗</span>
                    <div>
                      <div className="text-sm text-gray-600">Non-Vegetarian</div>
                      <div className="text-xl font-bold text-red-700">
                        {coupons.filter(c => c.foodPreference === 'non-veg').length}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {formData.subscription === '2001' && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                  <p className="text-sm text-amber-800">
                    <strong>Note:</strong> Basic Plan (₹2,001) includes max 4 coupons for members 5 years and above, plus complimentary coupons for all 0-5 years members.
                  </p>
                </div>
              )}

              <div className="mb-6">
                <button
                  onClick={sendAllCouponsViaWhatsApp}
                  className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Send All Coupons via WhatsApp
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {coupons.map((coupon) => (
                  <div key={coupon.id} className="border-2 border-indigo-200 rounded-lg p-4 bg-gradient-to-br from-indigo-50 to-white relative">
                    {coupon.isComplimentary && (
                      <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                        FREE
                      </div>
                    )}
                    {formData.subscription === '6501' && !coupon.isComplimentary && (
                      <div className="absolute top-2 right-2 bg-amber-500 text-white text-xs px-2 py-1 rounded-full font-semibold flex items-center gap-1">
                        🏛️ MEMBER
                      </div>
                    )}
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="text-xs text-gray-500">Coupon #{coupon.id}</div>
                        <div className="font-bold text-lg text-indigo-900">{coupon.flatNumber}</div>
                        <div className="text-sm font-semibold text-gray-700 mt-1">
                          {coupon.guestType === 'guest' ? 'Guest' : 'Member'} #{coupon.id}
                        </div>
                        <div className="text-xs text-amber-600 font-medium mt-1">{coupon.ageCategory}</div>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-xs text-gray-600">
                            {coupon.foodPreference === 'veg' ? '🥗 Vegetarian' : '🍗 Non-Vegetarian'}
                          </span>
                        </div>
                        {formData.subscription === '6501' && (
                          <div className="text-xs text-gray-500 mt-1">WBA Member</div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-gray-500">Plan</div>
                        <div className="font-semibold text-indigo-600">₹{coupon.subscription}</div>
                      </div>
                    </div>
                    
                    <div className="bg-white p-3 rounded border border-gray-200 mb-3">
                      <div className="text-center mb-2">
                        <svg width="120" height="120" viewBox="0 0 120 120" className="mx-auto">
                          <rect width="120" height="120" fill="white"/>
                          <rect x="10" y="10" width="35" height="35" fill="black"/>
                          <rect x="15" y="15" width="25" height="25" fill="white"/>
                          <rect x="20" y="20" width="15" height="15" fill="black"/>
                          
                          <rect x="75" y="10" width="35" height="35" fill="black"/>
                          <rect x="80" y="15" width="25" height="25" fill="white"/>
                          <rect x="85" y="20" width="15" height="15" fill="black"/>
                          
                          <rect x="10" y="75" width="35" height="35" fill="black"/>
                          <rect x="15" y="80" width="25" height="25" fill="white"/>
                          <rect x="20" y="85" width="15" height="15" fill="black"/>
                          
                          {[...Array(20)].map((_, i) => (
                            <rect key={i} x={55 + (i % 5) * 8} y={55 + Math.floor(i / 5) * 8} width="6" height="6" fill={i % 2 === 0 ? "black" : "white"}/>
                          ))}
                        </svg>
                      </div>
                      <div className="text-xs text-center font-mono text-gray-600 break-all">
                        {coupon.code}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => downloadCoupon(coupon)}
                        className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Download
                      </button>
                      <button
                        onClick={() => sendCouponViaWhatsApp(coupon)}
                        className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all flex items-center justify-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        WhatsApp
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={resetForm}
                className="w-full mt-6 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all"
              >
                Create New Subscription
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
