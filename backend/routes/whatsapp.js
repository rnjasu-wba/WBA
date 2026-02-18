import express from 'express';
import axios from 'axios';

const router = express.Router();

// WhatsApp Business API configuration
const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL || 'https://graph.facebook.com/v18.0';
const WHATSAPP_TOKEN = process.env.WHATSAPP_TOKEN || '';
const WHATSAPP_PHONE_ID = process.env.WHATSAPP_PHONE_ID || '';

/**
 * Send Coupons via WhatsApp
 * POST /api/whatsapp/send-coupons
 */
router.post('/send-coupons', async (req, res) => {
    try {
        const { to, coupons } = req.body;

        if (!to || !coupons || coupons.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Invalid request: phone number and coupons required'
            });
        }

        // Format phone number (remove leading 0, add country code)
        const phoneNumber = formatPhoneNumber(to);

        // Generate message
        const message = generateCouponMessage(coupons);

        // Send via WhatsApp
        if (WHATSAPP_TOKEN && WHATSAPP_PHONE_ID) {
            await sendWhatsAppMessage(phoneNumber, message);
        } else {
            // Development mode: just log
            console.log('📱 WhatsApp Message (DEV MODE):');
            console.log('To:', phoneNumber);
            console.log('Message:', message);
        }

        res.json({
            success: true,
            message: 'Coupons sent successfully',
            to: phoneNumber,
            couponCount: coupons.length
        });

    } catch (error) {
        console.error('WhatsApp send error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send coupons',
            error: error.message
        });
    }
});

/**
 * Send Custom Message
 * POST /api/whatsapp/send-message
 */
router.post('/send-message', async (req, res) => {
    try {
        const { to, message } = req.body;

        if (!to || !message) {
            return res.status(400).json({
                success: false,
                message: 'Phone number and message required'
            });
        }

        const phoneNumber = formatPhoneNumber(to);

        if (WHATSAPP_TOKEN && WHATSAPP_PHONE_ID) {
            await sendWhatsAppMessage(phoneNumber, message);
        } else {
            console.log('📱 WhatsApp Message (DEV MODE):', phoneNumber, message);
        }

        res.json({
            success: true,
            message: 'Message sent successfully'
        });

    } catch (error) {
        console.error('WhatsApp send error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to send message',
            error: error.message
        });
    }
});

// Helper: Format phone number
function formatPhoneNumber(phone) {
    // Remove any non-digit characters
    let cleaned = phone.replace(/\D/g, '');
    
    // If starts with 0, remove it
    if (cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1);
    }
    
    // Add country code if not present
    if (!cleaned.startsWith('91')) {
        cleaned = '91' + cleaned;
    }
    
    return cleaned;
}

// Helper: Generate coupon message
function generateCouponMessage(coupons) {
    const header = `
🎉 *WBA Durga Puja 2026*
🎫 *Your Food Coupons*

Thank you for registering! Here are your food coupons:
    `.trim();

    const couponList = coupons.map((coupon, index) => `
${index + 1}. *${coupon.code}*
   👤 ${coupon.ageCategory}
   🍽️ ${coupon.foodPreference === 'veg' ? '🥗 Vegetarian' : '🍗 Non-Vegetarian'}
   📌 ${formatGuestType(coupon.guestType)}
    `.trim()).join('\n\n');

    const footer = `

📱 *How to Use:*
1. Show these coupons at the food counter
2. Each coupon can be used once
3. Coupons are valid for all 5 days

🙏 Enjoy Durga Puja 2026!

_Webcity Bengali Association_
_Bengaluru_
    `.trim();

    return header + '\n\n' + couponList + '\n' + footer;
}

// Helper: Format guest type
function formatGuestType(type) {
    const types = {
        'wba_member': 'WBA Member',
        'regular': 'Regular',
        'additional_guest': 'Additional Guest'
    };
    return types[type] || type;
}

// Helper: Send WhatsApp text message
async function sendWhatsAppMessage(to, message) {
    const url = `${WHATSAPP_API_URL}/${WHATSAPP_PHONE_ID}/messages`;
    
    const data = {
        messaging_product: 'whatsapp',
        to: to,
        type: 'text',
        text: {
            body: message
        }
    };

    const response = await axios.post(url, data, {
        headers: {
            'Authorization': `Bearer ${WHATSAPP_TOKEN}`,
            'Content-Type': 'application/json'
        }
    });

    return response.data;
}

export default router;
