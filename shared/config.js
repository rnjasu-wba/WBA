/**
 * WBA Subscription System - Configuration
 * Centralized configuration for pricing, menu options, and system settings
 */

const CONFIG = {
    // Pricing Configuration
    pricing: {
        // Base subscription plans
        regularPlan: 2001,
        wbaMemberPlan: 6501,
        
        // Coupon charges
        couponCharge: {
            enabled: true,              // Set to false to disable all coupon charges
            perCoupon: 250,            // Amount per coupon (₹350 default)
            applyToExtraMembers: true, // Charge for extra members beyond Regular plan limit
            applyToGuests: true        // Charge for additional guests
        },
        
        // Regular plan limits
        regularPlanLimits: {
            includedMembers: 4,        // Number of family members included in Regular plan
            countAge0to5: false        // Whether to count 0-5 age group towards limit
        },
        
        // Free coupon rules
        freeCoupons: {
            age0to5: true              // Age 0-5 always FREE
        }
    },
    
    // Menu Configuration
    menu: {
        // Food preference options
        preferences: {
            vegetarian: {
                enabled: true,          // Always show Veg option
                label: 'Vegetarian',
                icon: '🥗',
                value: 'veg'
            },
            nonVegetarian: {
                enabled: true,          // Set to false to disable Non-Veg option
                label: 'Non-Vegetarian',
                icon: '🍗',
                value: 'non-veg'
            }
        },
        
        // Force all users to single option
        forceSingleOption: true,      // If true, all users get same food preference
        defaultPreference: 'veg'       // Used when forceSingleOption is true
    },
    
    // Age Group Configuration
    ageGroups: {
        group1: { min: 0, max: 5, label: '0-5 years', enabled: true },
        group2: { min: 6, max: 9, label: '6-9 years', enabled: true },
        group3: { min: 10, max: 100, label: '10+ years', enabled: true }
    },
    
    // System Settings
    system: {
        upiId: 'wba@okaxis',           // Your UPI ID
        merchantName: 'Webcity Bengali Association',
        whatsappEnabled: false,        // Enable/disable WhatsApp delivery
        sessionTimeout: 30,            // Minutes
        maxRegistrationsPerDay: 1000   // Rate limit
    },
    
    // UI Labels
    labels: {
        regularPlanDescription: 'Food coupons for upto 4 family members',
        wbaMemberDescription: 'Unlimited family members + 1-year membership',
        couponChargeNote: '₹250/person for members beyond 4',
        guestChargeNote: '₹250 per additional guest',
        freeCouponNote: 'Age 0-5: FREE coupons (no charges)'
    }
};

// Export for Node.js (backend)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}

// Export for browser (frontend)
if (typeof window !== 'undefined') {
    window.WBA_CONFIG = CONFIG;
}
