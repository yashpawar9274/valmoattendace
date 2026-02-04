# Quick Reference - Salary Calculation

## 🚀 How to Generate Proper Salary Records

### 3-Step Process

#### Step 1: Go to Settings → Salary Management
- Click "Create Salary Record" button
- Select month/year

#### Step 2: Select Staff Member
- Choose from dropdown
- Auto-calculates attendance automatically ✅

#### Step 3: Review & Create
- See the calculation breakdown
- Check the final amount
- Click "Create Record"

---

## 📊 What Gets Calculated

| Component | Calculation | Example |
|-----------|-----------|---------|
| **Base** | (Salary ÷ 26) × Present Days | (₹5,200 ÷ 26) × 20 = ₹4,000 |
| **Half Days** | (Daily Rate × 0.5) × Half Days | (₹200 × 0.5) × 2 = ₹200 |
| **Overtime** | (Hourly Rate × 1.5) × Hours | (₹25 × 1.5) × 8 = ₹300 |
| **Late Penalty** | ₹100 × Late Days | ₹100 × 2 = ₹200 |
| **Absent Penalty** | ₹200 × Absent Days | ₹200 × 2 = ₹400 |
| **Final** | Base + Half + OT - Penalties | ₹4,000 + ₹200 + ₹300 - ₹600 = **₹3,900** |

---

## 🔧 Configuration Settings

In Settings page, adjust:
- **Overtime Multiplier**: Default 1.5x
- **Half-Day Multiplier**: Default 0.5x
- **Late Penalty**: Default ₹0 (set to ₹100 if needed)
- **Absence Penalty**: Default ₹0 (set to ₹200 if needed)

---

## ✨ Key Features

✅ **Auto-Calculate** from attendance (default ON)  
✅ **Manual Override** when needed  
✅ **Transparent Breakdown** showing calculation  
✅ **Configuration-Driven** (multipliers from Settings)  
✅ **Accurate** math with proper formulas  
✅ **Easy to Audit** with detailed display  

---

## ⚡ Pro Tips

1. **Before Creating Salary**: Make sure attendance is complete
2. **Review Breakdown**: Always check the calculation details
3. **Use Auto-Calculate**: Most accurate when possible
4. **Configure First**: Set multipliers in Settings before creating records
5. **Document Manual Adjustments**: If you override auto-calc, note why

---

## 🆘 Troubleshooting

**Problem**: Salary looks too low  
**Solution**: Check for absent/late days (they reduce salary)

**Problem**: No attendance showing  
**Solution**: Staff needs check-in records for that month

**Problem**: Want to change after creating  
**Solution**: Delete record and create new one with correct values

---

## 📈 Formula Summary

```
SALARY = (Salary ÷ 26) × Present Days
       + (Daily Rate × 0.5) × Half Days
       + (Hourly Rate × 1.5) × Overtime Hours
       - (Late Penalty × Late Days)
       - (Absence Penalty × Absent Days)
```

Where:
- Daily Rate = Salary ÷ 26
- Hourly Rate = Daily Rate ÷ 8

---

**Document Version:** 1.0  
**Last Updated:** February 4, 2026
