# Email Not Sending - Troubleshooting Guide

## Common Issues and Solutions:

### ❌ Issue 1: Using Example Password
**Problem:** The `.env` file still has `abcd efgh ijkl mnop` (example password)

**Solution:**
1. Go to https://myaccount.google.com/apppasswords
2. Create a new app password for "WorkBridge"
3. Copy the REAL 16-character password
4. Update `.env` file with the REAL password
5. Restart backend server

---

### ❌ Issue 2: Backend Not Restarted
**Problem:** Changed `.env` but didn't restart the server

**Solution:**
1. Stop the backend (Ctrl+C in terminal)
2. Start it again:
   ```bash
   cd backend
   mvnw.cmd spring-boot:run
   ```

---

### ❌ Issue 3: 2-Step Verification Not Enabled
**Problem:** Gmail requires 2FA to create app passwords

**Solution:**
1. Go to https://myaccount.google.com/security
2. Enable "2-Step Verification"
3. Then create app password

---

### ❌ Issue 4: Wrong Email Format
**Problem:** Email address has typos or wrong format

**Solution:**
Check `.env` file:
```env
SPRING_MAIL_USERNAME=sithuminikaveesha600@gmail.com
```
Make sure it's your correct Gmail address.

---

### ❌ Issue 5: Password Has Extra Spaces
**Problem:** Copy-pasted password with extra spaces

**Solution:**
Remove ALL spaces from the password:
```env
# Wrong:
SPRING_MAIL_PASSWORD= abcd efgh ijkl mnop 

# Correct (no spaces):
SPRING_MAIL_PASSWORD=abcdefghijklmnop

# Also correct (spaces between groups only):
SPRING_MAIL_PASSWORD=abcd efgh ijkl mnop
```

---

## How to Check if Email is Working:

### Step 1: Check Backend Console Logs

When you register/login, look for these messages:

✅ **Success:**
```
************************************************************
DEVELOPER OTP FOR user@email.com: [123456]
************************************************************
Attempting to send email to user@email.com from sithuminikaveesha600@gmail.com
✅ Verification code sent successfully to user@email.com
```

❌ **Failure:**
```
❌ Failed to send verification code to user@email.com
Error details: Authentication failed
Please check:
1. SPRING_MAIL_USERNAME is set correctly in .env
2. SPRING_MAIL_PASSWORD is your actual Gmail App Password
3. Gmail 2-Step Verification is enabled
4. Backend server was restarted after changing .env
```

---

## Step-by-Step Testing:

### 1. Verify .env File
```bash
# Check if email is configured
cat .env | grep SPRING_MAIL
```

Should show:
```
SPRING_MAIL_USERNAME=sithuminikaveesha600@gmail.com
SPRING_MAIL_PASSWORD=your_real_password_here
```

### 2. Restart Backend
```bash
cd backend
# Stop current server (Ctrl+C)
mvnw.cmd spring-boot:run
```

### 3. Test Registration
1. Go to http://localhost:5173/register
2. Fill in the form
3. Click "Continue"
4. Watch backend console for logs
5. Check email inbox (and spam folder!)

### 4. Check Email Inbox
- Check main inbox
- Check spam/junk folder
- Email might take 1-2 minutes to arrive

---

## Still Not Working?

### Check Gmail Account Settings:

1. **Less Secure App Access:**
   - This is deprecated, use App Password instead

2. **IMAP Enabled:**
   - Go to Gmail Settings → Forwarding and POP/IMAP
   - Enable IMAP

3. **Account Restrictions:**
   - Make sure your Gmail account is not restricted
   - Try sending a regular email from Gmail to verify account works

### Alternative: Use Different Email Service

If Gmail doesn't work, you can try:
- Outlook/Hotmail
- SendGrid
- Mailgun
- AWS SES

---

## Quick Checklist:

- [ ] 2-Step Verification enabled on Gmail
- [ ] App Password created (not regular password)
- [ ] Real app password in `.env` (not example)
- [ ] Email address correct in `.env`
- [ ] Backend server restarted after changing `.env`
- [ ] No extra spaces in password
- [ ] Checked backend console for error messages
- [ ] Checked spam folder in email

---

## Contact for Help:

If still not working, provide:
1. Backend console logs (when you try to register)
2. Screenshot of your Gmail security settings
3. Confirm you restarted backend after changing `.env`
