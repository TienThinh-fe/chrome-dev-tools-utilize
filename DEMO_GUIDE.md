# 📖 Demo Guide for Presenter

This document helps the QA presenter understand the demo application and where to modify code for live demonstrations.

## 🚀 Quick Start

### 1. Install Dependencies

```bash
cd /path/to/chrome-dev-tools-utilize
npm install
```

### 2. Initialize Database

```bash
npm run init-db
```

### 3. Start the Server

```bash
npm start
```

### 4. Open in Browser

Navigate to: **http://localhost:3000**

Press **F12** or **Cmd+Option+I** (Mac) / **Ctrl+Shift+I** (Windows) to open DevTools.

---

## 📁 Project Structure

```
chrome-dev-tools-utilize/
├── server.js            # Express backend (API endpoints)
├── init-db.js           # Database initialization script
├── shop.db              # SQLite database (created after init)
├── package.json         # Dependencies
├── public/              # Frontend files
│   ├── index.html       # Main HTML page
│   ├── styles.css       # All CSS styles
│   └── app.js           # Frontend JavaScript
├── PRESENTATION.md      # Presentation outline and script
└── DEMO_GUIDE.md        # This file
```

---

## 🧪 Demo Scenarios

### Demo 1: Elements Tab - Style Inspection

#### What to Show:

- Inspect element styles (color, size, padding)
- Use the Box Model view
- Force hover states without hovering
- Edit CSS live

#### Steps for Demo:

1. Open DevTools → Elements tab
2. Click the "Select Element" button (or press `Cmd+Shift+C`)
3. Click on a **Product Card**
4. Show the **Styles panel** on the right
5. Point out CSS properties:
   - `background-color: var(--primary-color)` → shows as `#4f46e5`
   - `border-radius: 12px`
   - `box-shadow` value
6. Click on **Computed** tab to see calculated values
7. Use the **Box Model** visualization to show padding/margin

#### Force Hover State Demo:

1. Select the **"Add to Cart"** button
2. In Elements panel, right-click the element
3. Select **"Force state"** → `:hover`
4. Show how the button changes color without actually hovering

#### Live Edit Demo:

1. Double-click on a CSS value (e.g., `background-color`)
2. Change it to `red` or `#ff0000`
3. Show how changes appear instantly
4. Note: Changes are NOT saved - refresh loses them

#### File Reference:

> CSS styles are in [public/styles.css](public/styles.css)
>
> Key sections to point out:
>
> - Lines 80-110: Navigation link hover styles
> - Lines 145-175: Product card styles
> - Lines 180-200: Button styles

---

### Demo 2: Network Tab - API Inspection

#### What to Show:

- Monitor XHR/Fetch requests
- Inspect request payload
- View response data
- Check status codes
- Override responses (Advanced)

#### Steps for Demo:

##### A. Basic Request Inspection:

1. Open DevTools → **Network** tab
2. Check **"Preserve log"** checkbox
3. Refresh the page
4. Filter by **"Fetch/XHR"**
5. Click on `products` request
6. Show tabs:
   - **Headers**: Request URL, Method, Status Code
   - **Response**: JSON data returned

##### B. Watch Add to Cart Request:

1. Clear the Network log
2. Click **"Add to Cart"** on any product
3. Click the new request (`add`)
4. Show:
   - **Payload** tab: `{ productId: 1, quantity: 1 }`
   - **Response** tab: Cart data with items

##### C. Watch Order Creation (with Bug):

1. Add items to cart
2. Go to Cart → Checkout
3. Fill form and submit
4. In Network tab, click the `orders` POST request
5. **Show the Response** → Notice the `total` might be different from expected!
   - Example: Cart shows $99.99, but response shows $99

#### File Reference:

> API endpoints are in [server.js](server.js)
>
> Key endpoints:
>
> - `GET /api/products` - Line 23
> - `POST /api/cart/:sessionId/add` - Line 57
> - `POST /api/orders` - Line 160

---

### Demo 3: Application Tab - Storage Management

#### What to Show:

- View localStorage data
- Edit storage values
- Clear cookies and storage
- Test session scenarios

#### Steps for Demo:

##### A. Inspect localStorage:

1. Open DevTools → **Application** tab
2. In left sidebar, expand **Local Storage**
3. Click on `http://localhost:3000`
4. Show stored values:
   - `sessionId` - User session
   - `cart` - Cart contents
   - `productCount` - Product count
   - `appName`, `appVersion` - App info

##### B. Edit localStorage:

1. Double-click on the **Value** of `cart`
2. Modify the JSON (e.g., change quantity)
3. Refresh page → Changes are reflected

##### C. Clear Storage Demo:

1. Add items to cart
2. Note the cart badge shows items
3. In Application tab, expand **Storage**
4. Click **"Clear site data"** button
5. Refresh → Cart is empty, user is "logged out"

##### D. Delete Specific Cookie:

1. Go to **Cookies** section
2. Right-click on any cookie → **Delete**

#### File Reference:

> localStorage operations are in [public/app.js](public/app.js)
>
> Key lines:
>
> - Lines 10-14: Initial localStorage setup
> - Line 90: Save products loaded timestamp
> - Line 120: Save cart to localStorage
> - Line 160: Update cart in localStorage

---

### Demo 4: Recorder - Semi-Automation Testing

#### What to Show:

- Record a user flow
- Replay the recording
- Edit recorded steps
- Export/Import recordings

#### Scenario A: Record "Add to Cart" Flow

##### Steps:

1. Open DevTools
2. Click **More tools** (⋮) → **Recorder**
   - Or press `Cmd+Shift+P` → type "Recorder" → Open
3. Click **"Create a new recording"**
4. Name it: **"Add to Cart Flow"**
5. Click **"Start recording"** (red button)
6. Perform actions:
   - Click on first product's "Add to Cart" button
   - Navigate to Cart (click Cart in nav)
   - Verify cart shows the item
7. Click **"End recording"**
8. Click **"Replay"** to test the recording

#### Scenario B: Record "Complete Checkout" Flow

##### Steps:

1. Create new recording: **"Complete Checkout"**
2. Start recording
3. Perform actions:
   - Ensure cart has items
   - Click Cart in nav
   - Click "Proceed to Checkout"
   - Fill in form:
     - Name: "Test User"
     - Email: "test@example.com"
     - Address: "123 Test Street"
   - Click "Place Order"
   - See confirmation modal
4. End recording
5. Save for regression testing

#### Scenario C: Bug Verification with Recorder

##### The Bug Setup:

The app has an intentional bug where order totals are truncated.

##### Steps to Demonstrate:

1. **Record the bug reproduction**:

   - Add product with price $99.99
   - Go to cart → Checkout
   - Complete order
   - Note: Order total shows $99 instead of $99.99

2. **Save the recording**

3. **Fix the bug** (see section below)

4. **Replay the recording** to verify fix

---

## 🐛 Bug for Demo (Order Total Truncation)

### Location:

**File:** [server.js](server.js)  
**Lines:** 169-175

### The Bug:

```javascript
// ❌ BUG: This truncates decimal places
const total = Math.floor(cart.total)
```

### The Fix:

```javascript
// ✅ CORRECT: Use this line
const total = cart.total
```

### How to Demo:

#### Before Fix:

1. Add a product costing $99.99 to cart
2. Complete checkout
3. Check Network tab → `orders` POST response
4. Notice `total: 99` instead of `total: 99.99`
5. Check Orders page → Total shows $99.00

#### Apply Fix:

1. Open [server.js](server.js) in code editor
2. Go to **line 172** (approximately)
3. Comment out the buggy line:
   ```javascript
   // const total = Math.floor(cart.total);  // ❌ BUG
   ```
4. Uncomment the correct line:
   ```javascript
   const total = cart.total // ✅ CORRECT
   ```
5. **Save the file**
6. **Restart the server** (Ctrl+C, then `npm start`)

#### After Fix (use Recorder):

1. Open your saved "Complete Checkout" recording
2. Click **Replay**
3. Check Network tab → Order total is now correct!

---

## 🎨 CSS Points of Interest for Elements Tab

### 1. Product Price (Check color and size)

**File:** [public/styles.css](public/styles.css) - Lines 186-191

```css
.product-price {
  font-size: 24px;
  font-weight: 700;
  color: var(--primary-color); /* Should be #4f46e5 */
}
```

### 2. Button Hover State

**File:** [public/styles.css](public/styles.css) - Lines 200-207

```css
.btn-primary:hover {
  background-color: var(--primary-hover); /* Should be #4338ca */
}
```

### 3. Cart Summary Box Model

**File:** [public/styles.css](public/styles.css) - Lines 270-280

```css
.cart-summary {
  padding: 25px;
  border-radius: 12px;
  /* Check box model for spacing */
}
```

### 4. Product Card Hover Transform

**File:** [public/styles.css](public/styles.css) - Lines 150-153

```css
.product-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-lg);
}
```

---

## 📡 API Endpoints Reference

| Method | Endpoint                                 | Description        |
| ------ | ---------------------------------------- | ------------------ |
| GET    | `/api/products`                          | Get all products   |
| GET    | `/api/products/:id`                      | Get single product |
| GET    | `/api/cart/:sessionId`                   | Get cart           |
| POST   | `/api/cart/:sessionId/add`               | Add to cart        |
| PUT    | `/api/cart/:sessionId/update`            | Update cart item   |
| DELETE | `/api/cart/:sessionId/remove/:productId` | Remove from cart   |
| DELETE | `/api/cart/:sessionId`                   | Clear cart         |
| POST   | `/api/orders`                            | Create order       |
| GET    | `/api/orders`                            | Get all orders     |
| GET    | `/api/orders/:id`                        | Get single order   |

---

## 🔧 Network Override Demo (Advanced)

### Local Overrides Setup:

1. Open DevTools → **Sources** tab
2. Go to **Overrides** panel (left sidebar)
3. Click **"Select folder for overrides"**
4. Create/select a folder
5. Allow DevTools to access it

### Override API Response:

1. Go to **Network** tab
2. Right-click on a request (e.g., `products`)
3. Select **"Override content"**
4. Modify the JSON
5. Refresh → Your modified data appears!

### Use Case for QA:

- Test how app handles different data
- Test edge cases (empty arrays, errors)
- Test without backend changes

---

## 📋 Pre-Demo Checklist

- [ ] Server is running (`npm start`)
- [ ] Database is initialized (`npm run init-db`)
- [ ] Chrome DevTools opens correctly (F12)
- [ ] Network tab shows requests
- [ ] Application tab shows localStorage
- [ ] Recorder is accessible
- [ ] Bug code is ready to toggle (lines 172-175 in server.js)

---

## 🆘 Troubleshooting

### "Cannot find module 'better-sqlite3'"

```bash
npm install
```

### "Database file not found"

```bash
npm run init-db
```

### "Port 3000 already in use"

```bash
# Find and kill the process
lsof -i :3000
kill -9 <PID>

# Or change port in server.js line 6
const PORT = 3001;
```

### "Recorder not showing"

- Update Chrome to latest version
- Try: DevTools → ⋮ → More tools → Recorder

---

## 📞 Support

If you have questions about this demo, contact the QA team or refer to the [Chrome DevTools Documentation](https://developer.chrome.com/docs/devtools/).

Happy Testing! 🧪
