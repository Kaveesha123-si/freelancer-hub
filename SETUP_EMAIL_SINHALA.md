# WorkBridge Email OTP Setup - සිංහල උපදෙස්

## ඔබට කරන්න තියෙන දේ:

### 1. Gmail App Password එකක් හදාගන්න

**පියවර:**

1. Google Account එකට යන්න: https://myaccount.google.com/
2. වම් පසින් **"Security"** click කරන්න
3. **"2-Step Verification"** enable කරන්න (දැනටමත් on නම් මඟ හරින්න)
4. Security page එකේම **"App passwords"** සොයන්න
5. "App passwords" click කරන්න
6. **"Select app"** → **"Mail"** තෝරන්න
7. **"Select device"** → **"Other (Custom name)"** තෝරන්න
8. Name එක ලෙස **"WorkBridge"** type කරන්න
9. **"Generate"** button එක click කරන්න
10. ඔබට **16 character password එකක්** පෙන්වයි (උදා: `abcd efgh ijkl mnop`)
11. ඒක **copy** කරගන්න

---

### 2. .env File එක හදාගන්න

**Project root folder එකේ** (backend folder එකෙන් පිටත) `.env` කියලා file එකක් හදාගන්න.

`.env.example` file එක copy කරලා `.env` කියලා rename කරන්න.

ඊට පස්සේ මේ lines දෙක **edit** කරන්න:

```env
SPRING_MAIL_USERNAME=your_email@gmail.com
SPRING_MAIL_PASSWORD=abcd efgh ijkl mnop
```

**Replace කරන්න:**
- `your_email@gmail.com` → ඔබේ Gmail address එක
- `abcd efgh ijkl mnop` → Step 1 වලින් copy කරගත්ත 16 character password එක

**උදාහරණය:**
```env
SPRING_MAIL_USERNAME=workbridge2024@gmail.com
SPRING_MAIL_PASSWORD=xmpl abcd efgh ijkl
```

---

### 3. Backend Server එක Restart කරන්න

Terminal එකේ:

```bash
cd backend
./mvnw spring-boot:run
```

Windows වල:
```bash
cd backend
mvnw.cmd spring-boot:run
```

---

### 4. Test කරන්න

1. Frontend එක run කරන්න (වෙනම terminal එකක):
   ```bash
   cd frontend
   npm run dev
   ```

2. Browser එකේ Register හෝ Login page එකට යන්න

3. Email address එකක් දාලා register/login කරන්න

4. **ඔබේ email inbox එක check කරන්න** - OTP code එක එයි!

5. Backend console එකේත් OTP එක පෙන්වයි (development සඳහා)

---

## Email එක කොහොමද යවන්නේ?

- User register වෙද්දී → Email එකට OTP යනවා
- User login වෙද්දී → Email එකට OTP යනවා
- "Resend code" click කරද්දී → නව OTP එකක් යනවා

**Email එකේ තියෙන්නේ:**
```
Welcome to WorkBridge!

Your verification code is: 123456

This code will expire in 10 minutes.

If you didn't request this, please ignore this email.
```

---

## ගැටළු තියෙනවා නම්:

### Email එන්නේ නැහැ?

✅ Gmail credentials නිවැරදිද බලන්න
✅ 2-Step Verification enable කරලා තියෙනවාද බලන්න
✅ App Password use කරනවාද බලන්න (regular password එක නෙමෙයි)
✅ Backend console එකේ errors තියෙනවාද බලන්න
✅ Spam folder එක check කරන්න

### OTP කල් ඉකුත් වෙලා?

- OTP codes **5 minutes** කට පස්සේ expire වෙනවා
- **"Resend code"** button එක click කරලා නව OTP එකක් ගන්න

---

## දැනට තත්ත්වය:

✅ OTP generation working
✅ OTP console එකේ log වෙනවා
✅ Email service code ready
⚠️ **ඔබ කරන්න ඕන:** Gmail configuration setup කරන්න (Steps 1-3)

---

## Important Notes:

- **App Password** use කරන්න, regular Gmail password එක නෙමෙයි
- `.env` file එක **root folder** එකේ තියෙන්න ඕන (backend folder එකෙන් පිටත)
- Backend restart කරන්න configuration changes වලින් පස්සේ
- Email free service එකක් නිසා sometimes slow වෙන්න පුළුවන් (1-2 minutes)
