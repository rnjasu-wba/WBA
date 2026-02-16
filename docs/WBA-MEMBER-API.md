# WBA Member Management API Documentation

## Overview
The Webcity Bengali Association (WBA) member management system stores detailed records of all ₹6,501 plan subscribers for future reference and event planning.

## Database Schema

### Tables

#### 1. `wba_members`
Stores primary WBA membership information.

**Columns:**
- `id` - Primary key
- `subscription_id` - Foreign key to subscriptions table
- `member_name` - Full name of the primary member
- `flat_number` - Flat/apartment number
- `mobile` - Mobile number
- `whatsapp` - WhatsApp number
- `total_family_members` - Total count of family members
- `total_coupons` - Total coupons issued
- `membership_year` - Year of membership (e.g., 2026)
- `membership_start_date` - Start date of membership
- `membership_end_date` - End date (1 year from start)
- `is_active` - Boolean flag for active status
- `saraswati_puja_access` - Access to Saraswati Puja (default: true)
- `bijoya_sammilani_access` - Access to Bijoya Sammilani (default: true)
- `all_events_access` - Access to all cultural events (default: true)
- `notes` - Additional notes
- `created_at` - Record creation timestamp
- `updated_at` - Record update timestamp

#### 2. `wba_member_family`
Stores family member details for each WBA member.

**Columns:**
- `id` - Primary key
- `wba_member_id` - Foreign key to wba_members table
- `age_category` - Enum: '0-5 years', '6-9 years', '10+ years'
- `member_count` - Number of members in this category
- `food_preferences` - JSON array of preferences: ["veg", "non-veg", ...]

### Views

#### `wba_member_details`
Consolidated view combining member and subscription information.

**Columns:**
- All wba_members columns
- `subscription_amount` - Amount paid
- `subscription_date` - Date of subscription
- `family_breakdown` - Formatted string: "0-5 years:2; 6-9 years:1; 10+ years:2"

## API Endpoints

### 1. Get All WBA Members
```
GET /api/wba/members
```

**Query Parameters:**
- `year` (optional) - Filter by membership year (e.g., 2026)
- `active` (optional) - Filter by active status (true/false)

**Example:**
```bash
GET /api/wba/members?year=2026&active=true
```

**Response:**
```json
{
  "success": true,
  "members": [
    {
      "wba_member_id": 1,
      "member_name": "Rajesh Kumar",
      "flat_number": "A-101",
      "mobile": "9876543210",
      "whatsapp": "9876543210",
      "total_family_members": 5,
      "total_coupons": 8,
      "membership_year": 2026,
      "membership_start_date": "2026-01-28T10:30:00.000Z",
      "membership_end_date": "2027-01-28T10:30:00.000Z",
      "is_active": true,
      "subscription_amount": 7401.00,
      "family_breakdown": "0-5 years:2; 6-9 years:1; 10+ years:2"
    }
  ],
  "count": 1
}
```

### 2. Get WBA Member by ID
```
GET /api/wba/members/:id
```

**Example:**
```bash
GET /api/wba/members/1
```

**Response:**
```json
{
  "success": true,
  "member": {
    "wba_member_id": 1,
    "member_name": "Rajesh Kumar",
    "flat_number": "A-101",
    ...
  },
  "familyDetails": [
    {
      "id": 1,
      "wba_member_id": 1,
      "age_category": "0-5 years",
      "member_count": 2,
      "food_preferences": ["veg", "veg"]
    },
    {
      "id": 2,
      "wba_member_id": 1,
      "age_category": "6-9 years",
      "member_count": 1,
      "food_preferences": ["non-veg"]
    },
    {
      "id": 3,
      "wba_member_id": 1,
      "age_category": "10+ years",
      "member_count": 2,
      "food_preferences": ["veg", "non-veg"]
    }
  ]
}
```

### 3. Get WBA Members by Flat Number
```
GET /api/wba/members/flat/:flatNumber
```

**Query Parameters:**
- `year` (optional) - Filter by membership year

**Example:**
```bash
GET /api/wba/members/flat/A-101?year=2026
```

**Response:**
```json
{
  "success": true,
  "members": [
    {
      "wba_member_id": 1,
      "member_name": "Rajesh Kumar",
      "flat_number": "A-101",
      ...
    }
  ]
}
```

### 4. Update WBA Member Status
```
PUT /api/wba/members/:id/status
```

**Body:**
```json
{
  "isActive": false
}
```

**Example:**
```bash
PUT /api/wba/members/1/status
Content-Type: application/json

{
  "isActive": false
}
```

**Response:**
```json
{
  "success": true,
  "message": "WBA member status updated successfully"
}
```

### 5. Get WBA Statistics
```
GET /api/wba/stats
```

**Query Parameters:**
- `year` (optional) - Statistics for specific year (defaults to current year)

**Example:**
```bash
GET /api/wba/stats?year=2026
```

**Response:**
```json
{
  "success": true,
  "stats": {
    "year": 2026,
    "totalMembers": 47,
    "totalFamilyMembers": 156,
    "totalRevenue": 305547.00,
    "vegetarianCount": 89,
    "nonVegetarianCount": 67
  }
}
```

## Use Cases

### 1. Member Lookup
Find a member's details for event check-in:
```bash
GET /api/wba/members/flat/A-101?year=2026
```

### 2. Event Planning
Get food preferences for all active members:
```bash
GET /api/wba/members?year=2026&active=true
```

Then process the family details to calculate total veg/non-veg meals needed.

### 3. Renewal Reminders
Find members whose membership is expiring:
```sql
SELECT * FROM wba_members 
WHERE membership_end_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 30 DAY)
AND is_active = TRUE;
```

### 4. Year-over-Year Analysis
Compare membership statistics:
```bash
GET /api/wba/stats?year=2025
GET /api/wba/stats?year=2026
```

### 5. Food Catering Planning
Calculate exact food requirements:
```javascript
// Fetch all active members
const response = await fetch('/api/wba/members?year=2026&active=true');
const { members } = await response.json();

// For each member, fetch detailed food preferences
for (const member of members) {
  const details = await fetch(`/api/wba/members/${member.wba_member_id}`);
  const { familyDetails } = await details.json();
  
  // Count food preferences
  familyDetails.forEach(category => {
    const vegCount = category.food_preferences.filter(f => f === 'veg').length;
    const nonVegCount = category.food_preferences.filter(f => f === 'non-veg').length;
    // Add to totals...
  });
}
```

## Benefits

### For Association Management:
1. **Historical Records** - Track membership trends over years
2. **Member Verification** - Quick lookup for event access
3. **Renewal Management** - Identify expiring memberships
4. **Contact Database** - Maintain up-to-date contact information

### For Event Planning:
1. **Food Planning** - Accurate veg/non-veg counts
2. **Capacity Planning** - Know total attendees per event
3. **Member Benefits** - Track who has access to which events
4. **Budget Forecasting** - Project costs based on member data

### For Analytics:
1. **Growth Tracking** - Year-over-year member growth
2. **Revenue Reporting** - Annual membership revenue
3. **Demographics** - Age distribution of members
4. **Preferences** - Food and other preference trends

## Security Considerations

1. **Data Privacy** - Member data should be protected
2. **Access Control** - Implement authentication for API endpoints
3. **Audit Trail** - Track who accesses member data
4. **GDPR Compliance** - Handle personal data responsibly

## Future Enhancements

1. **Event Attendance Tracking** - Link members to specific events
2. **Payment History** - Track payment details over years
3. **Member Communications** - Email/SMS notifications
4. **Family Member Details** - Individual names and ages
5. **Feedback System** - Collect member feedback on events
6. **Auto-renewal** - Automated membership renewal process

## Database Maintenance

### Annual Cleanup
At the start of each year:
1. Archive inactive memberships from previous years
2. Send renewal reminders to expiring members
3. Generate annual reports

### Data Backup
Regular backups of WBA member data:
```bash
mysqldump -u root -p subscription_system wba_members wba_member_family > wba_backup_2026.sql
```

### Data Migration
If members renew, create new entries:
```sql
-- Member renewal creates a new entry for the new year
INSERT INTO wba_members (subscription_id, member_name, flat_number, ...)
SELECT subscription_id, member_name, flat_number, ...
FROM wba_members
WHERE id = ? AND membership_year = 2025;
-- Update membership_year to 2026
```
