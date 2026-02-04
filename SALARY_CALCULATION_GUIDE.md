# Salary Calculation Feature - Complete Guide

## Overview
The improved salary calculation system automatically generates accurate staff salary records based on attendance data with proper calculations for all attendance types, overtime, and penalties.

---

## How to Generate Salary Records

### Step 1: Navigate to Settings
1. Click on **Settings** in the sidebar (Admin only)
2. You'll see the "Salary Management" section

### Step 2: Open Create Salary Record Dialog
1. Click **"Create Salary Record"** button
2. Select the **Month** and **Year** from the top dropdowns
3. A dialog will open with staff selection

### Step 3: Select Staff Member
- Choose a staff member from the dropdown
- Only staff without existing salary records for that month will appear
- Shows staff name, employee ID, and base salary with type

---

## Automatic Calculation Features

### ✅ Auto-Calculate Toggle
By default, **"Auto-calculate from attendance records"** is enabled. This means:

1. **Attendance Data Fetched**: System automatically retrieves all attendance records for the selected staff member for the selected month
2. **Days Categorized**:
   - ✓ **Present Days**: Regular full-day attendance
   - ⚠ **Late Days**: Present but marked as late (still counted as present for salary)
   - ◐ **Half Days**: Half-day attendance
   - ✗ **Absent Days**: Marked as absent
   - ⏱ **Overtime Hours**: Total overtime hours for the month

### 🧮 Salary Calculation Formula

```
FINAL SALARY = Base Amount + Half-Day Amount + Overtime Amount - Penalties

Where:
┌─ Base Amount
│  └─ For Monthly Salary: (Base Salary ÷ 26) × Present Days
│  └─ For Daily Salary: Base Salary × Present Days
│
├─ Half-Day Amount
│  └─ (Daily Rate × 0.5) × Half Days
│  └─ Daily Rate = Base Salary ÷ 26 (for monthly) or Base Salary (for daily)
│
├─ Overtime Amount
│  └─ (Hourly Rate × Overtime Multiplier) × Overtime Hours
│  └─ Hourly Rate = Daily Rate ÷ 8 hours
│  └─ Multiplier from Settings (default: 1.5x)
│
└─ Penalties
   ├─ Late Penalty = Late Days × Late Penalty Amount (from Settings)
   └─ Absent Penalty = Absent Days × Absence Penalty Amount (from Settings)
```

### 📊 Calculation Breakdown Display
When auto-calculate is enabled, you'll see:
- **Present Days**: Shows base amount calculation
- **Half Days**: Shows additional amount for half days (if any)
- **Overtime**: Shows overtime bonus (if any hours)
- **Late Penalty**: Shows penalty deductions (if late days exist)
- **Absent Penalty**: Shows penalty deductions (if absent days exist)
- **Total Salary**: Final amount to be paid (bold green)

---

## Manual Override Mode

### When to Use Manual Mode
If you need to:
- Adjust calculations manually
- Override auto-calculated values
- Add custom amounts
- Correct specific entries

### How to Enable Manual Mode
1. Uncheck **"Auto-calculate from attendance records"**
2. Input fields for attendance days become available:
   - Present Days
   - Late Days
   - Half Days
   - Absent Days
   - Overtime Hours

3. You can then manually edit the calculated amounts:
   - Base Amount (₹)
   - Overtime Amount (₹)
   - Penalty Amount (₹)

---

## Configuration Settings

### Access Salary Configuration
**Settings → Salary Configuration** (bottom of page)

### Configurable Parameters

#### 1. Overtime Rate Multiplier (default: 1.5x)
- **Effect**: Multiplies hourly rate for overtime hours
- **Example**: If daily rate = ₹400, hourly rate = ₹50
  - Normal hour = ₹50
  - Overtime hour = ₹50 × 1.5 = ₹75

#### 2. Half-Day Multiplier (default: 0.5x)
- **Effect**: Percentage of daily rate for half days
- **Example**: If daily rate = ₹400
  - Full day = ₹400
  - Half day = ₹400 × 0.5 = ₹200

#### 3. Late Penalty Amount (₹)
- **Effect**: Fixed amount deducted per late day
- **Example**: If set to ₹100
  - 2 late days = ₹200 deducted

#### 4. Absence Penalty Amount (₹)
- **Effect**: Fixed amount deducted per absent day
- **Example**: If set to ₹200
  - 3 absent days = ₹600 deducted

---

## Example Calculation

### Scenario
**Staff Member: Raj Kumar**
- Base Salary: ₹5,200/month
- Salary Type: Monthly
- Month: February 2026
- Attendance:
  - Present: 20 days
  - Late: 2 days (still present)
  - Half Days: 2 days
  - Absent: 2 days
  - Overtime: 8 hours

**Configuration:**
- Overtime Multiplier: 1.5x
- Half-Day Multiplier: 0.5x
- Late Penalty: ₹100/day
- Absence Penalty: ₹200/day

### Calculation Steps

**1. Daily Rate Calculation:**
- Daily Rate = ₹5,200 ÷ 26 = ₹200/day

**2. Hourly Rate Calculation:**
- Hourly Rate = ₹200 ÷ 8 = ₹25/hour

**3. Base Amount:**
- Present Days × Daily Rate = 20 × ₹200 = **₹4,000**

**4. Half-Day Amount:**
- Half Days × (Daily Rate × 0.5) = 2 × (₹200 × 0.5) = 2 × ₹100 = **₹200**

**5. Overtime Amount:**
- Overtime Hours × (Hourly Rate × 1.5) = 8 × (₹25 × 1.5) = 8 × ₹37.5 = **₹300**

**6. Late Penalty:**
- Late Days × Penalty = 2 × ₹100 = **-₹200**

**7. Absent Penalty:**
- Absent Days × Penalty = 2 × ₹200 = **-₹400**

**8. Final Salary:**
```
₹4,000 + ₹200 + ₹300 - ₹200 - ₹400 = ₹3,900
```

**Final Salary: ₹3,900**

---

## Key Features

### ✨ Smart Attendance Integration
- Automatically counts attendance records from the attendance table
- No manual entry needed if using check-in/check-out system
- Real-time calculation based on actual data

### 🔒 Safe Manual Override
- Can switch to manual mode anytime
- All calculations shown for transparency
- Prevents mathematical errors with pre-calculated values

### 📈 Detailed Breakdown
- See every component of the salary
- Understand where each rupee comes from
- Easy to audit and verify

### ⚙️ Flexible Configuration
- Global settings for all staff
- Easy to adjust multipliers and penalties
- Changes apply to future salary records

---

## Tips for Accurate Salary Calculation

### ✅ DO
1. Ensure attendance records are complete before generating salary
2. Configure salary multipliers in Settings first
3. Use auto-calculate mode for most cases
4. Review the calculation breakdown before confirming
5. Document any manual adjustments with notes

### ❌ DON'T
1. Don't generate salary if attendance is incomplete
2. Don't manually override without reviewing the auto-calculation
3. Don't change configuration mid-month (affects consistency)
4. Don't forget to mark leave days appropriately in attendance

---

## Troubleshooting

### Q: Salary seems too low?
**A:** Check:
- Were there absent or late days? (They reduce salary)
- Is the salary_type correctly set (daily vs monthly)?
- Are penalties configured in Settings?

### Q: No attendance data showing?
**A:** Ensure:
- Staff member has check-in records for that month
- Check-in date matches the salary month
- Staff is linked to a user account

### Q: Manual mode shows no auto-calculated values?
**A:** 
- Toggle auto-calculate OFF first
- Then toggle it ON to fetch latest attendance
- Select staff again if needed

### Q: Need to edit after creating salary record?
**A:** 
- Delete the existing record from salary view
- Create a new record with corrected values
- Mark previous payments before deleting

---

## Database Schema Reference

### Salary Record Fields
```sql
- staff_id: Staff member reference
- month: 1-12 (January-December)
- year: 2026, etc.
- present_days: Number of present days
- late_days: Number of late days
- half_days: Number of half days
- absent_days: Number of absent days
- overtime_hours: Total overtime hours (decimal)
- base_amount: Base salary amount
- overtime_amount: Overtime bonus amount
- penalty_amount: Total penalties
- total_amount: Final salary (base + overtime - penalty)
- status: "pending" or "paid"
- created_at: When record was created
- updated_at: When record was last modified
```

---

## API Integration

### Auto-Calculate Logic Flow
```
1. User selects staff member
2. System queries attendance records:
   SELECT * FROM attendance 
   WHERE staff_id = ? 
   AND date BETWEEN month_start AND month_end

3. Count records by status:
   - present → present_days
   - late → late_days (counted in present_days too)
   - half_day → half_days
   - absent → absent_days
   - SUM(overtime_hours) → overtime_hours

4. Calculate salary using staff.base_salary and staff.salary_type

5. Apply salary_config multipliers and penalties

6. Display breakdown and final amount
```

---

## Support & Updates

For issues or improvements:
1. Check the Troubleshooting section
2. Review your Settings configuration
3. Verify attendance records are complete
4. Contact admin for database-level corrections

---

**Last Updated:** February 4, 2026
**Version:** 1.0 - Proper Salary Calculation System
