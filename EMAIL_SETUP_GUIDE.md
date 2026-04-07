# Email OTP Setup Guide / Email OTP සැකසුම් මාර්ගෝපදේශය

## English Instructions

### Step 1: Create Gmail App Password

1. Go to your Google Account: https://myaccount.google.com/
2. Click on "Security" in the left sidebar
3. Enable "2-Step Verification" if not already enabled
4. After enabling 2FA, go back to Security
5. Search for "App passwords" or scroll down to find it
6. Click "App passwords"
7. Select "Mail" and "Other (Custom name)"
8. Enter "WorkBridge" as the name
9. Click "Generate"
10. Copy the 16-character password (format: xxxx xxxx xxxx xxxx)

### Step 2: Configure Environment Variables

1. Create a `.env` file in the root directory (copy from `.env.example`)
2. Add your email configuration:

```env
SPRING_MAIL_USERNAME=your_email@gmail.com
SPRING_MAIL_PASSWORD=xxxx xxxx xxxx xxxx
```

Replace:
- `your_email@gmail.com` with your actual Gmail address
- `xxxx xxxx xxxx xxxx` with the 16-character app password from Step 1

### Step 3: Restart the Backend Server

```bash
cd backend
./mvnw spring-boot:run
```

### Step 4: Test OTP Email

1. Go to the registration or login page
2. Enter your details
3. Check your email inbox for the OTP code
4. The OTP will also appear in the backend console logs for development

---

## සිංහල උපදෙස්

### පියවර 1: Gmail App Password එකක් සාදන්න

1. ඔබේ Google Account එකට යන්න: https://myaccount.google.com/
2. වම් පසින් "Security" මත click කරන්න
3. "2-Step Verification" enable කරන්න (දැනටමත් enable නම් මඟ හරින්න)
4. 2FA enable කළ පසු, නැවත Security වෙත යන්න
5. "App passwords" සොයන්න හෝ scroll කරලා සොයාගන්න
6. "App passwords" මත click කරන්න
7. "Mail" සහ "Other (Custom name)" තෝරන්න
8. නම ලෙස "WorkBridge" ඇතුළත් කරන්න
9. "Generate" මත click කරන්න
10. අක්ෂර 16 ක password එක copy කරන්න (format: xxxx xxxx xxxx xxxx)

### පියවර 2: Environment Variables සකසන්න

1. Root directory එකේ `.env` file එකක් සාදන්න (`.env.example` එකෙන් copy කරන්න)
2. ඔබේ email configuration එක එකතු කරන්න:

```env
SPRING_MAIL_USERNAME=your_email@gmail.com
SPRING_MAIL_PASSWORD=xxxx xxxx xxxx xxxx
```

මාරු කරන්න:
- `your_email@gmail.com` - ඔබේ සැබෑ Gmail address එක
- `xxxx xxxx xxxx xxxx` - පියවර 1 වලින් ලැබුණු අක්ෂර 16 ක app password එක

### පියවර 3: Backend Server එක නැවත ආරම්භ කරන්න

```bash
cd backend
./mvnw spring-boot:run
```

### පියවර 4: OTP Email එක test කරන්න

1. Registration හෝ login page එකට යන්න
2. ඔබේ විස්තර ඇතුළත් කරන්න
3. OTP code එක සඳහා ඔබේ email inbox එක පරීක්ෂා කරන්න
4. Development සඳහා OTP එක backend console logs වලත් පෙන්වයි

---

## Current Status / වර්තමාන තත්ත්වය

✅ OTP generation working / OTP ජනනය වැඩ කරයි
✅ OTP logged to console / OTP console එකේ log වෙයි
⚠️ Email sending requires Gmail configuration / Email යැවීම සඳහා Gmail configuration අවශ්‍යයි

## Troubleshooting / ගැටළු විසඳීම

### Email not sending / Email යවන්නේ නැහැ

1. Check if Gmail credentials are correct / Gmail credentials නිවැරදිද බලන්න
2. Make sure 2FA is enabled on Gmail / Gmail එකේ 2FA enable කරලා තියෙනවාද බලන්න
3. Use App Password, not regular password / සාමාන්‍ය password එක නොව App Password එක use කරන්න
4. Check backend console for error messages / Backend console එකේ error messages බලන්න

### OTP expired / OTP කල් ඉකුත් වෙලා

- OTP codes expire after 5 minutes / OTP codes මිනිත්තු 5 කට පසු කල් ඉකුත් වෙයි
- Click "Resend code" to get a new one / නව එකක් ලබා ගැනීමට "Resend code" click කරන්න
