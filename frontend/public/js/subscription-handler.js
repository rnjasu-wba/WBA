/**
 * WBA Subscription Handler
 * Handles form submission, payment processing, and WhatsApp coupon delivery
 */

const API_BASE = 'http://localhost:4000';

// Razorpay configuration (TEST MODE)
const RAZORPAY_KEY = 'rzp_test_1234567890'; // Replace with your actual Razorpay key

// Food preference tracking
let foodPreferences = {
    family: { '0_5': [], '6_9': [], '10Plus': [] },
    guests: { '0_5': [], '6_9': [], '10Plus': [] }
};

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    updatePricing();
});

// Copy mobile to WhatsApp
function copySameAsMobile() {
    const checkbox = document.getElementById('sameAsMobile');
    const mobile = document.getElementById('mobile');
    const whatsapp = document.getElementById('whatsapp');
    
    if (checkbox.checked) {
        whatsapp.value = mobile.value;
    }
}

// Auto-copy when typing if checkbox is checked
document.getElementById('mobile')?.addEventListener('input', function() {
    const checkbox = document.getElementById('sameAsMobile');
    if (checkbox && checkbox.checked) {
        document.getElementById('whatsapp').value = this.value;
    }
});

// Update food preferences for family members
function updateFoodPreferences(ageGroup) {
    const count = parseInt(document.getElementById(`members${ageGroup}`).value) || 0;
    const container = document.getElementById(`food_${ageGroup}`);
    
    if (count === 0) {
        container.classList.add('hidden');
        foodPreferences.family[ageGroup] = [];
    } else {
        container.classList.remove('hidden');
        container.innerHTML = '';
        
        for (let i = 0; i < count; i++) {
            const div = document.createElement('div');
            div.className = 'flex items-center gap-4 bg-gray-50 p-3 rounded';
            div.innerHTML = `
                <span class="text-sm font-medium text-gray-700 flex-shrink-0">Member ${i + 1}:</span>
                <label class="flex items-center cursor-pointer">
                    <input type="radio" name="food_family_${ageGroup}_${i}" value="veg" checked
                        onchange="updateFoodPref('family', '${ageGroup}', ${i}, 'veg')"
                        class="w-4 h-4 text-green-600 border-gray-300">
                    <span class="ml-2 text-sm">🥗 Veg</span>
                </label>
                <label class="flex items-center cursor-pointer">
                    <input type="radio" name="food_family_${ageGroup}_${i}" value="non-veg"
                        onchange="updateFoodPref('family', '${ageGroup}', ${i}, 'non-veg')"
                        class="w-4 h-4 text-red-600 border-gray-300">
                    <span class="ml-2 text-sm">🍗 Non-Veg</span>
                </label>
            `;
            container.appendChild(div);
            
            // Initialize with veg
            if (!foodPreferences.family[ageGroup][i]) {
                foodPreferences.family[ageGroup][i] = 'veg';
            }
        }
    }
    
    updatePricing();
}

// Update food preferences for guests
function updateGuestFoodPreferences(ageGroup) {
    const count = parseInt(document.getElementById(`guests${ageGroup}`).value) || 0;
    const container = document.getElementById(`guestFood_${ageGroup}`);
    
    if (count === 0) {
        container.classList.add('hidden');
        foodPreferences.guests[ageGroup] = [];
    } else {
        container.classList.remove('hidden');
        container.innerHTML = '';
        
        for (let i = 0; i < count; i++) {
            const div = document.createElement('div');
            div.className = 'flex items-center gap-4 bg-gray-50 p-3 rounded';
            div.innerHTML = `
                <span class="text-sm font-medium text-gray-700 flex-shrink-0">Guest ${i + 1}:</span>
                <label class="flex items-center cursor-pointer">
                    <input type="radio" name="food_guest_${ageGroup}_${i}" value="veg" checked
                        onchange="updateFoodPref('guests', '${ageGroup}', ${i}, 'veg')"
                        class="w-4 h-4 text-green-600 border-gray-300">
                    <span class="ml-2 text-sm">🥗 Veg</span>
                </label>
                <label class="flex items-center cursor-pointer">
                    <input type="radio" name="food_guest_${ageGroup}_${i}" value="non-veg"
                        onchange="updateFoodPref('guests', '${ageGroup}', ${i}, 'non-veg')"
                        class="w-4 h-4 text-red-600 border-gray-300">
                    <span class="ml-2 text-sm">🍗 Non-Veg</span>
                </label>
            `;
            container.appendChild(div);
            
            // Initialize with veg
            if (!foodPreferences.guests[ageGroup][i]) {
                foodPreferences.guests[ageGroup][i] = 'veg';
            }
        }
    }
    
    updatePricing();
}

// Update food preference selection
function updateFoodPref(type, ageGroup, index, value) {
    foodPreferences[type][ageGroup][index] = value;
}

// Update pricing summary
function updatePricing() {
    const planRadio = document.querySelector('input[name="subscription"]:checked');
    const basePlanPrice = planRadio ? parseInt(planRadio.value) : 0;
    const isRegular = planRadio && planRadio.value === '2001';
    
    // Count members by age group
    const members0_5 = parseInt(document.getElementById('members0_5')?.value) || 0;
    const members6_9 = parseInt(document.getElementById('members6_9')?.value) || 0;
    const members10Plus = parseInt(document.getElementById('members10Plus')?.value) || 0;
    
    // Count guests
    const guests0_5 = parseInt(document.getElementById('guests0_5')?.value) || 0;
    const guests6_9 = parseInt(document.getElementById('guests6_9')?.value) || 0;
    const guests10Plus = parseInt(document.getElementById('guests10Plus')?.value) || 0;
    
    // Calculate countable family members (excluding 0-5 for Regular plan limit)
    const countableFamilyMembers = members6_9 + members10Plus;
    const totalFamilyMembers = members0_5 + members6_9 + members10Plus;
    const totalGuests = guests0_5 + guests6_9 + guests10Plus;
    const totalCoupons = totalFamilyMembers + totalGuests;
    
    // Calculate FREE coupons (0-5 age)
    const freeCoupons = members0_5 + guests0_5;
    const paidCoupons = totalCoupons - freeCoupons;
    
    // Validation for Regular plan
    let extraCharges = 0;
    let validationMessage = '';
    
    if (isRegular) {
        // Regular plan: Max 4 family members (excluding 0-5 age)
        if (countableFamilyMembers > 4) {
            const extraMembers = countableFamilyMembers - 4;
            extraCharges = extraMembers * 350;
            validationMessage = `⚠️ Regular plan includes 4 family members only (excluding 0-5 age). ${extraMembers} extra member(s) @ ₹350 each = ₹${extraCharges.toLocaleString()}`;
        }
    }
    
    // Guest charges: ₹350 per guest (excluding 0-5 age)
    const chargeableGuests = guests6_9 + guests10Plus; // 0-5 age guests are FREE
    const guestCharges = chargeableGuests * 350;
    
    // Total amount
    const totalAmount = basePlanPrice + extraCharges + guestCharges;
    
    // Update basic info
    document.getElementById('planPrice').textContent = `₹${basePlanPrice.toLocaleString()}`;
    document.getElementById('totalMembers').textContent = totalFamilyMembers;
    document.getElementById('totalGuests').textContent = totalGuests;
    document.getElementById('totalCoupons').textContent = totalCoupons;
    
    // Build detailed breakdown
    let breakdownHTML = '';
    
    // Base plan details
    if (isRegular) {
        breakdownHTML += `
            <div class="flex justify-between text-sm text-gray-600">
                <span>• Includes 4 family members (6+ age)</span>
                <span>Included</span>
            </div>
        `;
    } else {
        breakdownHTML += `
            <div class="flex justify-between text-sm text-gray-600">
                <span>• Unlimited family members</span>
                <span>Included</span>
            </div>
        `;
    }
    
    // Extra family member charges
    if (extraCharges > 0) {
        const extraCount = countableFamilyMembers - 4;
        breakdownHTML += `
            <div class="flex justify-between text-orange-700 font-semibold">
                <span>• Extra family members (${extraCount} × ₹350)</span>
                <span>+₹${extraCharges.toLocaleString()}</span>
            </div>
        `;
    }
    
    // Guest charges breakdown
    if (chargeableGuests > 0) {
        breakdownHTML += `
            <div class="flex justify-between text-blue-700 font-semibold">
                <span>• Additional guests (${chargeableGuests} × ₹350)</span>
                <span>+₹${guestCharges.toLocaleString()}</span>
            </div>
        `;
    }
    
    // Free coupons
    if (freeCoupons > 0) {
        breakdownHTML += `
            <div class="flex justify-between text-green-700 font-semibold">
                <span>• Age 0-5 coupons (${freeCoupons} FREE)</span>
                <span>₹0</span>
            </div>
        `;
    }
    
    // Coupon summary
    breakdownHTML += `
        <div class="mt-3 pt-3 border-t border-gray-300">
            <div class="flex justify-between text-sm font-medium text-gray-700">
                <span>Total Coupons:</span>
                <span>${totalCoupons} coupons</span>
            </div>
            <div class="flex justify-between text-xs text-gray-500 mt-1">
                <span>• Paid coupons (6+ age):</span>
                <span>${paidCoupons} coupons</span>
            </div>
            <div class="flex justify-between text-xs text-green-600 mt-1">
                <span>• FREE coupons (0-5 age):</span>
                <span>${freeCoupons} coupons</span>
            </div>
        </div>
    `;
    
    // Insert breakdown
    const breakdownContainer = document.getElementById('chargesBreakdown');
    if (breakdownContainer) {
        breakdownContainer.innerHTML = breakdownHTML;
    }
    
    // Show validation message
    const validationContainer = document.getElementById('validationMessage');
    if (validationContainer) {
        if (validationMessage) {
            validationContainer.innerHTML = `
                <div class="bg-orange-50 border-l-4 border-orange-400 p-3 text-sm">
                    <p class="font-semibold text-orange-800">${validationMessage}</p>
                </div>
            `;
        } else {
            validationContainer.innerHTML = '';
        }
    }
    
    // Update total with emphasis
    const totalAmountEl = document.getElementById('totalAmount');
    if (totalAmountEl) {
        totalAmountEl.textContent = `₹${totalAmount.toLocaleString()}`;
        // Add visual emphasis if there are extra charges
        if (extraCharges > 0 || guestCharges > 0) {
            totalAmountEl.className = 'text-purple-900 font-bold';
        }
    }
    
    // Store for validation
    window.calculatedTotal = totalAmount;
    window.guestCharges = guestCharges;
    window.extraCharges = extraCharges;
}

// Handle form submission
async function handleSubmit(event) {
    event.preventDefault();

    // Show loading state
    document.getElementById('loadingState').classList.remove('hidden');
    document.getElementById('submitBtn').disabled = true;
    document.getElementById('errorMessage').classList.add('hidden');

    // Collect form data
    const formData = collectFormData();
    
    // Validate
    if (!validateFormData(formData)) {
        document.getElementById('loadingState').classList.add('hidden');
        document.getElementById('submitBtn').disabled = false;
        return;
    }

    try {
        // Step 1: Create order on backend
        const orderResponse = await fetch(`${API_BASE}/api/payment/create-order`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                amount: formData.totalAmount || parseInt(formData.subscription),
                currency: 'INR',
                receipt: `WBA_${Date.now()}`,
                notes: {
                    name: formData.name,
                    flatNumber: formData.flatNumber,
                    mobile: formData.mobile,
                    basePlan: formData.subscription,
                    guestCharges: formData.guestCharges,
                    extraCharges: formData.extraCharges
                }
            })
        });

        const orderData = await orderResponse.json();
        
        if (!orderData.success) {
            throw new Error('Failed to create payment order');
        }

        // Step 2: Open Razorpay checkout
        openRazorpayCheckout(orderData.order, formData);

    } catch (error) {
        console.error('Error:', error);
        showError(error.message || 'Failed to process payment. Please try again.');
        document.getElementById('loadingState').classList.add('hidden');
        document.getElementById('submitBtn').disabled = false;
    }
}

// Open Razorpay payment gateway
function openRazorpayCheckout(order, formData) {
    const options = {
        key: RAZORPAY_KEY,
        amount: order.amount,
        currency: order.currency,
        name: 'Webcity Bengali Association',
        description: 'Durga Puja 2026 - Registration',
        image: '/wba-logo.png',
        order_id: order.id,
        handler: function (response) {
            // Payment successful
            handlePaymentSuccess(response, formData);
        },
        prefill: {
            name: formData.name,
            contact: formData.mobile,
            email: ''
        },
        config: {
            display: {
                blocks: {
                    banks: {
                        name: 'Pay using NetBanking',
                        instruments: [
                            {
                                method: 'netbanking'
                            }
                        ]
                    },
                    upi: {
                        name: 'Pay using UPI',
                        instruments: [
                            {
                                method: 'upi'
                            }
                        ]
                    }
                },
                sequence: ['block.upi', 'block.banks'],
                preferences: {
                    show_default_blocks: false
                }
            }
        },
        theme: {
            color: '#7c3aed'
        },
        modal: {
            ondismiss: function() {
                // Payment cancelled
                document.getElementById('loadingState').classList.add('hidden');
                document.getElementById('submitBtn').disabled = false;
                showError('Payment cancelled. Please try again.');
            }
        }
    };

    const rzp = new Razorpay(options);
    rzp.open();
}

// Handle successful payment
async function handlePaymentSuccess(paymentResponse, formData) {
    try {
        // Verify payment and create subscription
        const response = await fetch(`${API_BASE}/api/subscriptions/with-payment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...formData,
                paymentId: paymentResponse.razorpay_payment_id,
                orderId: paymentResponse.razorpay_order_id,
                signature: paymentResponse.razorpay_signature
            })
        });

        const result = await response.json();

        if (result.success) {
            // Hide form, show success
            document.getElementById('registrationForm').classList.add('hidden');
            document.getElementById('successMessage').classList.remove('hidden');
            window.scrollTo(0, 0);
            
            // Send WhatsApp message
            sendWhatsAppCoupons(formData.whatsapp, result.coupons);
        } else {
            throw new Error(result.message || 'Registration failed');
        }
    } catch (error) {
        console.error('Error:', error);
        showError('Payment successful but registration failed. Please contact support with Payment ID: ' + paymentResponse.razorpay_payment_id);
    } finally {
        document.getElementById('loadingState').classList.add('hidden');
        document.getElementById('submitBtn').disabled = false;
    }
}

// Send coupons via WhatsApp
async function sendWhatsAppCoupons(whatsappNumber, coupons) {
    try {
        await fetch(`${API_BASE}/api/whatsapp/send-coupons`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                to: whatsappNumber,
                coupons: coupons
            })
        });
    } catch (error) {
        console.error('WhatsApp send error:', error);
        // Don't show error to user - they already got success message
    }
}

// Collect form data
function collectFormData() {
    const coupons = [];
    
    // Add family member coupons
    ['0_5', '6_9', '10Plus'].forEach(age => {
        const ageLabel = age === '0_5' ? '0-5 years' : age === '6_9' ? '6-9 years' : '10+ years';
        const count = parseInt(document.getElementById(`members${age}`).value) || 0;
        
        for (let i = 0; i < count; i++) {
            coupons.push({
                ageCategory: ageLabel,
                guestType: document.querySelector('input[name="subscription"]:checked').value === '6501' ? 'wba_member' : 'regular',
                foodPreference: foodPreferences.family[age][i] || 'veg',
                isFree: age === '0_5'
            });
        }
    });
    
    // Add guest coupons
    ['0_5', '6_9', '10Plus'].forEach(age => {
        const ageLabel = age === '0_5' ? '0-5 years' : age === '6_9' ? '6-9 years' : '10+ years';
        const count = parseInt(document.getElementById(`guests${age}`).value) || 0;
        
        for (let i = 0; i < count; i++) {
            coupons.push({
                ageCategory: ageLabel,
                guestType: 'additional_guest',
                foodPreference: foodPreferences.guests[age][i] || 'veg',
                isFree: age === '0_5'
            });
        }
    });

    const basePlanAmount = parseInt(document.querySelector('input[name="subscription"]:checked').value);
    const totalAmount = window.calculatedTotal || basePlanAmount;
    const guestCharges = window.guestCharges || 0;
    const extraCharges = window.extraCharges || 0;

    return {
        name: document.getElementById('name').value,
        flatNumber: document.getElementById('flatNumber').value,
        mobile: document.getElementById('mobile').value,
        whatsapp: document.getElementById('whatsapp').value,
        members0_5: parseInt(document.getElementById('members0_5').value) || 0,
        members6_9: parseInt(document.getElementById('members6_9').value) || 0,
        members10Plus: parseInt(document.getElementById('members10Plus').value) || 0,
        subscription: basePlanAmount.toString(),
        totalAmount: totalAmount,
        guestCharges: guestCharges,
        extraCharges: extraCharges,
        additionalGuests0_5: parseInt(document.getElementById('guests0_5').value) || 0,
        additionalGuests6_9: parseInt(document.getElementById('guests6_9').value) || 0,
        additionalGuests10Plus: parseInt(document.getElementById('guests10Plus').value) || 0,
        familyFood0_5: foodPreferences.family['0_5'],
        familyFood6_9: foodPreferences.family['6_9'],
        familyFood10Plus: foodPreferences.family['10Plus'],
        guestFood0_5: foodPreferences.guests['0_5'],
        guestFood6_9: foodPreferences.guests['6_9'],
        guestFood10Plus: foodPreferences.guests['10Plus'],
        coupons: coupons,
        foodPreferences: {
            familyFood0_5: foodPreferences.family['0_5'],
            familyFood6_9: foodPreferences.family['6_9'],
            familyFood10Plus: foodPreferences.family['10Plus'],
            guestFood0_5: foodPreferences.guests['0_5'],
            guestFood6_9: foodPreferences.guests['6_9'],
            guestFood10Plus: foodPreferences.guests['10Plus']
        }
    };
}

// Validate form data
function validateFormData(formData) {
    // Check if at least one person is selected
    const totalPeople = formData.members0_5 + formData.members6_9 + formData.members10Plus + 
                        formData.additionalGuests0_5 + formData.additionalGuests6_9 + formData.additionalGuests10Plus;
    
    if (totalPeople === 0) {
        showError('Please add at least one family member or guest.');
        return false;
    }
    
    return true;
}

// Show error message
function showError(message) {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.textContent = '❌ ' + message;
    errorDiv.classList.remove('hidden');
    window.scrollTo({ top: errorDiv.offsetTop - 100, behavior: 'smooth' });
}

// Make functions globally available
window.copySameAsMobile = copySameAsMobile;
window.updateFoodPreferences = updateFoodPreferences;
window.updateGuestFoodPreferences = updateGuestFoodPreferences;
window.updateFoodPref = updateFoodPref;
window.updatePricing = updatePricing;
window.handleSubmit = handleSubmit;
