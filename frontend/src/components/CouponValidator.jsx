import React, { useState, useEffect, useRef } from 'react';
import { Camera, CheckCircle, XCircle, AlertCircle, Search, BarChart3, Clock, User, X, Video, VideoOff } from 'lucide-react';

export default function CouponValidator() {
  const [mode, setMode] = useState('scan'); // 'scan', 'stats', 'history'
  const [couponCode, setCouponCode] = useState('');
  const [validationResult, setValidationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [usedBy, setUsedBy] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const scanIntervalRef = useRef(null);

  // Fetch statistics
  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/stats');
      const data = await response.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Fetch recent activity
  const fetchRecentActivity = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/activity/recent?limit=10');
      const data = await response.json();
      if (data.success) {
        setRecentActivity(data.activity);
      }
    } catch (error) {
      console.error('Error fetching activity:', error);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (mode === 'history') {
      fetchRecentActivity();
    }
  }, [mode]);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Start camera for QR scanning
  const startCamera = async () => {
    try {
      setCameraError(null);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setIsCameraActive(true);
        
        // Start scanning
        scanIntervalRef.current = setInterval(scanQRCode, 500);
      }
    } catch (error) {
      console.error('Camera error:', error);
      setCameraError('Unable to access camera. Please check permissions.');
      setIsCameraActive(false);
    }
  };

  // Stop camera
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    
    if (scanIntervalRef.current) {
      clearInterval(scanIntervalRef.current);
      scanIntervalRef.current = null;
    }
    
    setIsCameraActive(false);
  };

  // Scan QR code from video stream
  const scanQRCode = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imageData.data, imageData.width, imageData.height);
      
      if (code) {
        setCouponCode(code.data);
        stopCamera();
        // Auto-validate after scanning
        setTimeout(() => {
          validateCoupon(code.data);
        }, 100);
      }
    }
  };

  // Validate coupon
  const validateCoupon = async (scannedCode = null) => {
    const codeToValidate = scannedCode || couponCode;
    
    if (!codeToValidate.trim()) {
      setValidationResult({
        success: false,
        message: 'Please enter a coupon code or scan QR code'
      });
      return;
    }

    setLoading(true);
    setValidationResult(null);

    try {
      const response = await fetch('http://localhost:4000/api/coupons/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ couponCode: codeToValidate.trim() })
      });

      const data = await response.json();
      setValidationResult(data);
      
    } catch (error) {
      setValidationResult({
        success: false,
        message: 'Error connecting to server. Please check your connection.'
      });
    } finally {
      setLoading(false);
    }
  };

  // Redeem coupon
  const redeemCoupon = async () => {
    if (!usedBy.trim()) {
      alert('Please enter your name');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:4000/api/coupons/redeem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          couponCode: couponCode.trim(),
          usedBy: usedBy.trim()
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setValidationResult({
          success: true,
          valid: false,
          message: 'Coupon redeemed successfully! ✅',
          redeemed: true
        });
        setCouponCode('');
        setUsedBy('');
        fetchStats();
      } else {
        alert(data.message);
      }
      
    } catch (error) {
      alert('Error redeeming coupon. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      validateCoupon();
    }
  };

  const resetScan = () => {
    setCouponCode('');
    setValidationResult(null);
    setUsedBy('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100 p-4">
      {/* QR Scanner Library */}
      <script src="https://unpkg.com/jsqr@1.4.0/dist/jsQR.js"></script>
      
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h1 className="text-3xl font-bold text-purple-900 flex items-center gap-3">
            <Camera className="w-8 h-8" />
            Coupon Validation System
          </h1>
          <p className="text-gray-600 mt-2">Scan QR code or enter coupon code manually</p>
        </div>

        {/* Mode Selector */}
        <div className="bg-white rounded-lg shadow-lg p-4 mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => {
                setMode('scan');
                stopCamera();
              }}
              className={`flex-1 px-6 py-3 rounded-lg transition-all flex items-center justify-center gap-2 ${
                mode === 'scan' 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Camera className="w-5 h-5" />
              Scan Coupon
            </button>
            <button
              onClick={() => {
                setMode('stats');
                stopCamera();
              }}
              className={`flex-1 px-6 py-3 rounded-lg transition-all flex items-center justify-center gap-2 ${
                mode === 'stats' 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <BarChart3 className="w-5 h-5" />
              Statistics
            </button>
            <button
              onClick={() => {
                setMode('history');
                stopCamera();
              }}
              className={`flex-1 px-6 py-3 rounded-lg transition-all flex items-center justify-center gap-2 ${
                mode === 'history' 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Clock className="w-5 h-5" />
              Activity Log
            </button>
          </div>
        </div>

        {/* Scan Mode */}
        {mode === 'scan' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Validate Coupon</h2>
            
            {/* Camera Scanner Section */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-700">QR Code Scanner</h3>
                {!isCameraActive ? (
                  <button
                    onClick={startCamera}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all flex items-center gap-2"
                  >
                    <Video className="w-5 h-5" />
                    Start Camera
                  </button>
                ) : (
                  <button
                    onClick={stopCamera}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all flex items-center gap-2"
                  >
                    <VideoOff className="w-5 h-5" />
                    Stop Camera
                  </button>
                )}
              </div>
              
              {cameraError && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                  <p className="text-red-700">{cameraError}</p>
                </div>
              )}
              
              {isCameraActive && (
                <div className="relative bg-black rounded-lg overflow-hidden">
                  <video 
                    ref={videoRef}
                    className="w-full max-h-96 object-contain"
                    playsInline
                  />
                  <canvas ref={canvasRef} className="hidden" />
                  <div className="absolute inset-0 border-4 border-blue-500 pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-4 border-green-400"></div>
                  </div>
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                    <p className="text-white bg-black bg-opacity-50 inline-block px-4 py-2 rounded">
                      Position QR code within the frame
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Manual Entry Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-1 border-t border-gray-300"></div>
                <span className="text-gray-500 text-sm">OR ENTER MANUALLY</span>
                <div className="flex-1 border-t border-gray-300"></div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Coupon Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    onKeyPress={handleKeyPress}
                    className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-lg font-mono"
                    placeholder="Scan or enter coupon code"
                    disabled={loading || isCameraActive}
                  />
                  <button
                    onClick={() => validateCoupon()}
                    disabled={loading || isCameraActive}
                    className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all disabled:opacity-50 flex items-center gap-2"
                  >
                    <Search className="w-5 h-5" />
                    {loading ? 'Checking...' : 'Validate'}
                  </button>
                </div>
              </div>

              {/* Validation Result */}
              {validationResult && (
                <div className="mt-6">
                  {validationResult.redeemed && (
                    <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6 text-center">
                      <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                      <h3 className="text-2xl font-bold text-green-800 mb-2">
                        Coupon Redeemed!
                      </h3>
                      <p className="text-green-700">{validationResult.message}</p>
                      <button
                        onClick={resetScan}
                        className="mt-4 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                      >
                        Scan Next Coupon
                      </button>
                    </div>
                  )}

                  {!validationResult.redeemed && validationResult.valid && (
                    <div className="bg-green-50 border-2 border-green-500 rounded-lg p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <CheckCircle className="w-8 h-8 text-green-600" />
                        <h3 className="text-xl font-bold text-green-800">Valid Coupon</h3>
                      </div>
                      
                      {validationResult.coupon.subscription_amount === '6501' && (
                        <div className="bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-300 rounded-lg p-4 mb-4">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-2xl">🏛️</span>
                            <div>
                              <div className="font-bold text-amber-800">Webcity Bengali Association</div>
                              <div className="text-xs text-amber-700">Annual Member</div>
                            </div>
                          </div>
                          <div className="text-xs text-amber-700 mt-2 grid grid-cols-2 gap-1">
                            <div>✓ Saraswati Puja</div>
                            <div>✓ Bijoya Sammilani</div>
                            <div>✓ Cultural Events</div>
                            <div>✓ Member Benefits</div>
                          </div>
                        </div>
                      )}
                      
                      <div className="bg-white rounded-lg p-4 space-y-2 mb-4">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Name:</span>
                          <span className="font-semibold">{validationResult.coupon.subscriber_name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Flat Number:</span>
                          <span className="font-semibold">{validationResult.coupon.flat_number}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Age Category:</span>
                          <span className="font-semibold">{validationResult.coupon.age_category}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Plan:</span>
                          <span className="font-semibold">₹{validationResult.coupon.subscription_amount}</span>
                        </div>
                        {validationResult.coupon.is_complimentary && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Type:</span>
                            <span className="font-semibold text-green-600">Complimentary</span>
                          </div>
                        )}
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Your Name (Validator)
                        </label>
                        <input
                          type="text"
                          value={usedBy}
                          onChange={(e) => setUsedBy(e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                          placeholder="Enter your name"
                        />
                      </div>

                      <button
                        onClick={redeemCoupon}
                        disabled={loading}
                        className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all disabled:opacity-50"
                      >
                        {loading ? 'Redeeming...' : 'Redeem Coupon'}
                      </button>
                    </div>
                  )}

                  {!validationResult.redeemed && !validationResult.valid && validationResult.success && (
                    <div className="bg-red-50 border-2 border-red-500 rounded-lg p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <XCircle className="w-8 h-8 text-red-600" />
                        <h3 className="text-xl font-bold text-red-800">
                          {validationResult.message}
                        </h3>
                      </div>
                      
                      {validationResult.coupon && (
                        <div className="bg-white rounded-lg p-4 space-y-2">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Used At:</span>
                            <span className="font-semibold">
                              {new Date(validationResult.usedAt).toLocaleString()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Used By:</span>
                            <span className="font-semibold">{validationResult.usedBy}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Flat:</span>
                            <span className="font-semibold">{validationResult.coupon.flat_number}</span>
                          </div>
                        </div>
                      )}
                      
                      <button
                        onClick={resetScan}
                        className="mt-4 w-full px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                      >
                        Scan Next Coupon
                      </button>
                    </div>
                  )}

                  {!validationResult.success && (
                    <div className="bg-gray-50 border-2 border-gray-300 rounded-lg p-6">
                      <div className="flex items-center gap-3">
                        <AlertCircle className="w-8 h-8 text-gray-600" />
                        <h3 className="text-xl font-bold text-gray-800">
                          {validationResult.message}
                        </h3>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Statistics Mode */}
        {mode === 'stats' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="text-gray-600 text-sm mb-2">Total Subscriptions</div>
                <div className="text-3xl font-bold text-purple-600">{stats.totalSubscriptions}</div>
              </div>
              
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="text-gray-600 text-sm mb-2">Total Coupons</div>
                <div className="text-3xl font-bold text-blue-600">{stats.totalCoupons}</div>
              </div>
              
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="text-gray-600 text-sm mb-2">Used Coupons</div>
                <div className="text-3xl font-bold text-green-600">{stats.usedCoupons}</div>
              </div>
              
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="text-gray-600 text-sm mb-2">Unused Coupons</div>
                <div className="text-3xl font-bold text-orange-600">{stats.unusedCoupons}</div>
              </div>
              
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="text-gray-600 text-sm mb-2">Complimentary</div>
                <div className="text-3xl font-bold text-teal-600">{stats.complimentaryCoupons}</div>
              </div>
              
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="text-gray-600 text-sm mb-2">Total Revenue</div>
                <div className="text-3xl font-bold text-indigo-600">₹{stats.totalRevenue.toLocaleString()}</div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Usage Rate</h3>
              <div className="relative pt-1">
                <div className="flex mb-2 items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold inline-block text-purple-600">
                      Redemption Progress
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-semibold inline-block text-purple-600">
                      {stats.totalCoupons > 0 ? ((stats.usedCoupons / stats.totalCoupons) * 100).toFixed(1) : 0}%
                    </span>
                  </div>
                </div>
                <div className="overflow-hidden h-4 mb-4 text-xs flex rounded bg-purple-200">
                  <div 
                    style={{ width: `${stats.totalCoupons > 0 ? (stats.usedCoupons / stats.totalCoupons) * 100 : 0}%` }}
                    className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-purple-600 transition-all duration-500"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Activity Log Mode */}
        {mode === 'history' && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">Recent Activity</h2>
              <button
                onClick={fetchRecentActivity}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
              >
                Refresh
              </button>
            </div>
            
            <div className="space-y-3">
              {recentActivity.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No activity recorded yet</p>
              ) : (
                recentActivity.map((activity) => (
                  <div key={activity.id} className="border-l-4 border-purple-500 bg-gray-50 p-4 rounded-r-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-mono text-sm text-gray-600">{activity.coupon_code}</div>
                        <div className="font-semibold text-gray-800">{activity.action}</div>
                        {activity.action_by && (
                          <div className="text-sm text-gray-600 flex items-center gap-1 mt-1">
                            <User className="w-4 h-4" />
                            {activity.action_by}
                          </div>
                        )}
                      </div>
                      <div className="text-sm text-gray-500">
                        {new Date(activity.action_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
