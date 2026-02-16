import React, { useState, useEffect } from 'react';
import { Camera, Users, Home, CreditCard, CheckCircle, Send, Download, BarChart3, Video, ArrowRight, Play, Pause } from 'lucide-react';

export default function SystemDemo() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [subStep, setSubStep] = useState(0);

  const steps = [
    {
      title: "Welcome to Subscription System",
      description: "Complete end-to-end coupon management solution",
      component: "intro"
    },
    {
      title: "Step 1: User Registration",
      description: "Customer fills subscription form with family details",
      component: "registration"
    },
    {
      title: "Step 2: Choose Plan",
      description: "Select between Basic (₹2,001) or Premium (₹6,501) plan",
      component: "plans"
    },
    {
      title: "Step 3: Payment",
      description: "Scan QR code to complete payment",
      component: "payment"
    },
    {
      title: "Step 4: Coupons Generated",
      description: "System generates unique QR code coupons for each member",
      component: "coupons"
    },
    {
      title: "Step 5: WhatsApp Delivery",
      description: "Coupons sent directly via WhatsApp",
      component: "whatsapp"
    },
    {
      title: "Step 6: QR Code Validation",
      description: "Security staff scans coupon QR codes at entry",
      component: "scanning"
    },
    {
      title: "Step 7: Real-time Validation",
      description: "Instant verification and redemption tracking",
      component: "validation"
    },
    {
      title: "Step 8: Analytics Dashboard",
      description: "Monitor usage, revenue, and activity logs",
      component: "analytics"
    },
    {
      title: "System Complete!",
      description: "Fully automated subscription management",
      component: "complete"
    }
  ];

  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setSubStep(prev => {
          if (prev >= 3) {
            setCurrentStep(curr => {
              if (curr >= steps.length - 1) {
                setIsPlaying(false);
                return 0;
              }
              return curr + 1;
            });
            return 0;
          }
          return prev + 1;
        });
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, currentStep]);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
      setSubStep(0);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setSubStep(0);
    }
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const renderComponent = () => {
    const step = steps[currentStep];
    
    switch(step.component) {
      case "intro":
        return (
          <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg p-12 text-white">
            <div className="text-center animate-fadeIn">
              <Home className="w-24 h-24 mx-auto mb-6 animate-bounce" />
              <h1 className="text-5xl font-bold mb-4">Subscription Coupon System</h1>
              <p className="text-2xl mb-8">Complete Management Solution</p>
              <div className="grid grid-cols-3 gap-4 mt-8 text-center">
                <div className="bg-white bg-opacity-20 p-4 rounded-lg">
                  <Users className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-sm">Registration</div>
                </div>
                <div className="bg-white bg-opacity-20 p-4 rounded-lg">
                  <Camera className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-sm">QR Scanning</div>
                </div>
                <div className="bg-white bg-opacity-20 p-4 rounded-lg">
                  <BarChart3 className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-sm">Analytics</div>
                </div>
              </div>
            </div>
          </div>
        );

      case "registration":
        return (
          <div className="bg-white rounded-lg p-8 h-full">
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center gap-3 mb-6">
                <Users className="w-8 h-8 text-indigo-600" />
                <h2 className="text-2xl font-bold">User Registration</h2>
              </div>
              
              <div className={`space-y-4 ${subStep >= 1 ? 'opacity-100' : 'opacity-30'} transition-all duration-500`}>
                <div className="border-2 border-indigo-300 rounded-lg p-4">
                  <label className="text-sm font-medium text-gray-700">Name</label>
                  <div className="mt-1 text-lg">Rajesh Kumar</div>
                </div>
                
                <div className="border-2 border-indigo-300 rounded-lg p-4">
                  <label className="text-sm font-medium text-gray-700">Flat Number</label>
                  <div className="mt-1 text-lg">A-101</div>
                </div>
              </div>

              <div className={`mt-6 grid grid-cols-2 gap-4 ${subStep >= 2 ? 'opacity-100' : 'opacity-30'} transition-all duration-500`}>
                <div className="border-2 border-indigo-300 rounded-lg p-4">
                  <label className="text-sm font-medium text-gray-700">Mobile</label>
                  <div className="mt-1">9876543210</div>
                </div>
                <div className="border-2 border-indigo-300 rounded-lg p-4">
                  <label className="text-sm font-medium text-gray-700">WhatsApp</label>
                  <div className="mt-1">9876543210</div>
                </div>
              </div>

              <div className={`mt-6 bg-indigo-50 p-4 rounded-lg ${subStep >= 3 ? 'opacity-100' : 'opacity-30'} transition-all duration-500`}>
                <h3 className="font-semibold mb-3">Family Members by Age</h3>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-white p-3 rounded text-center">
                    <div className="text-2xl font-bold text-green-600">2</div>
                    <div className="text-xs text-gray-600">0-5 years</div>
                  </div>
                  <div className="bg-white p-3 rounded text-center">
                    <div className="text-2xl font-bold text-blue-600">1</div>
                    <div className="text-xs text-gray-600">6-9 years</div>
                  </div>
                  <div className="bg-white p-3 rounded text-center">
                    <div className="text-2xl font-bold text-purple-600">2</div>
                    <div className="text-xs text-gray-600">10+ years</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "plans":
        return (
          <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-lg p-8 h-full">
            <h2 className="text-2xl font-bold text-center mb-8">Choose Your Plan</h2>
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              <div className={`bg-white rounded-xl shadow-lg p-6 border-4 ${subStep >= 1 ? 'border-indigo-500 scale-105' : 'border-gray-200'} transition-all duration-500`}>
                <div className="text-center">
                  <div className="text-4xl font-bold text-indigo-600 mb-2">₹2,001</div>
                  <div className="text-gray-600 mb-4">Basic Plan</div>
                  <div className="space-y-2 text-sm text-left">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Max 4 coupons (5+ yrs)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>FREE coupons for 0-5 yrs</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>WhatsApp delivery</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className={`bg-white rounded-xl shadow-lg p-6 border-4 ${subStep >= 2 ? 'border-green-500 scale-105' : 'border-gray-200'} transition-all duration-500`}>
                <div className="text-center">
                  <div className="text-4xl font-bold text-green-600 mb-2">₹6,501</div>
                  <div className="text-gray-600 mb-4">Premium Plan</div>
                  <div className="space-y-2 text-sm text-left">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>All members get coupons</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>All age categories</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600" />
                      <span>Priority support</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {subStep >= 3 && (
              <div className="text-center mt-6 animate-fadeIn">
                <div className="inline-block bg-green-100 text-green-800 px-6 py-3 rounded-lg font-semibold">
                  ✓ Basic Plan Selected
                </div>
              </div>
            )}
          </div>
        );

      case "payment":
        return (
          <div className="bg-white rounded-lg p-8 h-full">
            <div className="max-w-2xl mx-auto text-center">
              <CreditCard className="w-16 h-16 mx-auto mb-4 text-green-600" />
              <h2 className="text-2xl font-bold mb-6">Payment</h2>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <div className="space-y-2 text-left">
                  <div className="flex justify-between">
                    <span>Flat A-101</span>
                    <span className="font-semibold">Rajesh Kumar</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Members:</span>
                    <span className="font-semibold">5 total</span>
                  </div>
                  <div className="flex justify-between border-t pt-2 text-lg">
                    <span className="font-bold">Amount:</span>
                    <span className="font-bold text-indigo-600">₹2,001</span>
                  </div>
                </div>
              </div>

              <div className={`${subStep >= 1 ? 'scale-100' : 'scale-0'} transition-transform duration-500`}>
                <div className="inline-block bg-white p-6 rounded-lg border-4 border-blue-500 shadow-xl">
                  <svg width="200" height="200" viewBox="0 0 200 200">
                    <rect width="200" height="200" fill="white"/>
                    <rect x="20" y="20" width="60" height="60" fill="black"/>
                    <rect x="30" y="30" width="40" height="40" fill="white"/>
                    <rect x="120" y="20" width="60" height="60" fill="black"/>
                    <rect x="20" y="120" width="60" height="60" fill="black"/>
                    {[...Array(50)].map((_, i) => (
                      <rect key={i} x={90 + (i % 5) * 10} y={90 + Math.floor(i / 5) * 10} width="8" height="8" fill={i % 2 === 0 ? "black" : "white"}/>
                    ))}
                  </svg>
                  <p className="text-sm text-gray-600 mt-2">Scan to Pay</p>
                </div>
              </div>

              {subStep >= 3 && (
                <div className="mt-6 animate-fadeIn">
                  <div className="bg-green-100 text-green-800 px-6 py-3 rounded-lg inline-block font-semibold">
                    <CheckCircle className="inline w-5 h-5 mr-2" />
                    Payment Successful!
                  </div>
                </div>
              )}
            </div>
          </div>
        );

      case "coupons":
        return (
          <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-8 h-full overflow-auto">
            <h2 className="text-2xl font-bold text-center mb-6">Coupons Generated</h2>
            <div className="grid md:grid-cols-3 gap-4 max-w-5xl mx-auto">
              {[
                { id: 1, age: "0-5 years", free: true },
                { id: 2, age: "0-5 years", free: true },
                { id: 3, age: "6-9 years", free: false },
                { id: 4, age: "10+ years", free: false },
                { id: 5, age: "10+ years", free: false }
              ].map((coupon, idx) => (
                <div 
                  key={coupon.id}
                  className={`bg-white rounded-lg p-4 border-2 border-indigo-200 relative ${idx <= subStep ? 'opacity-100 scale-100' : 'opacity-0 scale-0'} transition-all duration-500`}
                  style={{ transitionDelay: `${idx * 100}ms` }}
                >
                  {coupon.free && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full font-semibold">
                      FREE
                    </div>
                  )}
                  <div className="text-xs text-gray-500 mb-1">Coupon #{coupon.id}</div>
                  <div className="font-bold text-lg mb-2">A-101</div>
                  <div className="text-xs text-amber-600 font-medium mb-3">{coupon.age}</div>
                  
                  <div className="bg-gray-100 p-2 rounded">
                    <svg width="100" height="100" viewBox="0 0 100 100" className="mx-auto">
                      <rect width="100" height="100" fill="white"/>
                      <rect x="10" y="10" width="25" height="25" fill="black"/>
                      <rect x="65" y="10" width="25" height="25" fill="black"/>
                      <rect x="10" y="65" width="25" height="25" fill="black"/>
                      {[...Array(16)].map((_, i) => (
                        <rect key={i} x={45 + (i % 4) * 6} y={45 + Math.floor(i / 4) * 6} width="4" height="4" fill={i % 2 === 0 ? "black" : "white"}/>
                      ))}
                    </svg>
                  </div>
                  <div className="text-xs text-center mt-2 font-mono">A101-{coupon.id}ABC</div>
                </div>
              ))}
            </div>
            {subStep >= 5 && (
              <div className="text-center mt-6 animate-fadeIn">
                <div className="bg-green-100 text-green-800 px-6 py-3 rounded-lg inline-block">
                  Total: 5 coupons (2 free + 3 paid)
                </div>
              </div>
            )}
          </div>
        );

      case "whatsapp":
        return (
          <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-lg p-8 h-full">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center gap-3 justify-center mb-8">
                <Send className="w-12 h-12 text-green-600" />
                <h2 className="text-3xl font-bold">WhatsApp Delivery</h2>
              </div>

              <div className="bg-white rounded-lg shadow-xl p-6 mb-6">
                <div className="flex items-center gap-3 mb-4 border-b pb-3">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                    R
                  </div>
                  <div>
                    <div className="font-semibold">Rajesh Kumar</div>
                    <div className="text-xs text-gray-500">+91 9876543210</div>
                  </div>
                </div>

                <div className={`space-y-3 ${subStep >= 1 ? 'opacity-100' : 'opacity-0'} transition-all duration-500`}>
                  <div className="bg-green-100 rounded-lg p-4 max-w-sm">
                    <div className="text-sm">🎫 Your Subscription Coupons</div>
                    <div className="text-xs text-gray-600 mt-2">
                      Hello Rajesh Kumar!<br/>
                      Flat Number: A-101<br/>
                      Plan: ₹2,001<br/>
                      Total Coupons: 5
                    </div>
                  </div>

                  {subStep >= 2 && (
                    <div className="bg-green-100 rounded-lg p-3 max-w-xs animate-slideIn">
                      <div className="text-xs font-mono">
                        Coupon #1 (0-5 years): A101-1ABC<br/>
                        Coupon #2 (0-5 years): A101-2ABC<br/>
                        Coupon #3 (6-9 years): A101-3ABC
                      </div>
                    </div>
                  )}

                  {subStep >= 3 && (
                    <div className="bg-gray-200 rounded-lg p-3 max-w-xs ml-auto text-right animate-slideIn">
                      <div className="text-xs">Thank you! ✓✓</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-lg p-4 text-center">
                  <Send className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-sm font-semibold">Individual Send</div>
                  <div className="text-xs text-gray-500">One coupon at a time</div>
                </div>
                <div className="bg-white rounded-lg p-4 text-center">
                  <Download className="w-8 h-8 mx-auto mb-2 text-purple-600" />
                  <div className="text-sm font-semibold">Bulk Send</div>
                  <div className="text-xs text-gray-500">All coupons together</div>
                </div>
              </div>
            </div>
          </div>
        );

      case "scanning":
        return (
          <div className="bg-gradient-to-br from-blue-900 to-purple-900 rounded-lg p-8 h-full text-white">
            <div className="max-w-3xl mx-auto">
              <div className="flex items-center gap-3 justify-center mb-8">
                <Camera className="w-12 h-12" />
                <h2 className="text-3xl font-bold">QR Code Scanning</h2>
              </div>

              <div className="relative bg-black rounded-lg overflow-hidden" style={{ height: '400px' }}>
                {subStep >= 1 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="relative w-64 h-64">
                      {/* Corner markers */}
                      <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-green-400"></div>
                      <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-green-400"></div>
                      <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-green-400"></div>
                      <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-green-400"></div>
                      
                      {/* Scanning line */}
                      {subStep >= 2 && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-full h-1 bg-green-400 opacity-75 animate-pulse"></div>
                        </div>
                      )}

                      {/* QR code */}
                      {subStep >= 1 && (
                        <div className="absolute inset-0 flex items-center justify-center animate-fadeIn">
                          <svg width="150" height="150" viewBox="0 0 150 150">
                            <rect width="150" height="150" fill="white"/>
                            <rect x="10" y="10" width="40" height="40" fill="black"/>
                            <rect x="100" y="10" width="40" height="40" fill="black"/>
                            <rect x="10" y="100" width="40" height="40" fill="black"/>
                            {[...Array(50)].map((_, i) => (
                              <rect key={i} x={60 + (i % 5) * 8} y={60 + Math.floor(i / 5) * 8} width="6" height="6" fill={i % 2 === 0 ? "black" : "white"}/>
                            ))}
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {subStep >= 3 && (
                  <div className="absolute bottom-6 left-0 right-0 text-center animate-fadeIn">
                    <div className="inline-block bg-green-600 px-6 py-3 rounded-lg font-semibold">
                      <CheckCircle className="inline w-5 h-5 mr-2" />
                      Code Detected: A101-3ABC
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
                  <Video className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-sm">Live Camera</div>
                </div>
                <div className="bg-white bg-opacity-10 rounded-lg p-4 text-center">
                  <CheckCircle className="w-8 h-8 mx-auto mb-2" />
                  <div className="text-sm">Auto Detect</div>
                </div>
              </div>
            </div>
          </div>
        );

      case "validation":
        return (
          <div className="bg-white rounded-lg p-8 h-full">
            <h2 className="text-2xl font-bold text-center mb-6">Coupon Validation</h2>
            
            <div className="max-w-2xl mx-auto">
              {subStep >= 1 && (
                <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6 mb-6 animate-fadeIn">
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle className="w-10 h-10 text-green-600" />
                    <h3 className="text-xl font-bold text-green-800">✅ Valid Coupon</h3>
                  </div>
                  
                  <div className="bg-white rounded-lg p-4 space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Name:</span>
                      <span className="font-semibold">Rajesh Kumar</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Flat:</span>
                      <span className="font-semibold">A-101</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Age Category:</span>
                      <span className="font-semibold">6-9 years</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Plan:</span>
                      <span className="font-semibold text-indigo-600">₹2,001</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Code:</span>
                      <span className="font-mono text-sm">A101-3ABC</span>
                    </div>
                  </div>
                </div>
              )}

              {subStep >= 2 && (
                <div className="bg-gray-50 rounded-lg p-4 mb-4 animate-slideIn">
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Validator Name</label>
                  <input 
                    type="text" 
                    value="Security - Ram"
                    readOnly
                    className="w-full px-4 py-2 border rounded-lg"
                  />
                </div>
              )}

              {subStep >= 3 && (
                <button className="w-full py-4 bg-green-600 text-white rounded-lg font-semibold text-lg hover:bg-green-700 transition-all animate-fadeIn">
                  Redeem Coupon
                </button>
              )}
            </div>
          </div>
        );

      case "analytics":
        return (
          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-8 h-full overflow-auto">
            <div className="flex items-center gap-3 mb-6">
              <BarChart3 className="w-10 h-10 text-indigo-600" />
              <h2 className="text-3xl font-bold">Analytics Dashboard</h2>
            </div>

            <div className="grid md:grid-cols-4 gap-4 mb-6">
              {[
                { label: "Total Subs", value: "47", color: "purple", delay: 0 },
                { label: "Total Coupons", value: "143", color: "blue", delay: 200 },
                { label: "Used", value: "89", color: "green", delay: 400 },
                { label: "Revenue", value: "₹2.1L", color: "indigo", delay: 600 }
              ].map((stat, idx) => (
                <div 
                  key={stat.label}
                  className={`bg-white rounded-lg shadow-lg p-6 ${idx <= subStep ? 'opacity-100 scale-100' : 'opacity-0 scale-0'} transition-all duration-500`}
                  style={{ transitionDelay: `${stat.delay}ms` }}
                >
                  <div className="text-gray-600 text-sm mb-2">{stat.label}</div>
                  <div className={`text-3xl font-bold text-${stat.color}-600`}>{stat.value}</div>
                </div>
              ))}
            </div>

            {subStep >= 3 && (
              <div className="bg-white rounded-lg shadow-lg p-6 animate-fadeIn">
                <h3 className="font-bold mb-4">Usage Rate</h3>
                <div className="relative pt-1">
                  <div className="flex mb-2 items-center justify-between">
                    <span className="text-xs font-semibold text-purple-600">Redemption Progress</span>
                    <span className="text-xs font-semibold text-purple-600">62.2%</span>
                  </div>
                  <div className="overflow-hidden h-4 text-xs flex rounded bg-purple-200">
                    <div 
                      style={{ width: '62%' }}
                      className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-purple-600 transition-all duration-1000"
                    ></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case "complete":
        return (
          <div className="flex flex-col items-center justify-center h-full bg-gradient-to-br from-green-600 to-emerald-600 rounded-lg p-12 text-white">
            <CheckCircle className="w-32 h-32 mb-6 animate-bounce" />
            <h1 className="text-5xl font-bold mb-4">System Complete!</h1>
            <p className="text-2xl mb-8 text-center">End-to-End Automated Solution</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
              <div className="bg-white bg-opacity-20 p-4 rounded-lg text-center">
                <Users className="w-8 h-8 mx-auto mb-2" />
                <div className="text-sm">Registration</div>
              </div>
              <div className="bg-white bg-opacity-20 p-4 rounded-lg text-center">
                <CreditCard className="w-8 h-8 mx-auto mb-2" />
                <div className="text-sm">Payment</div>
              </div>
              <div className="bg-white bg-opacity-20 p-4 rounded-lg text-center">
                <Camera className="w-8 h-8 mx-auto mb-2" />
                <div className="text-sm">Validation</div>
              </div>
              <div className="bg-white bg-opacity-20 p-4 rounded-lg text-center">
                <BarChart3 className="w-8 h-8 mx-auto mb-2" />
                <div className="text-sm">Analytics</div>
              </div>
            </div>

            <div className="mt-12 space-y-2 text-center">
              <div className="text-xl">✅ MySQL Database</div>
              <div className="text-xl">✅ Docker Containerized</div>
              <div className="text-xl">✅ Production Ready</div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 mb-6 text-white">
          <h1 className="text-3xl font-bold mb-2">🎬 System Demo Video</h1>
          <p className="text-blue-100">Interactive walkthrough of the complete subscription system</p>
        </div>

        {/* Main Display */}
        <div className="bg-gray-800 rounded-lg p-2 mb-6">
          <div className="bg-black rounded-lg" style={{ height: '500px' }}>
            {renderComponent()}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-gray-800 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-white text-sm font-medium">
              Step {currentStep + 1} of {steps.length}
            </span>
            <span className="text-gray-400 text-sm">
              {Math.round(((currentStep) / (steps.length - 1)) * 100)}%
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            ></div>
          </div>
          <div className="mt-4 text-white">
            <div className="text-lg font-bold">{steps[currentStep].title}</div>
            <div className="text-gray-400 text-sm">{steps[currentStep].description}</div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={prevStep}
              disabled={currentStep === 0}
              className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              ← Previous
            </button>

            <button
              onClick={togglePlay}
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all flex items-center gap-2 font-semibold"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-5 h-5" />
                  Pause Demo
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  {currentStep === 0 ? 'Start Demo' : 'Resume Demo'}
                </>
              )}
            </button>

            <button
              onClick={nextStep}
              disabled={currentStep === steps.length - 1}
              className="px-6 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Next →
            </button>
          </div>

          <div className="mt-4 text-center text-gray-400 text-sm">
            Click 'Start Demo' for automatic playback or use Previous/Next buttons
          </div>
        </div>

        {/* Feature Summary */}
        <div className="mt-6 bg-gray-800 rounded-lg p-6 text-white">
          <h3 className="text-xl font-bold mb-4">🎯 Complete System Features</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
              <div>
                <div className="font-semibold">User Registration</div>
                <div className="text-sm text-gray-400">Age-based member categorization</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
              <div>
                <div className="font-semibold">Flexible Plans</div>
                <div className="text-sm text-gray-400">Basic & Premium options</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
              <div>
                <div className="font-semibold">QR Code Generation</div>
                <div className="text-sm text-gray-400">Unique codes per member</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
              <div>
                <div className="font-semibold">WhatsApp Integration</div>
                <div className="text-sm text-gray-400">Instant delivery</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
              <div>
                <div className="font-semibold">Live Camera Scanning</div>
                <div className="text-sm text-gray-400">Auto-detect QR codes</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
              <div>
                <div className="font-semibold">Real-time Validation</div>
                <div className="text-sm text-gray-400">Prevent duplicates</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
              <div>
                <div className="font-semibold">Analytics Dashboard</div>
                <div className="text-sm text-gray-400">Track usage & revenue</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
              <div>
                <div className="font-semibold">Docker Deployment</div>
                <div className="text-sm text-gray-400">One-command setup</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideIn {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-in;
        }
        .animate-slideIn {
          animation: slideIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}
