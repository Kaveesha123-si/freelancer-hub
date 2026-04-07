# How to Get Your Gmail App Password

## You've already created the app password! Now you need to view/copy it.

### Option 1: If you still have the password window open
- The 16-character password should be displayed in a yellow box
- It looks like: `abcd efgh ijkl mnop` (4 groups of 4 letters)
- **Copy it exactly as shown** (with or without spaces, both work)

### Option 2: If you closed the window
You need to create a NEW app password because Google doesn't let you view old ones.

**Steps to create a new one:**

1. Go to: https://myaccount.google.com/apppasswords
   
   OR
   
   - Go to: https://myaccount.google.com/
   - Click "Security" on the left
   - Scroll down and click "2-Step Verification"
   - Scroll to bottom and click "App passwords"

2. You might need to sign in again

3. Click "Select app" → Choose "Mail"

4. Click "Select device" → Choose "Other (Custom name)"

5. Type: **WorkBridge**

6. Click **"Generate"**

7. You'll see a yellow box with 16 characters like:
   ```
   abcd efgh ijkl mnop
   ```

8. **COPY THIS PASSWORD** - you won't be able to see it again!

9. Paste it in your `.env` file:
   ```env
   SPRING_MAIL_USERNAME=your_email@gmail.com
   SPRING_MAIL_PASSWORD=abcd efgh ijkl mnop
   ```

---

## Important Notes:

- ✅ You can remove spaces from the password (both `abcdefghijklmnop` and `abcd efgh ijkl mnop` work)
- ✅ This is NOT your regular Gmail password
- ✅ Keep this password secret
- ✅ If you lose it, just create a new one
- ✅ You can have multiple app passwords for different apps

---

## After you add it to .env:

1. Save the `.env` file
2. Restart your backend server:
   ```bash
   cd backend
   mvnw.cmd spring-boot:run
   ```
3. Test by registering/logging in - OTP will be sent to email!

---

## Screenshot Guide:

When you click "Generate", you should see something like this:

```
┌─────────────────────────────────────┐
│  Your app password for WorkBridge  │
│                                     │
│     abcd efgh ijkl mnop            │
│                                     │
│  [Copy]                    [Done]  │
└─────────────────────────────────────┘
```

Click **Copy** or manually select and copy the password.
